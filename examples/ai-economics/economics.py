from dataclasses import dataclass, fields
from decimal import Decimal
from fractions import Fraction
from math import ceil
import json
from pathlib import Path

D = Decimal
MILLION = D('1000000')


@dataclass(frozen=True)
class Scenario:
    name: str
    adoption: Decimal
    manual_minutes: Decimal
    assisted_minutes: Decimal
    labour_hourly: Decimal
    calls_per_assisted: Decimal
    input_tokens_per_call: Decimal
    output_tokens_per_call: Decimal
    input_price_per_million: Decimal
    output_price_per_million: Decimal
    tool_cost_per_assisted: Decimal
    fixed_monthly: Decimal
    setup_cost: Decimal
    horizon_months: Decimal
    missed_rate: Decimal
    false_alert_rate: Decimal
    unresolved_rate: Decimal
    missed_loss: Decimal
    false_alert_loss: Decimal
    unresolved_loss: Decimal

    def __post_init__(self):
        if not isinstance(self.name, str) or not self.name.strip():
            raise ValueError('name required')
        for field in fields(self):
            if field.name == 'name':
                continue
            value = getattr(self, field.name)
            if not isinstance(value, Decimal) or not value.is_finite() or value < 0:
                raise ValueError('finite nonnegative Decimal required: ' + field.name)
        if self.adoption > 1:
            raise ValueError('adoption must be between zero and one')
        if self.missed_rate + self.false_alert_rate + self.unresolved_rate > 1:
            raise ValueError('disjoint outcome rates must sum to at most one')
        if self.horizon_months <= 0 or self.horizon_months != self.horizon_months.to_integral_value():
            raise ValueError('positive whole-month horizon required')

    @property
    def fixed(self):
        return self.fixed_monthly + self.setup_cost / self.horizon_months

    @property
    def token_per_assisted(self):
        return self.calls_per_assisted * (
            self.input_tokens_per_call * self.input_price_per_million
            + self.output_tokens_per_call * self.output_price_per_million) / MILLION

    def costs(self, volume):
        if type(volume) is not int or volume < 0:
            raise ValueError('volume must be a nonnegative integer')
        assisted = D(volume) * self.adoption
        minutes = ((D(volume) - assisted) * self.manual_minutes
                   + assisted * self.assisted_minutes)
        hours = minutes / 60
        labour = minutes * self.labour_hourly / 60
        tokens = assisted * self.token_per_assisted
        tools = assisted * self.tool_cost_per_assisted
        loss = D(volume) * (self.missed_rate * self.missed_loss
                            + self.false_alert_rate * self.false_alert_loss
                            + self.unresolved_rate * self.unresolved_loss)
        total = labour + tokens + tools + self.fixed + loss
        correct = D(volume) * (1 - self.missed_rate - self.false_alert_rate - self.unresolved_rate)
        return {'hours': hours, 'labour': labour, 'tokens': tokens, 'tools': tools,
                'fixed_run': self.fixed_monthly, 'setup_allocation': self.setup_cost / self.horizon_months,
                'expected_loss': loss, 'total': total, 'expected_correct': correct,
                'cost_per_eligible': total / volume if volume else None,
                'cost_per_correct': total / correct if correct else None}

    @property
    def variable(self):
        result = self.costs(1)
        return result['labour'] + result['tokens'] + result['tools'] + result['expected_loss']


def break_even(baseline, candidate):
    """First whole volume at or beyond which candidate cost stays <= baseline.

    None means no sustained parity under these linear assumptions.
    """
    def coefficients(s):
        # Exact rational coefficients avoid ceiling errors at repeating decimals.
        f = Fraction
        a = f(s.adoption)
        labour = ((1 - a) * f(s.manual_minutes) + a * f(s.assisted_minutes)) * f(s.labour_hourly) / 60
        tokens = f(s.calls_per_assisted) * (f(s.input_tokens_per_call) * f(s.input_price_per_million)
                  + f(s.output_tokens_per_call) * f(s.output_price_per_million)) / 1000000
        losses = (f(s.missed_rate) * f(s.missed_loss) + f(s.false_alert_rate) * f(s.false_alert_loss)
                  + f(s.unresolved_rate) * f(s.unresolved_loss))
        fixed = f(s.fixed_monthly) + f(s.setup_cost) / f(s.horizon_months)
        variable = labour + a * (tokens + f(s.tool_cost_per_assisted)) + losses
        return fixed, variable

    base_fixed, base_variable = coefficients(baseline)
    candidate_fixed, candidate_variable = coefficients(candidate)
    saving = base_variable - candidate_variable
    extra_fixed = candidate_fixed - base_fixed
    if saving < 0:
        return None
    if saving == 0:
        return 0 if extra_fixed <= 0 else None
    return max(0, ceil(extra_fixed / saving))


def load_scenarios(path):
    records = json.loads(Path(path).read_text(encoding='utf-8'))
    return [Scenario(**{key: value if key == 'name' else D(value)
                        for key, value in row.items()}) for row in records]


if __name__ == '__main__':
    scenarios = load_scenarios(Path(__file__).with_name('scenarios.json'))
    for volume in (100, 350, 358, 1000, 2000):
        print(volume, ' | '.join(f'{s.name}: {s.costs(volume)["total"]:.2f}' for s in scenarios))
    for s in scenarios[1:]:
        print(s.name, 'sustained parity vs manual:', break_even(scenarios[0], s))
