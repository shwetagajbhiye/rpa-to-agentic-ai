import json
from pathlib import Path
import unittest

from contract import ContractError, ExceptionEvent, parse_event

EXAMPLES = json.loads(Path(__file__).with_name("examples.json").read_text(encoding="utf-8"))


class ContractTests(unittest.TestCase):
    def reject(self, index=0, **changes):
        with self.assertRaises(ContractError):
            parse_event({**EXAMPLES[index], **changes})

    def test_valid_examples(self):
        for payload in EXAMPLES:
            with self.subTest(event=payload["event_id"]):
                event = parse_event(payload)
                self.assertIsInstance(event, ExceptionEvent)
                self.assertEqual(event.evidence_refs, tuple(payload["evidence_refs"]))

    def test_missing_field(self):
        payload = dict(EXAMPLES[0])
        del payload["owner_queue"]
        with self.assertRaises(ContractError):
            parse_event(payload)

    def test_unknown_field(self):
        self.reject(raw_document="unexpected")

    def test_unknown_version(self):
        self.reject(schema_version="2.0")

    def test_invalid_timestamp(self):
        self.reject(occurred_at="not-a-time")

    def test_deadline_order(self):
        self.reject(review_due_at="2026-01-01T11:00:00+02:00")

    def test_category_mismatch(self):
        self.reject(category="business")

    def test_queue_mismatch(self):
        self.reject(owner_queue="process-review")

    def test_retry_exhausted(self):
        self.reject(remaining_recovery_attempts=0)

    def test_denial_route(self):
        self.reject(2, route="RETRY_READ", remaining_recovery_attempts=1)

    def test_denial_severity(self):
        self.reject(2, severity="warning")

    def test_conflict_evidence(self):
        self.reject(1, evidence_refs=["DOC-43A"])

    def test_duplicate_evidence(self):
        self.reject(1, evidence_refs=["DOC-43A", "DOC-43A"])

    def test_exhaustion_consistency(self):
        self.reject(category="execution", code="BUDGET_EXHAUSTED", owner_queue="service-review", route="STOP_AND_REVIEW")

    def test_blank_summary(self):
        self.reject(summary="   ")


if __name__ == "__main__":
    unittest.main()
