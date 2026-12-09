import json
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from workflow import ReviewStore, WorkflowError
from contract import ContractError

FIXTURES = json.loads((Path(__file__).resolve().parents[1] / "exception-contract" / "examples.json").read_text())
NOW = datetime(2026, 1, 1, 10, 5, tzinfo=timezone.utc)
LATE = datetime(2026, 1, 1, 12, tzinfo=timezone.utc)


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.db = Path(self.tmp.name) / "review.db"
        self.store = ReviewStore(self.db)
        self.event = FIXTURES[1]
        self.id = self.event["event_id"]
        self.store.pause(self.event, now=NOW)

    def review(self, **changes):
        args = dict(expected_version=1, actor="reviewer-1", queues={"evidence-review"},
                    decision="AUTHORIZE_RECHECK", now=NOW)
        return self.store.review(self.id, **{**args, **changes})

    def resume(self, **changes):
        args = dict(expected_version=2, request_id="REQ-1", actor="orchestrator",
                    policy_allows=True, now=NOW)
        return self.store.resume(self.id, **{**args, **changes})

    def test_checkpoint_survives_restart(self):
        self.store = ReviewStore(self.db)
        self.assertEqual(self.store.get(self.id)["state"], "WAITING_REVIEW")
        self.review()
        self.store = ReviewStore(self.db)
        self.assertEqual(self.resume()["state"], "RECHECK_RESERVED")
        self.assertEqual([x["version"] for x in self.store.history(self.id)], [1, 2, 3])

    def test_duplicate_event_does_not_reset(self):
        self.review()
        self.assertEqual(self.store.pause(self.event, now=NOW)["version"], 2)
        self.assertEqual(len(self.store.history(self.id)), 2)

    def test_event_id_collision(self):
        with self.assertRaises(WorkflowError):
            self.store.pause({**self.event, "summary": "Changed"}, now=NOW)

    def test_contract_rejection(self):
        with self.assertRaises(ContractError):
            self.store.pause({**self.event, "evidence_refs": []}, now=NOW)

    def test_retry_event_not_human_route(self):
        with self.assertRaises(WorkflowError):
            self.store.pause(FIXTURES[0], now=NOW)

    def test_wrong_queue(self):
        with self.assertRaises(WorkflowError):
            self.review(queues={"process-review"})
        self.assertEqual(self.store.get(self.id)["version"], 1)

    def test_stale_review(self):
        self.review()
        with self.assertRaises(WorkflowError):
            self.review(decision="CLOSE")

    def test_expired_review(self):
        with self.assertRaises(WorkflowError):
            self.review(now=LATE)

    def test_policy_denial_cannot_resume(self):
        event = FIXTURES[2]
        self.store.pause(event, now=NOW)
        with self.assertRaises(WorkflowError):
            self.store.review(event["event_id"], expected_version=1, actor="security-1",
                              queues={"security-review"}, decision="AUTHORIZE_RECHECK", now=NOW)

    def test_close_blocks_resume(self):
        self.review(decision="CLOSE")
        with self.assertRaises(WorkflowError):
            self.resume()

    def test_escalate_blocks_resume(self):
        self.review(decision="ESCALATE")
        with self.assertRaises(WorkflowError):
            self.resume()

    def test_resume_without_review(self):
        with self.assertRaises(WorkflowError):
            self.resume(expected_version=1)

    def test_current_policy_revoked(self):
        self.review()
        with self.assertRaises(WorkflowError):
            self.resume(policy_allows=False)
        self.assertEqual(self.store.get(self.id)["state"], "READY_TO_RESUME")

    def test_wrong_resume_actor(self):
        self.review()
        with self.assertRaises(WorkflowError):
            self.resume(actor="reviewer-1")

    def test_expired_resume(self):
        self.review()
        with self.assertRaises(WorkflowError):
            self.resume(now=LATE)

    def test_duplicate_resume_is_idempotent(self):
        self.review()
        first = self.resume()
        self.assertEqual(self.resume(), first)
        self.assertEqual(len(self.store.history(self.id)), 3)
        with self.assertRaises(WorkflowError):
            self.resume(request_id="REQ-2")
        with self.assertRaises(WorkflowError):
            self.resume(expected_version=3)


if __name__ == "__main__":
    unittest.main()
