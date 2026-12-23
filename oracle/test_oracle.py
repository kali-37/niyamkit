import json
import pathlib
import subprocess
import sys
import unittest
from fractions import Fraction

from oracle import LAKH, RUPEE, compute

OLD_YEARS = ("2080/81", "2081/82", "2082/83")


def case(year="2082/83", **changes):
    base = {
        "fiscalYear": year, "filing": "single", "gender": "male",
        "employmentIncome": "0", "otherIncome": "0", "pensionIncome": "0",
        "retirementContribution": "0", "contributesToSsfOrPensionFund": False,
        "soleProprietor": False, "lifeInsurancePremium": "0",
        "healthInsurancePremium": "0", "buildingInsurancePremium": "0",
        "educationFees": "0", "medicalExpenses": "0", "charityGifts": "0",
        "reliefFundGifts": "0", "drawnSalary": "0",
        "employerCar": False, "employerHouse": False, "remoteZone": "none",
        "disabled": False,
    }
    return base | {k: str(v) if type(v) is int else v for k, v in changes.items()}


def run(year="2082/83", **changes):
    return compute(case(year, **changes))


class Official(unittest.TestCase):
    def test_2083_worked_total(self):
        for filing in ("single", "couple"):
            r = run("2083/84", filing=filing, employmentIncome=60 * LAKH)
            self.assertEqual(r["tax"], 1_245_000 * RUPEE)

    def test_statute_cumulative_amounts(self):
        table = {"single": {5: 5_000, 7: 25_000, 10: 85_000},
                 "couple": {6: 6_000, 8: 26_000, 11: 86_000}}
        for year in OLD_YEARS:
            for filing, rows in table.items():
                for lakh, tax in rows.items():
                    with self.subTest(year=year, filing=filing, lakh=lakh):
                        r = run(year, filing=filing, employmentIncome=lakh * LAKH)
                        self.assertEqual(r["tax"], tax * RUPEE)

    def test_top_band_rates(self):
        def marginal(year, lakh):
            return (run(year, employmentIncome=(lakh + 1) * LAKH)["tax"]
                    - run(year, employmentIncome=lakh * LAKH)["tax"]) / LAKH
        for year in OLD_YEARS:
            self.assertEqual([marginal(year, x) for x in (19, 20, 49, 50)],
                             [Fraction(n, 100) for n in (30, 36, 36, 39)])
        self.assertEqual([marginal("2083/84", x) for x in (9, 10, 15, 25, 39, 40)],
                         [Fraction(n, 100) for n in (1, 10, 20, 27, 27, 29)])


class Reliefs(unittest.TestCase):
    def test_retirement_caps(self):
        big = dict(employmentIncome=30 * LAKH, retirementContribution=9 * LAKH)
        self.assertEqual(run("2080/81", **big)["totalDeductions"], 3 * LAKH)
        self.assertEqual(run("2080/81", contributesToSsfOrPensionFund=True, **big)
                         ["totalDeductions"], 5 * LAKH)
        self.assertEqual(run("2081/82", **big)["totalDeductions"], 5 * LAKH)
        third = run(employmentIncome=10 * LAKH, retirementContribution=9 * LAKH)
        self.assertEqual(third["totalDeductions"], Fraction(10 * LAKH, 3))

    def test_capped_premiums_fees_and_zone(self):
        args = dict(employmentIncome=20 * LAKH, lifeInsurancePremium=LAKH,
                    healthInsurancePremium=LAKH, buildingInsurancePremium=LAKH,
                    educationFees=5 * LAKH, remoteZone="A")
        self.assertEqual(run(**args)["totalDeductions"], 115_000 * RUPEE)
        self.assertEqual(run("2083/84", **args)["totalDeductions"], 145_000 * RUPEE)

    def test_pension_and_disability(self):
        r = run("2083/84", pensionIncome=12 * LAKH, disabled=True)
        self.assertEqual(r["totalDeductions"], Fraction(15, 2) * LAKH)
        self.assertEqual(r["tax"], 0)
        self.assertEqual(run(pensionIncome=LAKH, otherIncome=LAKH)["totalDeductions"], LAKH)
        self.assertEqual(run(employmentIncome=LAKH, disabled=True)["taxableIncome"], 0)

    def test_first_band(self):
        for flag in ("contributesToSsfOrPensionFund", "soleProprietor"):
            self.assertEqual(run(employmentIncome=7 * LAKH, **{flag: True})["tax"],
                             20_000 * RUPEE)
        self.assertEqual(run(employmentIncome=2 * LAKH, otherIncome=5 * LAKH)
                         ["firstBandTax"], 2_000 * RUPEE)
        self.assertEqual(run(otherIncome=5 * LAKH)["tax"], 0)

    def test_women_rebate(self):
        self.assertEqual(run(gender="female", employmentIncome=10 * LAKH)["womenRebate"],
                         8_500 * RUPEE)
        for extra in ("otherIncome", "pensionIncome"):
            self.assertEqual(run(gender="female", employmentIncome=10 * LAKH, **{extra: 1})
                             ["womenRebate"], 0)

    def test_medical_credit(self):
        def credit(income, spent, year="2082/83"):
            return run(year, employmentIncome=income, medicalExpenses=spent)["medicalCredit"]
        self.assertEqual(credit(10 * LAKH, LAKH, "2080/81"), 750 * RUPEE)
        for year in ("2081/82", "2082/83", "2083/84"):
            self.assertEqual(credit(10 * LAKH, LAKH, year), 1_500 * RUPEE)
        self.assertEqual(credit(10 * LAKH, 1_001), Fraction(3003, 20))
        self.assertEqual(credit(10_000 * RUPEE, LAKH), 100 * RUPEE)


class Cli(unittest.TestCase):
    def test_json_lines(self):
        script = pathlib.Path(__file__).with_name("oracle.py")
        lines = "\n".join(map(json.dumps, (case(employmentIncome=1),
                                          case("2083/84", employmentIncome=60 * LAKH))))
        done = subprocess.run([sys.executable, script], input=lines, text=True,
                              capture_output=True, check=True)
        first, second = map(json.loads, done.stdout.splitlines())
        self.assertEqual(first["tax"], "1/100")
        self.assertEqual(second["tax"], "124500000")

    def test_bad_input_rejected(self):
        for bad in ({"fiscalYear": "2079/80"}, {"employmentIncome": "-1"},
                    {"employmentIncome": "1.5"}, {"disabled": "no"}):
            with self.assertRaises(ValueError):
                compute(case() | bad)


if __name__ == "__main__":
    unittest.main()
