"""Independent test oracle: Nepal resident-individual income tax.

Source: readings.md (R1..R6 below cite its sections). All money is
exact paisa: int or Fraction, never float, never rounded.
CLI: JSON Lines on stdin -> JSON Lines on stdout, one output per input.
"""

import json
import sys
from fractions import Fraction

RUPEE = 100
LAKH = 100_000 * RUPEE

# Each band is (upper limit of taxable income or None, rate in percent).
_OLD = {  # R4, R5: identical for 2080/81, 2081/82 and 2082/83
    "single": ((5, 1), (7, 10), (10, 20), (20, 30), (50, 36), (None, 39)),
    "couple": ((6, 1), (8, 10), (11, 20), (20, 30), (50, 36), (None, 39)),
}
_NEW_BANDS = ((10, 1), (15, 10), (25, 20), (40, 27), (None, 29))  # R1 p1
_NEW = {"single": _NEW_BANDS, "couple": _NEW_BANDS}

BANDS = {"2080/81": _OLD, "2081/82": _OLD, "2082/83": _OLD, "2083/84": _NEW}
REMOTE = {"none": 0, "A": 50_000, "B": 40_000, "C": 30_000, "D": 20_000, "E": 10_000}
MONEY_FIELDS = (
    "employmentIncome", "otherIncome", "pensionIncome", "retirementContribution",
    "lifeInsurancePremium", "healthInsurancePremium", "buildingInsurancePremium",
    "educationFees", "medicalExpenses", "charityGifts", "reliefFundGifts",
    "drawnSalary",
)
FLAG_FIELDS = ("contributesToSsfOrPensionFund", "soleProprietor", "disabled",
               "employerCar", "employerHouse")


def validate(case):
    """Return the money fields as ints; reject anything outside the contract."""
    for key, allowed in (("fiscalYear", BANDS), ("filing", ("single", "couple")),
                         ("gender", ("female", "male", "other")), ("remoteZone", REMOTE)):
        if case[key] not in allowed:
            raise ValueError(f"bad {key}: {case[key]!r}")
    for key in FLAG_FIELDS:
        if not isinstance(case[key], bool):
            raise ValueError(f"{key} must be a boolean")
    money = {}
    for key in MONEY_FIELDS:
        text = case[key]
        if not (isinstance(text, str) and text.isascii() and text.isdigit()):
            raise ValueError(f"{key} must be a non-negative integer string of paisa")
        money[key] = int(text)
    return money


def band_amounts(bands, taxable):
    """Split taxable income into (amount in band, rate) pairs."""
    lower = 0
    for limit, percent in bands:
        top = taxable if limit is None else min(taxable, limit * LAKH)
        yield max(top - lower, Fraction(0)), Fraction(percent, 100)
        if limit is not None:
            lower = limit * LAKH


def deductions(case, m, assessable, first_band):
    year = case["fiscalYear"]
    new_year = year == "2083/84"
    cap = 5 * LAKH
    if year == "2080/81" and not case["contributesToSsfOrPensionFund"]:
        cap = 3 * LAKH  # R6, Rule 21
    retirement = min(m["retirementContribution"], cap, Fraction(assessable, 3))
    # R10, s.2(kana1): the 5% is taken of taxable income before any gift, but after s.63.
    gift_cap = (3 if new_year else 1) * LAKH
    parts = [
        retirement,
        min(m["charityGifts"], gift_cap, Fraction(assessable - retirement) / 20),
        m["reliefFundGifts"],
        min(Fraction(first_band, 4), m["pensionIncome"]),
        Fraction(first_band, 2) if case["disabled"] else 0,
        REMOTE[case["remoteZone"]] * RUPEE,
        min(m["lifeInsurancePremium"], 40_000 * RUPEE),
        min(m["healthInsurancePremium"], 20_000 * RUPEE),
        min(m["buildingInsurancePremium"], (10_000 if new_year else 5_000) * RUPEE),
    ]
    if new_year:
        parts.append(min(Fraction(m["educationFees"], 4), 25_000 * RUPEE))
    return min(Fraction(sum(parts)), Fraction(assessable))


def compute(case):
    """Return the exact result of one case as a dict of Fractions (paisa)."""
    m = validate(case)
    bands = BANDS[case["fiscalYear"]][case["filing"]]
    first_band = bands[0][0] * LAKH
    # R9, Rules 13 and 14: thousandths of the salary drawn, each cut to whole rupees.
    thousandths = 5 * case["employerCar"], 20 * case["employerHouse"]
    in_kind = sum(m["drawnSalary"] * part // (1000 * RUPEE) * RUPEE for part in thousandths)
    employment = m["employmentIncome"] + in_kind
    assessable = employment + m["otherIncome"] + m["pensionIncome"]
    deducted = deductions(case, m, assessable, first_band)
    taxable = assessable - deducted

    (_, first_rate), *upper = band_amounts(bands, taxable)
    # Convention: deductions eat employment income last, and what is left of
    # employment income fills the first band first.
    if case["contributesToSsfOrPensionFund"] or case["soleProprietor"]:
        first_tax = Fraction(0)
    else:
        first_tax = min(employment, taxable, first_band) * first_rate
    other_tax = sum((amount * rate for amount, rate in upper), Fraction(0))
    total = first_tax + other_tax

    only_employment = employment > 0 and m["otherIncome"] == 0 and m["pensionIncome"] == 0
    # Schedule 1 s.1(11) speaks of a "natural person"; a couple is taxed under s.1(2).
    gets_rebate = case["gender"] == "female" and only_employment and case["filing"] == "single"
    rebate = total / 10 if gets_rebate else Fraction(0)
    # R9, Rule 17(3): the 15th amendment doubled the cap from 1 Shrawan 2081.
    cap = (750 if case["fiscalYear"] == "2080/81" else 1_500) * RUPEE
    credit = min(Fraction(m["medicalExpenses"] * 15, 100), cap, total - rebate)
    return {
        "assessableIncome": Fraction(assessable),
        "totalDeductions": deducted,
        "taxableIncome": taxable,
        "firstBandTax": first_tax,
        "otherBandTax": other_tax,
        "womenRebate": rebate,
        "medicalCredit": Fraction(credit),
        "tax": total - rebate - credit,
    }


def main():
    for line in sys.stdin:
        if line.strip():
            result = compute(json.loads(line))
            print(json.dumps({key: str(value) for key, value in result.items()}))


if __name__ == "__main__":
    main()
