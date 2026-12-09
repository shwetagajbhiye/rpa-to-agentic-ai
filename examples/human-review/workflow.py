from contextlib import contextmanager, closing
from datetime import datetime, timezone
import json
from pathlib import Path
import sqlite3
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "exception-contract"))
from contract import parse_event, parse_time


class WorkflowError(ValueError):
    pass


class ReviewStore:
    def __init__(self, database):
        self.database = database
        with self.transaction() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS checkpoints (
                event_id TEXT PRIMARY KEY, payload TEXT NOT NULL,
                state TEXT NOT NULL, version INTEGER NOT NULL,
                reviewer TEXT, decision TEXT)""")
            db.execute("""CREATE TABLE IF NOT EXISTS journal (
                event_id TEXT NOT NULL, version INTEGER NOT NULL,
                action TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL,
                PRIMARY KEY(event_id, version))""")
            db.execute("""CREATE TABLE IF NOT EXISTS resumptions (
                event_id TEXT NOT NULL, request_id TEXT NOT NULL,
                expected_version INTEGER NOT NULL, actor TEXT NOT NULL,
                PRIMARY KEY(event_id, request_id))""")

    @contextmanager
    def transaction(self):
        with closing(sqlite3.connect(self.database)) as db:
            db.row_factory = sqlite3.Row
            with db:
                db.execute("BEGIN IMMEDIATE")
                yield db

    @staticmethod
    def row(db, event_id):
        row = db.execute("SELECT * FROM checkpoints WHERE event_id=?", (event_id,)).fetchone()
        if row is None:
            raise WorkflowError("unknown event")
        return dict(row)

    def get(self, event_id):
        with self.transaction() as db:
            return self.row(db, event_id)

    @staticmethod
    def audit(db, event_id, version, action, actor, now):
        db.execute("INSERT INTO journal VALUES (?, ?, ?, ?, ?)",
                   (event_id, version, action, actor, now.isoformat()))

    @staticmethod
    def check_current(row, expected_version, state):
        if row["version"] != expected_version or row["state"] != state:
            raise WorkflowError("stale version or invalid transition")

    @staticmethod
    def check_time(event, now):
        if now.utcoffset() is None:
            raise WorkflowError("trusted clock must include offset")
        if not parse_time(event.occurred_at) <= now < parse_time(event.review_due_at):
            raise WorkflowError("outside review window")

    def pause(self, payload, *, now):
        event = parse_event(payload)
        if event.route not in {"REVIEW", "STOP_AND_REVIEW"}:
            raise WorkflowError("event is not routed to human review")
        if now.utcoffset() is None or now < parse_time(event.occurred_at):
            raise WorkflowError("invalid checkpoint time")
        canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
        with self.transaction() as db:
            existing = db.execute("SELECT * FROM checkpoints WHERE event_id=?", (event.event_id,)).fetchone()
            if existing:
                if existing["payload"] != canonical:
                    raise WorkflowError("event identifier collision")
                return dict(existing)
            db.execute("INSERT INTO checkpoints VALUES (?, ?, 'WAITING_REVIEW', 1, NULL, NULL)",
                       (event.event_id, canonical))
            self.audit(db, event.event_id, 1, "PAUSE", "orchestrator", now)
            return self.row(db, event.event_id)

    def review(self, event_id, *, expected_version, actor, queues, decision, now):
        # actor and queues represent trusted authentication/authorization context.
        with self.transaction() as db:
            row = self.row(db, event_id)
            event = parse_event(json.loads(row["payload"]))
            self.check_current(row, expected_version, "WAITING_REVIEW")
            if not actor or event.owner_queue not in queues:
                raise WorkflowError("reviewer not authorized")
            self.check_time(event, now)
            if decision == "AUTHORIZE_RECHECK" and event.code == "EVIDENCE_CONFLICT":
                state = "READY_TO_RESUME"
            elif decision == "CLOSE":
                state = "CLOSED"
            elif decision == "ESCALATE":
                state = "ESCALATED"
            else:
                raise WorkflowError("decision not permitted for event")
            version = row["version"] + 1
            db.execute("UPDATE checkpoints SET state=?, version=?, reviewer=?, decision=? WHERE event_id=?",
                       (state, version, actor, decision, event_id))
            self.audit(db, event_id, version, decision, actor, now)
            return self.row(db, event_id)

    def resume(self, event_id, *, expected_version, request_id, actor, policy_allows, now):
        # The caller supplies trusted service identity and current policy result.
        # This reserves a new read-only investigation; it does not perform a tool call.
        if actor != "orchestrator" or not policy_allows or not request_id:
            raise WorkflowError("resumption not authorized")
        with self.transaction() as db:
            row = self.row(db, event_id)
            event = parse_event(json.loads(row["payload"]))
            replay = db.execute("SELECT * FROM resumptions WHERE event_id=? AND request_id=?",
                                (event_id, request_id)).fetchone()
            if replay:
                if replay["expected_version"] != expected_version or replay["actor"] != actor:
                    raise WorkflowError("resumption request identifier collision")
                return row
            self.check_current(row, expected_version, "READY_TO_RESUME")
            self.check_time(event, now)
            if event.code != "EVIDENCE_CONFLICT" or row["decision"] != "AUTHORIZE_RECHECK":
                raise WorkflowError("recheck not authorized")
            version = row["version"] + 1
            db.execute("INSERT INTO resumptions VALUES (?, ?, ?, ?)",
                       (event_id, request_id, expected_version, actor))
            db.execute("UPDATE checkpoints SET state='RECHECK_RESERVED', version=? WHERE event_id=?",
                       (version, event_id))
            self.audit(db, event_id, version, "RESERVE_READ_ONLY_RECHECK", actor, now)
            return self.row(db, event_id)

    def history(self, event_id):
        with self.transaction() as db:
            return [dict(row) for row in db.execute(
                "SELECT * FROM journal WHERE event_id=? ORDER BY version", (event_id,))]
