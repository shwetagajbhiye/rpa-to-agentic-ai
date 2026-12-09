from dataclasses import dataclass
from datetime import datetime
import json
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker

SCHEMA = json.loads(Path(__file__).with_name("exception.schema.json").read_text(encoding="utf-8"))
Draft202012Validator.check_schema(SCHEMA)
VALIDATOR = Draft202012Validator(SCHEMA, format_checker=FormatChecker())

# code: (category, owner queue, permitted routes)
RULES = {
    "APPROVAL_MISSING": ("business", "process-review", {"REVIEW"}),
    "READ_TIMEOUT": ("technical", "integration-review", {"RETRY_READ", "REVIEW"}),
    "EVIDENCE_CONFLICT": ("evidence", "evidence-review", {"REVIEW"}),
    "UNSUPPORTED_CLAIM": ("semantic", "model-review", {"REVIEW"}),
    "ACCESS_DENIED": ("policy", "security-review", {"STOP_AND_REVIEW"}),
    "BUDGET_EXHAUSTED": ("execution", "service-review", {"STOP_AND_REVIEW"}),
}


class ContractError(ValueError):
    pass


def parse_time(value):
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.utcoffset() is None:
            raise ValueError("offset required")
        return parsed
    except ValueError as exc:
        raise ContractError("unsupported timestamp") from exc


@dataclass(frozen=True)
class ExceptionEvent:
    schema_version: str
    event_id: str
    case_id: str
    correlation_id: str
    occurred_at: str
    review_due_at: str
    category: str
    code: str
    severity: str
    route: str
    owner_queue: str
    remaining_recovery_attempts: int
    evidence_refs: tuple[str, ...]
    summary: str


def parse_event(payload):
    errors = sorted(VALIDATOR.iter_errors(payload), key=lambda e: str(list(e.path)))
    if errors:
        # Do not echo the rejected payload or arbitrary field values.
        raise ContractError("schema validation failed: " + errors[0].validator)
    category, queue, routes = RULES[payload["code"]]
    if (payload["category"], payload["owner_queue"]) != (category, queue):
        raise ContractError("code/category/queue mismatch")
    if payload["route"] not in routes:
        raise ContractError("route incompatible with exception code")
    if parse_time(payload["review_due_at"]) <= parse_time(payload["occurred_at"]):
        raise ContractError("review deadline must follow occurrence")
    if payload["route"] == "RETRY_READ" and payload["remaining_recovery_attempts"] == 0:
        raise ContractError("retry budget exhausted")
    if payload["code"] == "ACCESS_DENIED" and payload["severity"] != "critical":
        raise ContractError("policy denial must be critical")
    if payload["code"] == "BUDGET_EXHAUSTED" and payload["remaining_recovery_attempts"] != 0:
        raise ContractError("exhaustion must have zero remaining recovery attempts")
    if payload["code"] == "EVIDENCE_CONFLICT" and len(payload["evidence_refs"]) < 2:
        raise ContractError("conflict requires two distinct evidence references")
    if not payload["summary"].strip():
        raise ContractError("summary must not be blank")
    return ExceptionEvent(**{**payload, "evidence_refs": tuple(payload["evidence_refs"])})
