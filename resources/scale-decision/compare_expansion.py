"""Reproduce fictional expansion economics using article #18's calculator."""
from dataclasses import replace
from decimal import Decimal as D
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
ECONOMICS = ROOT / 'examples' / 'ai-economics'
sys.path.insert(0, str(ECONOMICS))
from economics import break_even, load_scenarios

original_manual, original_hybrid, _ = load_scenarios(ECONOMICS / 'scenarios.json')
manual = replace(original_manual, manual_minutes=D('11'))
hybrid = replace(original_hybrid, manual_minutes=D('11'), fixed_monthly=D('16000'),
                 setup_cost=D('60000'))

CASES = [
    ('Pessimistic', 200, D('0.50'), D('10.5'), D('0.015'), D('0.09'), D('0.01'), D('0')),
    ('Base', 350, D('0.75'), D('8'), D('0.01'), D('0.07'), D('0.005'), D('8')),
    ('Optimistic', 1000, D('0.85'), D('6.5'), D('0.008'), D('0.06'), D('0'), D('30')),
]


def money(value):
    return f'{value:.2f}'


def show_case(name, volume, candidate, displaced_hours):
    old, new = manual.costs(volume), candidate.costs(volume)
    released = old['hours'] - new['hours']
    if not D('0') <= displaced_hours <= released:
        raise ValueError('assumed displaced overtime exceeds released capacity')
    recurring = new['tokens'] + new['tools'] + new['fixed_run']
    gross_cash = displaced_hours * D('750')
    net_cash = gross_cash - recurring
    print(name, 'volume', volume, 'manual', money(old['total']),
          'candidate', money(new['total']), 'economic advantage', money(old['total'] - new['total']),
          'parity', break_even(manual, candidate), 'released hours', money(released),
          'recurring expense', money(recurring), 'gross cash forecast', money(gross_cash),
          'net recurring cash forecast', money(net_cash),
          '12-month cash forecast after setup', money(net_cash * 12 - candidate.setup_cost))


if __name__ == '__main__':
    candidates = {}
    for name, volume, adoption, minutes, missed, false_alert, unresolved, overtime in CASES:
        candidate = replace(hybrid, name=name, adoption=adoption, assisted_minutes=minutes,
                            missed_rate=missed, false_alert_rate=false_alert, unresolved_rate=unresolved)
        candidates[name] = candidate
        show_case(name, volume, candidate, overtime)

    base = candidates['Base']
    variants = [
        ('Base', base),
        ('Assisted effort 7 min', replace(base, assisted_minutes=D('7'))),
        ('Double token prices', replace(base, input_price_per_million=base.input_price_per_million * 2,
                                        output_price_per_million=base.output_price_per_million * 2)),
        ('Fixed recurring 8000', replace(base, fixed_monthly=D('8000'))),
        ('Deterministic redesign', replace(base, assisted_minutes=D('9'), calls_per_assisted=D('0'),
                                           tool_cost_per_assisted=D('1'), fixed_monthly=D('5000'),
                                           setup_cost=D('12000'), missed_rate=D('0.012'),
                                           false_alert_rate=D('0.08'), unresolved_rate=D('0.005'))),
    ]
    for name, candidate in variants:
        print(name, 'cost at 350', money(candidate.costs(350)['total']),
              'parity', break_even(manual, candidate))
    print('Base maximum fixed equivalent at 350:', money((manual.variable - base.variable) * 350))
