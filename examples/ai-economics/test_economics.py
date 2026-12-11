from dataclasses import replace
from decimal import Decimal as D
from pathlib import Path
import unittest

from economics import break_even, load_scenarios

MANUAL, HYBRID, AGENT = load_scenarios(Path(__file__).with_name('scenarios.json'))


class EconomicsTests(unittest.TestCase):
    def test_manual_total(self):
        self.assertEqual(MANUAL.costs(1000)['total'], D('132000'))

    def test_hybrid_total(self):
        self.assertEqual(HYBRID.costs(1000)['total'], D('105000'))

    def test_agent_total(self):
        self.assertEqual(AGENT.costs(1000)['total'], D('118000'))

    def test_token_formula(self):
        self.assertEqual(HYBRID.token_per_assisted, D('1.8'))
        self.assertEqual(HYBRID.costs(1000)['tokens'], D('1440'))
        self.assertEqual(AGENT.costs(1000)['tokens'], D('10000'))

    def test_partial_adoption(self):
        self.assertEqual(HYBRID.costs(1000)['labour'], D('80000'))
        self.assertEqual(HYBRID.costs(1000)['tools'], D('1560'))

    def test_loss_and_correct_denominator(self):
        result = AGENT.costs(1000)
        self.assertEqual(result['expected_loss'], D('14000'))
        self.assertEqual(result['expected_correct'], D('888'))
        self.assertEqual(result['cost_per_correct'], D('118000') / 888)

    def test_setup_allocation(self):
        self.assertEqual(HYBRID.costs(1000)['setup_allocation'], D('3000'))
        self.assertEqual(HYBRID.fixed, D('15000'))

    def test_break_even_rounds_up(self):
        self.assertEqual(break_even(MANUAL, HYBRID), 358)
        self.assertGreater(HYBRID.costs(357)['total'], MANUAL.costs(357)['total'])
        self.assertLessEqual(HYBRID.costs(358)['total'], MANUAL.costs(358)['total'])

    def test_agent_parity(self):
        self.assertEqual(break_even(MANUAL, AGENT), 632)
        self.assertIsNone(break_even(HYBRID, AGENT))

    def test_equal_slopes(self):
        self.assertEqual(break_even(MANUAL, MANUAL), 0)
        self.assertIsNone(break_even(MANUAL, replace(MANUAL, fixed_monthly=D('1'))))

    def test_review_sensitivity(self):
        changed = replace(HYBRID, assisted_minutes=D('10'))
        self.assertEqual(changed.costs(1000)['total'], D('129000'))
        self.assertEqual(break_even(MANUAL, changed), 834)

    def test_exact_parity_with_repeating_fraction(self):
        baseline = replace(MANUAL, manual_minutes=D(1), labour_hourly=D(1),
                           missed_rate=D(0), false_alert_rate=D(0))
        candidate = replace(baseline, manual_minutes=D(0), fixed_monthly=D(1))
        self.assertEqual(break_even(baseline, candidate), 60)

    def test_zero_volume(self):
        result = HYBRID.costs(0)
        self.assertEqual(result['total'], D('15000'))
        self.assertIsNone(result['cost_per_eligible'])
        self.assertIsNone(result['cost_per_correct'])

    def test_no_correct_outcomes(self):
        result = replace(MANUAL, missed_rate=D('1'), false_alert_rate=D('0')).costs(10)
        self.assertIsNone(result['cost_per_correct'])

    def test_invalid_rates(self):
        for changes in ({'adoption': D('1.1')}, {'missed_rate': D('0.99')}, {'unresolved_rate': D('-0.1')}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                replace(MANUAL, **changes)

    def test_invalid_financial_inputs(self):
        for changes in ({'setup_cost': D('-1')}, {'labour_hourly': D('NaN')}, {'horizon_months': D('0')}, {'horizon_months': D('1.5')}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                replace(MANUAL, **changes)

    def test_invalid_volume(self):
        for volume in (-1, 1.5, True):
            with self.subTest(volume=volume), self.assertRaises(ValueError):
                MANUAL.costs(volume)


if __name__ == '__main__':
    unittest.main()
