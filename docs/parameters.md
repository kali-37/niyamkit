# Every value and its source

Written by `pnpm reference` from the rules. Do not edit it by hand.

Money is in rupees and rates are shares of one, so 0.01 is 1%. The word after a source says how that place was read: from the page itself (`eye`) or from extracted text (`machine`). "Checked by" names the person who has compared the value with its source. So far an AI has read every value and no person has.

### Does saving only in the Provident Fund, CIT or another fund remove the first-band tax?

सञ्चय कोष वा नागरिक लगानी कोषमा मात्र बचत गर्दा पहिलो स्ल्याबको कर हट्ने हो? · `np.income_tax.param.epf_or_cit_waives_first_band`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2027-07-17 | false<br>or true | interpretation | assumption | [ita-2082](#ita-2082) Sch.1 s.1(1)(ka) proviso, p.157 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.1 note (eye)<br>[pension-fund-act](#pension-fund-act) ss.2(nga), 3, 4 and 9: a body of its own, for permanent staff of the state (machine) | no one yet | The waiver names a pension fund and the contribution-based Social Security Fund. The Pension Fund is a body of its own under an Act of 2075, and not the Provident Fund or CIT, so this project reads the waiver as not covering those two. |

### Is a car or a house valued on the basic salary alone?

सवारी साधन र घरको मूल्य खाइपाई आएको तलबबाट मात्र गणना हुने हो? · `np.income_tax.param.benefits_use_basic_salary`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | true<br>or false | interpretation | act | [itr-2082](#itr-2082) rule 13, p.252 (eye) | no one yet | The rule says 'the salary drawn' and does not say whether allowances count. |
| 2026-07-17 | 2027-07-17 | true<br>or false | interpretation | act | [itr-17th](#itr-17th) leaves rule 13 as it stood (eye)<br>[itr-2082](#itr-2082) rule 13, p.252 (eye) | no one yet | The rule says 'the salary drawn' and does not say whether allowances count. |

### Car from the employer, share of the salary drawn

रोजगारदाताले दिएको सवारी साधन, खाइपाई आएको तलबको हिस्सा · `np.income_tax.param.car_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.005 | official | act | [itr-2082](#itr-2082) rule 13, p.252, no amendment noted (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.005 | official | act | [itr-17th](#itr-17th) leaves rule 13 as it stood (eye)<br>[itr-2082](#itr-2082) rule 13, p.252 (eye) | no one yet |  |

### House from the employer, share of the salary drawn

रोजगारदाताले दिएको भवन, खाइपाई आएको तलबको हिस्सा · `np.income_tax.param.house_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.02 | official | act | [itr-2082](#itr-2082) rule 13, p.252, no amendment noted (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.02 | official | act | [itr-17th](#itr-17th) leaves rule 13 as it stood (eye)<br>[itr-2082](#itr-2082) rule 13, p.252 (eye) | no one yet |  |

### Retirement contributions: largest share of assessable income

अवकाश योगदान: निर्धारणयोग्य आयको अधिकतम हिस्सा · `np.income_tax.param.retirement_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2024-07-16 | 1/3 | official | rule | [ird-faq](#ird-faq) retirement contribution (machine)<br>[itr-2080](#itr-2080) Rule 21 (machine)<br>[itr-2082](#itr-2082) Rule 21, p.255, and endnotes 7, 21 and 22 (eye) | no one yet |  |
| 2024-07-16 | 2026-07-17 | 1/3 | official | rule | [itr-2082](#itr-2082) Rule 21, p.255, and endnotes 7, 21 and 22 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 1/3 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 1 (eye) | no one yet |  |

### Retirement contributions: cap for the Social Security Fund

अवकाश योगदान सीमा: सामाजिक सुरक्षा कोष · `np.income_tax.param.retirement_cap_ssf`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2024-07-16 | 500000.00 | official | rule | [ird-faq](#ird-faq) retirement contribution (machine)<br>[itr-2080](#itr-2080) Rule 21 (machine)<br>[itr-2082](#itr-2082) Rule 21, p.255, and endnotes 7, 21 and 22 (eye) | no one yet |  |
| 2024-07-16 | 2026-07-17 | 500000.00 | official | rule | [itr-2082](#itr-2082) Rule 21, p.255, and endnotes 7, 21 and 22 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 500000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 1 (eye) | no one yet |  |

### Retirement contributions: cap for other approved funds

अवकाश योगदान सीमा: अन्य स्वीकृत कोष · `np.income_tax.param.retirement_cap_other`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2024-07-16 | 300000.00 | official | rule | [ird-faq](#ird-faq) retirement contribution (machine)<br>[itr-2080](#itr-2080) Rule 21 (machine)<br>[itr-2082](#itr-2082) Rule 21, p.255, and endnotes 7, 21 and 22 (eye) | no one yet |  |
| 2024-07-16 | 2026-07-17 | 500000.00 | official | rule | [itr-2082](#itr-2082) Rule 21, p.255, and endnotes 7, 21 and 22 (eye)<br>[ird-circulars-2080](#ird-circulars-2080) p.32, change to rule 21 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 500000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 1 (eye) | no one yet |  |

### Tax bands, individual

कर दर, एकल · `np.income_tax.param.bands_single`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | to 500000.00: 0.01<br>to 700000.00: 0.1<br>to 1000000.00: 0.2<br>to 2000000.00: 0.3<br>to 5000000.00: 0.36<br>above: 0.39 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(1), p.157 (eye) | no one yet | The endnotes that were read (pp.228-244) show no change of this scale by the Finance Acts of 2081 and 2082. The heading of endnote 424 was not seen. |
| 2026-07-17 | 2027-07-17 | to 1000000.00: 0.01<br>to 1500000.00: 0.1<br>to 2500000.00: 0.2<br>to 4000000.00: 0.27<br>above: 0.29 | official | act | [fa-2083](#fa-2083) s.57(26)(ka), p.198 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.1 (eye) | no one yet |  |

### Tax bands, couple

कर दर, दम्पती · `np.income_tax.param.bands_couple`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | to 600000.00: 0.01<br>to 800000.00: 0.1<br>to 1100000.00: 0.2<br>to 2000000.00: 0.3<br>to 5000000.00: 0.36<br>above: 0.39 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(2), p.158 (eye) | no one yet | The endnotes that were read (pp.228-244) show no change of this scale by the Finance Acts of 2081 and 2082. The heading of endnote 424 was not seen. |
| 2026-07-17 | 2027-07-17 | to 1000000.00: 0.01<br>to 1500000.00: 0.1<br>to 2500000.00: 0.2<br>to 4000000.00: 0.27<br>above: 0.29 | official | act | [fa-2083](#fa-2083) s.57(26)(ka) and (kha), p.198 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.1 (eye) | no one yet | The separate table for couples was repealed. One person and a couple now share one table. |

### For a couple, are the pension and disability deductions shares of the couple's own first band?

दम्पतीको हकमा निवृत्तभरण र अपाङ्गता छुट दम्पतीकै पहिलो स्ल्याबबाट गणना हुने हो? · `np.income_tax.param.couple_band_sets_shares`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | true<br>or false | secondary | guidance | [baker-tilly-2082](#baker-tilly-2082) pension deduction (machine)<br>[ita-2082](#ita-2082) Sch.1 s.1(9ka) and (10), p.161 (eye) | no one yet | The Act says 'the amount in clause (ka)' and does not say which table is meant for a couple. An accounting firm uses the couple's table. |

### Pension deduction, share of the first band

निवृत्तभरण छुट, पहिलो स्ल्याबको हिस्सा · `np.income_tax.param.pension_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.25 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(9ka), p.161 and endnote 440 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.25 | official | act | [fa-2083](#fa-2083) s.57(26)(nga), p.199 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.2 item 4 (eye) | no one yet |  |

### Disability deduction, share of the first band

अपाङ्गता छुट, पहिलो स्ल्याबको हिस्सा · `np.income_tax.param.disability_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.5 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(10), p.161 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.5 | official | act | [fa-2083](#fa-2083) s.57(26)(cha), pp.199-200 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.2 item 5 (eye) | no one yet |  |

### Remote-area deduction, class A

दुर्गम क्षेत्र छुट, क वर्ग · `np.income_tax.param.remote_a`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 50000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(5), p.160 (eye)<br>[itr-2082](#itr-2082) Rule 38, p.261 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 50000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 2 (eye) | no one yet |  |

### Remote-area deduction, class B

दुर्गम क्षेत्र छुट, ख वर्ग · `np.income_tax.param.remote_b`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 40000.00 | official | rule | [itr-2082](#itr-2082) Rule 38, p.261 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 40000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 2 (eye) | no one yet |  |

### Remote-area deduction, class C

दुर्गम क्षेत्र छुट, ग वर्ग · `np.income_tax.param.remote_c`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 30000.00 | official | rule | [itr-2082](#itr-2082) Rule 38, p.261 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 30000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 2 (eye) | no one yet |  |

### Remote-area deduction, class D

दुर्गम क्षेत्र छुट, घ वर्ग · `np.income_tax.param.remote_d`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 20000.00 | official | rule | [itr-2082](#itr-2082) Rule 38, p.261 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 20000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 2 (eye) | no one yet |  |

### Remote-area deduction, class E

दुर्गम क्षेत्र छुट, ङ वर्ग · `np.income_tax.param.remote_e`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 10000.00 | official | rule | [itr-2082](#itr-2082) Rule 38, p.261 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 10000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 2 (eye) | no one yet |  |

### Life insurance premium cap

जीवन (लगानी) बीमा प्रिमियम सीमा · `np.income_tax.param.life_cap`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 40000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(12), p.161 and endnote 444 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 40000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 6 (eye) | no one yet |  |

### Health insurance premium cap

स्वास्थ्य बीमा प्रिमियम सीमा · `np.income_tax.param.health_cap`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 20000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(16), p.162 and endnote 448 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 20000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.2 item 7 (eye) | no one yet |  |

### Own private building insurance premium cap

निजी भवन बीमा प्रिमियम सीमा · `np.income_tax.param.building_cap`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 5000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(16ka), p.162 and endnote 449 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 10000.00 | official | act | [fa-2083](#fa-2083) s.57(26)(ja), p.201 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.3 item 8 (eye) | no one yet |  |

### Children's education fees, deductible share

सन्ततिको शिक्षण शुल्क, कट्टी हुने हिस्सा · `np.income_tax.param.education_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.25 | official | act | [fa-2083](#fa-2083) s.57(26)(jha), p.201 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.3 item 9 (eye) | no one yet |  |

### Children's education fees, cap

सन्ततिको शिक्षण शुल्क सीमा · `np.income_tax.param.education_cap`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 25000.00 | official | act | [fa-2083](#fa-2083) s.57(26)(jha), p.201 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.3 item 9 (eye) | no one yet |  |

### Is the 5% for gifts taken before the deductions of Schedule 1?

चन्दाको ५ प्रतिशत अनुसूची १ का कट्टीअघिको आयबाट गणना हुने हो? · `np.income_tax.param.gift_share_before_schedule_1`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | true<br>or false | interpretation | act | [ita-2082](#ita-2082) s.2(kana1), p.15 and s.12(2), p.33 (eye) | no one yet | Section 2 speaks of taxable income as if no gift was made. The deductions of Schedule 1 are read as coming after that. |
| 2026-07-17 | 2027-07-17 | true<br>or false | interpretation | act | [fa-2083](#fa-2083) s.57 on s.12(2), p.191 (eye)<br>[ita-2082](#ita-2082) s.2(kana1), p.15 (eye) | no one yet | Section 2 speaks of taxable income as if no gift was made. The deductions of Schedule 1 are read as coming after that. |

### Gifts to approved organisations, largest share of adjusted taxable income

स्वीकृत संस्थालाई दिएको चन्दा, समायोजित करयोग्य आयको अधिकतम हिस्सा · `np.income_tax.param.gift_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.05 | official | act | [ita-2082](#ita-2082) s.12(2), p.33 and endnote 143, p.192 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.05 | official | act | [fa-2083](#fa-2083) s.57 on s.12(2), p.191, which changes only the amount (eye)<br>[ird-booklet-2083](#ird-booklet-2083) p.10 (eye) | no one yet |  |

### Gifts to approved organisations, cap

स्वीकृत संस्थालाई दिएको चन्दा सीमा · `np.income_tax.param.gift_cap`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 100000.00 | official | act | [ita-2082](#ita-2082) s.12(2), p.33 and endnote 143, p.192 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 300000.00 | official | act | [fa-2083](#fa-2083) s.57 on s.12(2), p.191 (eye)<br>[ird-booklet-2083](#ird-booklet-2083) p.10 (eye) | no one yet |  |

### Do deductions reduce the pension before the salary?

कट्टीले तलबभन्दा पहिले निवृत्तभरण घटाउने हो? · `np.income_tax.param.salary_fills_first_band_first`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2027-07-17 | true<br>or false | interpretation | assumption | [ita-2082](#ita-2082) Sch.1 s.1(1)(ka), p.157 (eye) | no one yet | The first band taxes only salary. The law does not say which income the deductions reduce first when a person has both. |

### Does the rebate for women apply when a couple files together?

दम्पतीले सँगै विवरण पेश गर्दा महिला छुट पाइने हो? · `np.income_tax.param.women_rebate_for_couples`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2027-07-17 | false<br>or true | interpretation | assumption | [ita-2082](#ita-2082) Sch.1 s.1(11), p.161 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.3 item 10 (eye) | no one yet | The law gives the rebate to a woman who earns only a salary. It does not mention couples who file together, and other calculators leave them out. |

### Does a pension count as salary for the rebate for women?

महिला छुटका लागि निवृत्तभरणलाई पनि तलब मान्ने हो? · `np.income_tax.param.women_rebate_with_pension`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2027-07-17 | false<br>or true | interpretation | assumption | [ita-2082](#ita-2082) Sch.1 s.1(11), p.161 (eye)<br>[ird-rates-2083](#ird-rates-2083) p.3 item 10 (eye) | no one yet | The rebate needs income from employment only. No text was found that says how a pension counts. |

### Tax rebate for a woman whose only income is a salary

तलब मात्र आय भएकी महिलाको कर छुट · `np.income_tax.param.women_rebate`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.1 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(11), p.161 and endnote 442 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.1 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3 item 10 (eye) | no one yet |  |

### Medical tax credit, share of approved cost

औषधि उपचार कर मिलान, खर्चको हिस्सा · `np.income_tax.param.medical_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.15 | official | act | [ita-2082](#ita-2082) s.51(2) (machine) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.15 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3 item 11 (eye) | no one yet |  |

### Medical tax credit, yearly cap

औषधि उपचार कर मिलान, वार्षिक सीमा · `np.income_tax.param.medical_cap`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2024-07-16 | 750.00 | official | rule | [ird-faq](#ird-faq) medical tax credit (machine)<br>[itr-2080](#itr-2080) Rule 17(3) (machine)<br>[itr-2082](#itr-2082) Rule 17(3), p.254, and endnotes 7 and 18 (eye) | no one yet |  |
| 2024-07-16 | 2026-07-17 | 1500.00 | official | rule | [itr-2082](#itr-2082) Rule 17(3), p.254, and endnotes 7 and 18 (eye)<br>[ird-circulars-2080](#ird-circulars-2080) p.32, change to rule 17(3) (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 1500.00<br>or 750.00 | disputed | rule | [itr-2082](#itr-2082) Rule 17(3), p.254, and endnotes 7 and 18 (eye)<br>[ird-circulars-2080](#ird-circulars-2080) p.32, change to rule 17(3) (eye)<br>[itr-17th](#itr-17th) whole text: changes rules 15 and 26 only (eye)<br>[ird-rates-2083](#ird-rates-2083) p.3 item 11 (eye) | no one yet | Rule 17 says Rs 1,500, and in 2081 the tax office told its own offices so. Its sheet for 2083/84 still prints Rs 750. |

### May a professional use the flat tax, D-01?

पेसागत सेवाले एकमुष्ट कर (D-01) तिर्न मिल्छ? · `np.small_business_tax.param.professionals_may_use_flat_tax`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | true | interpretation | act | [ird-rates-2083](#ird-rates-2083) p.3, quoting s.4(4) (eye) | no one yet | The Act shuts professionals out of the tax on turnover (D-02) by name, and says nothing of the kind for the flat tax. A private site says that D-01 is closed to them too. |

### Flat tax (D-01): highest yearly turnover

पूर्वानुमानित कर (D-01): अधिकतम कारोबार · `np.small_business_tax.param.flat_turnover_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 3000000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3, quoting s.4(4) (eye) | no one yet |  |

### Flat tax (D-01): highest business income

पूर्वानुमानित कर (D-01): अधिकतम आय · `np.small_business_tax.param.flat_income_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 300000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3, quoting s.4(4) (eye) | no one yet |  |

### Tax on turnover (D-02): highest yearly turnover

कारोबारको आधारमा लाग्ने कर (D-02): अधिकतम कारोबार · `np.small_business_tax.param.turnover_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 10000000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.4, quoting s.4(4ka) (eye) | no one yet |  |

### Tax on turnover (D-02): highest business income

कारोबारको आधारमा लाग्ने कर (D-02): अधिकतम आय · `np.small_business_tax.param.turnover_income_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 1000000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.4, quoting s.4(4ka) (eye) | no one yet |  |

### Flat tax, metropolitan or sub-metropolitan city

एकमुष्ट कर, महानगरपालिका वा उपमहानगरपालिका · `np.small_business_tax.param.flat_metro`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 7500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3 (eye) | no one yet |  |

### Flat tax, municipality

एकमुष्ट कर, नगरपालिका · `np.small_business_tax.param.flat_municipality`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 4000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3 (eye) | no one yet |  |

### Flat tax, elsewhere

एकमुष्ट कर, अन्य क्षेत्र · `np.small_business_tax.param.flat_other`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 2500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.3 (eye) | no one yet |  |

### Tax on turnover: gas, cigarettes and other goods with a margin of up to 3%

कारोबारमा कर: ग्यास, चुरोटलगायत ३ प्रतिशतसम्म मार्जिनका वस्तु · `np.small_business_tax.param.turnover_low_margin`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | to 3000000.00: 0<br>to 5000000.00: 0.0025<br>above: 0.003 | official | guidance | [ird-rates-2083](#ird-rates-2083) pp.4-5 (eye) | no one yet |  |

### Tax on turnover: other goods

कारोबारमा कर: अन्य वस्तु · `np.small_business_tax.param.turnover_goods`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | to 3000000.00: 0<br>to 5000000.00: 0.01<br>above: 0.008 | official | guidance | [ird-rates-2083](#ird-rates-2083) pp.4-5 (eye) | no one yet |  |

### Tax on turnover: services

कारोबारमा कर: सेवा व्यवसाय · `np.small_business_tax.param.turnover_services`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | to 3000000.00: 0<br>above: 0.02 | official | guidance | [ird-rates-2083](#ird-rates-2083) pp.4-5 (eye) | no one yet |  |

### Tax on foreign-currency income from software, consultancy or social media content

विदेशी मुद्रामा प्राप्त सफ्टवेयर, परामर्श वा सामाजिक सञ्जाल आयमा कर · `np.foreign_service_tax.param.rate`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 0.05 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(4ka), p.160 and endnote 435 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 0.05 | official | guidance | [ird-rates-2083](#ird-rates-2083) pp.5-6 (eye)<br>[ord-21-2083](#ord-21-2083) s.3(7), p.4: adds s.95ka(5kha) on land pooling only (eye) | no one yet | Ordinance 21 of 2083 changed section 95ka from 23 Mangsir 2083, but not the subsections on this income. |

### Contracts: nothing is withheld up to

ठेक्का वा करार: यति रकमसम्म कर कट्टी हुँदैन · `np.withholding_tax.param.contract_threshold`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 50000.00 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.3, s.89(1) (eye) | no one yet |  |

### Prizes: nothing is withheld up to

पुरस्कार: यति रकमसम्म कर कट्टी हुँदैन · `np.withholding_tax.param.prize_exempt`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 500000.00 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.3, s.88ka(2) (eye) | no one yet |  |

### Retirement lump sum: smallest part without tax

अवकाश भुक्तानी: कर नलाग्ने न्यूनतम रकम · `np.withholding_tax.param.retirement_exempt_amount`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 500000.00 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(1) (eye) | no one yet |  |

### Retirement lump sum: share without tax, if larger

अवकाश भुक्तानी: कर नलाग्ने हिस्सा, बढी भए · `np.withholding_tax.param.retirement_exempt_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.5 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(1) (eye) | no one yet |  |

### Tax withheld: Interest from a bank, cooperative or bond, to a person outside a business

कर कट्टी: बैंक, सहकारी वा ऋणपत्रबाट व्यक्तिले व्यवसायबाहेक पाउने ब्याज · `np.withholding_tax.param.rate_interest_from_bank`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.06 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(3) (eye) | no one yet |  |

### Tax withheld: Other interest

कर कट्टी: अन्य ब्याज · `np.withholding_tax.param.rate_other_interest`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.15 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1) (eye) | no one yet |  |

### Tax withheld: Dividend

कर कट्टी: लाभांश · `np.withholding_tax.param.rate_dividend`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.05 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(2)(ka) (eye) | no one yet |  |

### Tax withheld: Service fee, commission, royalty or sales bonus

कर कट्टी: सेवा शुल्क, कमिसन, रोयल्टी वा बिक्री बोनस · `np.withholding_tax.param.rate_service_fee`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.15 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1) (eye) | no one yet |  |

### Tax withheld: Service fee, provider registered for VAT

कर कट्टी: सेवा शुल्क, मूल्य अभिवृद्धि करमा दर्ता भएकोलाई · `np.withholding_tax.param.rate_service_fee_vat`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.015 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(4) (eye) | no one yet |  |

### Tax withheld: Contract

कर कट्टी: ठेक्का वा करार · `np.withholding_tax.param.rate_contract`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.015 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.3, s.89(1) (eye) | no one yet |  |

### Tax withheld: Meeting allowance

कर कट्टी: बैठक भत्ता · `np.withholding_tax.param.rate_meeting`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.15 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1), 92(1)(ja) (eye) | no one yet |  |

### Tax withheld: Occasional teaching, or setting and marking exams

कर कट्टी: पटके अध्यापन, प्रश्नपत्र तयारी वा उत्तरपुस्तिका जाँच · `np.withholding_tax.param.rate_teaching`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.15 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1), 92(1)(ja) (eye) | no one yet |  |

### Tax withheld: House rent paid to a person

कर कट्टी: प्राकृतिक व्यक्तिलाई तिरेको घर बहाल · `np.withholding_tax.param.rate_house_rent_to_person`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.3, s.88(1)(5)(kha) (eye) | no one yet |  |

### Tax withheld: Rent of land paid to a person

कर कट्टी: प्राकृतिक व्यक्तिलाई तिरेको जग्गा भाडा · `np.withholding_tax.param.rate_land_rent_to_person`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.1 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(5), and p.5, s.92 (kha) (eye) | no one yet |  |

### Tax withheld: Other rent

कर कट्टी: अन्य भाडा · `np.withholding_tax.param.rate_other_rent`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.1 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(5) (eye) | no one yet |  |

### Tax withheld: Vehicle hire, owner not registered for VAT

कर कट्टी: सवारी साधन भाडा, मूल्य अभिवृद्धि करमा दर्ता नभएकोलाई · `np.withholding_tax.param.rate_vehicle_rent`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.1 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(5), and p.6, s.92 (ta) (eye) | no one yet |  |

### Tax withheld: Vehicle hire, owner registered for VAT

कर कट्टी: सवारी साधन भाडा, मूल्य अभिवृद्धि करमा दर्ता भएकोलाई · `np.withholding_tax.param.rate_vehicle_rent_vat`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.015 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(5)(ka) (eye) | no one yet |  |

### Tax withheld: Carrying goods, or hire of a goods vehicle

कर कट्टी: ढुवानी सेवा वा ढुवानी साधनको भाडा · `np.withholding_tax.param.rate_transport`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.025 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(1)(8) (eye) | no one yet |  |

### Tax withheld: Carrying goods, provider registered for VAT

कर कट्टी: ढुवानी, मूल्य अभिवृद्धि करमा दर्ता भएकोलाई · `np.withholding_tax.param.rate_transport_vat`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.015 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(1)(8), proviso (eye) | no one yet |  |

### Tax withheld: Commission of an insurance agent

कर कट्टी: बीमा अभिकर्ताको सेवा शुल्क वा कमिसन · `np.withholding_tax.param.rate_insurance_agent`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.2 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(1)(14) (eye) | no one yet |  |

### Tax withheld: Royalty for a literary work

कर कट्टी: साहित्यिक लेख वा रचनाको रोयल्टी · `np.withholding_tax.param.rate_literary_royalty`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.015 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(1)(13) (eye) | no one yet |  |

### Tax withheld: Article in a newspaper or magazine

कर कट्टी: पत्रपत्रिकामा प्रकाशित लेख रचना · `np.withholding_tax.param.rate_press_article`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.3, s.88(4)(ka1) (eye) | no one yet |  |

### Tax withheld: Lump sum from the government or an approved retirement fund

कर कट्टी: सरकार वा स्वीकृत अवकाश कोषबाट अवकाश भुक्तानी · `np.withholding_tax.param.rate_retirement_payment`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.05 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.1, s.88(1)(1) (eye) | no one yet |  |

### Tax withheld: Gain from life insurance

कर कट्टी: लगानी (जीवन) बीमाको लाभ · `np.withholding_tax.param.rate_life_insurance_gain`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.05 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(2)(kha) (eye) | no one yet |  |

### Tax withheld: Windfall, such as a lottery win

कर कट्टी: आकस्मिक लाभ, जस्तै चिट्ठा · `np.withholding_tax.param.rate_windfall`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.25 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88ka(1) (eye) | no one yet |  |

### Tax withheld: Prize for literature, art, sport, science or public service

कर कट्टी: साहित्य, कला, खेलकुद, विज्ञान वा सार्वजनिक सेवाको पुरस्कार · `np.withholding_tax.param.rate_prize`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.25 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.3, s.88ka(2) (eye) | no one yet |  |

### Tax withheld: Gain on land or a house owned for 5 years or more

कर कट्टी: ५ वर्ष वा बढी स्वामित्वको जग्गा वा घरको लाभ · `np.withholding_tax.param.rate_land_gain_long`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.075 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.4, s.95ka(5)(ka) (eye) | no one yet |  |

### Tax withheld: Gain on land or a house owned for less than 5 years

कर कट्टी: ५ वर्षभन्दा कम स्वामित्वको जग्गा वा घरको लाभ · `np.withholding_tax.param.rate_land_gain_short`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.1 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.4, s.95ka(5)(kha) (eye) | no one yet |  |

### Tax withheld: Gain on shares that are not listed, for a resident person

कर कट्टी: सूचीकृत नभएको सेयरको लाभ, बासिन्दा प्राकृतिक व्यक्ति · `np.withholding_tax.param.rate_unlisted_share_gain`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.1 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.4, s.95ka(2)(kha) (eye) | no one yet |  |

### Tax withheld: Fees paid to a foreign school or university

कर कट्टी: विदेशी विद्यालय वा विश्वविद्यालयलाई शुल्क · `np.withholding_tax.param.rate_foreign_school_fee`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.05 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.2, s.88(1)(11) (eye) | no one yet |  |

### Tax withheld: Fee for a language test to study abroad

कर कट्टी: विदेशमा पढ्न दिइने भाषा परीक्षाको शुल्क · `np.withholding_tax.param.rate_language_test_fee`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.15 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.4, s.95ka(6ka) (eye) | no one yet |  |

### Tax withheld: Sale through an online shop's platform

कर कट्टी: अनलाइन व्यापार प्लेटफर्ममार्फत बिक्री · `np.withholding_tax.param.rate_online_sale`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.01 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.5, s.95ka(6nga) (eye) | no one yet |  |

### Tax withheld: Rides given through a ride-sharing platform

कर कट्टी: राइड सेयरिङ प्लेटफर्ममार्फत सेवा · `np.withholding_tax.param.rate_ride_sharing`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 0.01 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.5, s.95ka(6cha) (eye) | no one yet |  |

### Meeting allowance: the tax is final up to, per meeting

बैठक भत्ता: प्रति बैठक यति रकमसम्म कर अन्तिम हुन्छ · `np.withholding_tax.param.meeting_final_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 20000.00 | official | guidance | [ird-withholding-2083](#ird-withholding-2083) p.6, s.92(1)(ja) (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Car, jeep, van or microbus, up to 1,300 cc

भाडाका सवारीको वार्षिक कर: कार, जिप, भ्यान वा माइक्रोबस, १३०० सीसीसम्म · `np.hire_vehicle_tax.param.amount_car_1300`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 5500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 6500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Car, jeep, van or microbus, up to 2,000 cc

भाडाका सवारीको वार्षिक कर: कार, जिप, भ्यान वा माइक्रोबस, २००० सीसीसम्म · `np.hire_vehicle_tax.param.amount_car_2000`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 6000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 7000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Car, jeep, van or microbus, up to 2,900 cc

भाडाका सवारीको वार्षिक कर: कार, जिप, भ्यान वा माइक्रोबस, २९०० सीसीसम्म · `np.hire_vehicle_tax.param.amount_car_2900`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 6500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 7500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Car, jeep, van or microbus, up to 4,000 cc

भाडाका सवारीको वार्षिक कर: कार, जिप, भ्यान वा माइक्रोबस, ४००० सीसीसम्म · `np.hire_vehicle_tax.param.amount_car_4000`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 8000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 9500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Car, jeep, van or microbus, above 4,000 cc

भाडाका सवारीको वार्षिक कर: कार, जिप, भ्यान वा माइक्रोबस, ४००० सीसीभन्दा माथि · `np.hire_vehicle_tax.param.amount_car_above_4000`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 9000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 11000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Mini truck, minibus or water tanker

भाडाका सवारीको वार्षिक कर: मिनीट्रक, मिनीबस वा पानी ट्याङ्कर · `np.hire_vehicle_tax.param.amount_small_truck`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 8000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 9500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Mini tipper

भाडाका सवारीको वार्षिक कर: मिनी टिपर · `np.hire_vehicle_tax.param.amount_mini_tipper`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 9000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 11000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Truck or bus

भाडाका सवारीको वार्षिक कर: ट्रक वा बस · `np.hire_vehicle_tax.param.amount_truck_or_bus`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 10500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 12500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Dozer, excavator, loader, roller or crane

भाडाका सवारीको वार्षिक कर: डोजर, एक्साभेटर, लोडर, रोलर वा क्रेन · `np.hire_vehicle_tax.param.amount_heavy_machine`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 15500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 17500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Oil tanker, gas bullet or tipper

भाडाका सवारीको वार्षिक कर: तेल ट्याङ्कर, ग्यास बुलेट वा टिपर · `np.hire_vehicle_tax.param.amount_oil_tanker`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 15500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 17500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Tractor

भाडाका सवारीको वार्षिक कर: ट्र्याक्टर · `np.hire_vehicle_tax.param.amount_tractor`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 2500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 3500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Power tiller

भाडाका सवारीको वार्षिक कर: पावर टिलर · `np.hire_vehicle_tax.param.amount_power_tiller`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 2000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 3000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Auto rickshaw, three-wheeler or tempo

भाडाका सवारीको वार्षिक कर: अटो रिक्सा, थ्री ह्विलर वा टेम्पो · `np.hire_vehicle_tax.param.amount_three_wheeler`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 2500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 3500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Electric vehicle, up to 50 kW

भाडाका सवारीको वार्षिक कर: विद्युतीय सवारी, ५० किलोवाटसम्म · `np.hire_vehicle_tax.param.amount_electric_50`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 3000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 4000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Electric vehicle, up to 125 kW

भाडाका सवारीको वार्षिक कर: विद्युतीय सवारी, १२५ किलोवाटसम्म · `np.hire_vehicle_tax.param.amount_electric_125`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 4000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 5000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Electric vehicle, up to 200 kW

भाडाका सवारीको वार्षिक कर: विद्युतीय सवारी, २०० किलोवाटसम्म · `np.hire_vehicle_tax.param.amount_electric_200`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 6000.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 7500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Electric vehicle, above 200 kW

भाडाका सवारीको वार्षिक कर: विद्युतीय सवारी, २०० किलोवाटभन्दा माथि · `np.hire_vehicle_tax.param.amount_electric_above_200`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-07-17 | 7500.00 | official | act | [ita-2082](#ita-2082) Sch.1 s.1(13), pp.161-162 and endnote 445 (eye) | no one yet |  |
| 2026-07-17 | 2027-07-17 | 9500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Electric rickshaw

भाडाका सवारीको वार्षिक कर: विद्युतीय ई-रिक्सा · `np.hire_vehicle_tax.param.amount_e_rickshaw`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 3500.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Yearly tax for each hire vehicle: Two-wheeler

भाडाका सवारीको वार्षिक कर: दुई पाङ्ग्रे सवारी · `np.hire_vehicle_tax.param.amount_two_wheeler`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 3000.00 | official | guidance | [ird-rates-2083](#ird-rates-2083) p.6 (eye) | no one yet |  |

### Contribution base: smallest share of total pay

योगदानयोग्य आय: कुल पारिश्रमिकको न्यूनतम हिस्सा · `np.ssf.param.floor_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2026-12-08 | 0 | interpretation | assumption |  | no one yet | No floor was found before Ordinance 16 of 2083. |
| 2026-12-08 | 2027-07-17 | 0.6 | official | ordinance | [ord-16-2083](#ord-16-2083) s.4, new s.7(1ka), p.2 (eye) | no one yet | In force from 22 Mangsir 2083. An ordinance lapses 60 days after both Houses of Parliament meet unless they pass it. Which allowances count as pay is not settled. |

### Social Security Fund: employee's share

सामाजिक सुरक्षा कोष: श्रमिकको योगदान · `np.ssf.param.employee_rate`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2025-04-14 | 0.11 | secondary | rule | [ssf-pioneer](#ssf-pioneer) contribution table (machine) | no one yet | The rule of the Fund was read as it stands since 1 Baisakh 2082. For the time before, the split comes from a law firm. |
| 2025-04-14 | 2027-07-17 | 0.11 | official | rule | [ssf-procedure](#ssf-procedure) s.25, p.17, as changed by the 4th amendment (eye) | no one yet |  |

### Social Security Fund: employer's share

सामाजिक सुरक्षा कोष: रोजगारदाताको योगदान · `np.ssf.param.employer_rate`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2023-07-17 | 2025-04-14 | 0.2 | secondary | rule | [ssf-pioneer](#ssf-pioneer) contribution table (machine) | no one yet | The rule of the Fund was read as it stands since 1 Baisakh 2082. For the time before, the split comes from a law firm. |
| 2025-04-14 | 2027-07-17 | 0.2 | official | rule | [ssf-procedure](#ssf-procedure) s.25, p.17, as changed by the 4th amendment (eye) | no one yet |  |

### Days that a month's pay is divided by to find a day's pay

एक दिनको पारिश्रमिक निकाल्न मासिक पारिश्रमिक भाग गर्ने दिन · `np.labour_pay.param.paid_days`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 26<br>or 30 | interpretation | act | [labour-act](#labour-act) s.31(1), p.15, which names no divisor (eye)<br>[wage-notice-2082](#wage-notice-2082) monthly 19,550 and daily 754 (eye)<br>[labour-rules](#labour-rules) rules 77 and 78, which name no divisor either (machine) | no one yet | Neither the Act nor the Labour Rules say how to get from a month's pay to an hour's. The minimum wages for a month and for a day are 26 days apart, so 26 is used. |

### Working hours in a day

दैनिक काम गर्ने घण्टा · `np.labour_pay.param.hours_a_day`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 8 | official | act | [labour-act](#labour-act) s.28(1), p.14 (eye)<br>[ord-15-2083](#ord-15-2083) s.2, which leaves this section as it stood (eye) | no one yet |  |

### Pay for overtime, as a multiple of basic pay

अतिरिक्त समयको पारिश्रमिक, आधारभूत पारिश्रमिकको गुणन · `np.labour_pay.param.overtime_rate`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 1.5 | official | act | [labour-act](#labour-act) s.31(1), p.15 (eye)<br>[ord-15-2083](#ord-15-2083) s.2, which leaves this section as it stood (eye) | no one yet |  |

### Most hours of overtime in a week

हप्तामा अतिरिक्त समयको अधिकतम घण्टा · `np.labour_pay.param.overtime_week_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 24 | official | act | [labour-act](#labour-act) s.30(1), p.15 (eye)<br>[ord-15-2083](#ord-15-2083) s.2, which leaves this section as it stood (eye) | no one yet |  |

### Minimum wage for an hour: basic pay

न्यूनतम प्रतिघण्टा आधारभूत पारिश्रमिक · `np.labour_pay.param.least_basic_hour`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 63.00 | official | rule | [wage-notice-2082](#wage-notice-2082) p.5, table, row for an hour (eye) | no one yet | In force from 1 Shrawan 2082 for all workers but those of tea estates. The Act has the wage reviewed every two years. |

### Provident fund: each side's share of basic pay

सञ्चय कोष: दुवै पक्षको योगदान, आधारभूत पारिश्रमिकको हिस्सा · `np.labour_pay.param.provident_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 0.1 | official | act | [labour-act](#labour-act) s.52(1), p.21 (eye)<br>[ord-15-2083](#ord-15-2083) s.2, which leaves this section as it stood (eye) | no one yet |  |

### Gratuity, share of basic pay

उपदान, आधारभूत पारिश्रमिकको हिस्सा · `np.labour_pay.param.gratuity_share`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 0.0833 | official | act | [labour-act](#labour-act) s.53(1), p.22 (eye)<br>[ord-15-2083](#ord-15-2083) s.2, which leaves this section as it stood (eye) | no one yet |  |

### Minimum wage for a month: basic pay

न्यूनतम मासिक आधारभूत पारिश्रमिक · `np.labour_pay.param.least_basic`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 12170.00 | official | rule | [wage-notice-2082](#wage-notice-2082) p.5, table, row for a month (eye)<br>[wage-poster-2083](#wage-poster-2083) point 2, which repeats the amounts in December 2026 (eye) | no one yet | In force from 1 Shrawan 2082 for all workers but those of tea estates. The Act has the wage reviewed every two years. |

### Minimum wage for a month, with the dearness allowance

महँगी भत्तासहित न्यूनतम मासिक पारिश्रमिक · `np.labour_pay.param.least_total`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2025-07-17 | 2027-07-17 | 19550.00 | official | rule | [wage-notice-2082](#wage-notice-2082) p.5, table, row for a month (eye)<br>[wage-poster-2083](#wage-poster-2083) point 2, which repeats the amounts in December 2026 (eye) | no one yet | In force from 1 Shrawan 2082 for all workers but those of tea estates. The Act has the wage reviewed every two years. |

### Child nutrition grant: age at which it ends

बाल पोषण अनुदान पाउन छाड्ने उमेर · `np.social_allowance.param.child_age_limit`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 5 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, rows 9 and 10 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 8 (eye) | no one yet |  |

### Smallest age: Senior citizen

न्यूनतम उमेर: ज्येष्ठ नागरिक · `np.social_allowance.param.age_senior`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 70 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 1 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 1 (eye) | no one yet |  |

### Smallest age: Dalit senior, or senior of a former Karnali district

न्यूनतम उमेर: दलित वा साविक कर्णालीका ज्येष्ठ नागरिक · `np.social_allowance.param.age_senior_dalit_or_karnali`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 60 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, rows 2 and 3 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 2 (eye) | no one yet |  |

### Smallest age: Single woman

न्यूनतम उमेर: एकल महिला · `np.social_allowance.param.age_single_woman`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 60 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 4 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 3 (eye) | no one yet |  |

### Child nutrition grant: most children of one mother

बाल पोषण अनुदान: एउटै आमाका अधिकतम सन्तान · `np.social_allowance.param.most_children`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 2 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 10 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 8 (eye) | no one yet | The budget names this limit for the listed districts, the table of the ministry for Dalit families too. |

### Monthly allowance: Senior citizen

मासिक भत्ता: ज्येष्ठ नागरिक · `np.social_allowance.param.amount_senior`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 4000.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 1 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 1 (eye) | no one yet |  |

### Monthly allowance: Dalit senior, or senior of a former Karnali district

मासिक भत्ता: दलित वा साविक कर्णालीका ज्येष्ठ नागरिक · `np.social_allowance.param.amount_senior_dalit_or_karnali`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 2660.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, rows 2 and 3 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 2 (eye) | no one yet |  |

### Monthly allowance: Single woman

मासिक भत्ता: एकल महिला · `np.social_allowance.param.amount_single_woman`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 2660.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 4 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 3 (eye) | no one yet |  |

### Monthly allowance: Widow

मासिक भत्ता: विधवा · `np.social_allowance.param.amount_widow`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 2660.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 5 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 4 (eye) | no one yet |  |

### Monthly allowance: Full disability (red card)

मासिक भत्ता: पूर्ण अपाङ्गता (रातो कार्ड) · `np.social_allowance.param.amount_full_disability`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 3990.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 6 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 5 (eye) | no one yet |  |

### Monthly allowance: Severe disability (blue card)

मासिक भत्ता: अति अशक्त अपाङ्गता (नीलो कार्ड) · `np.social_allowance.param.amount_severe_disability`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 2128.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 7 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 6 (eye) | no one yet |  |

### Monthly allowance: Endangered indigenous group

मासिक भत्ता: लोपोन्मुख आदिवासी/जनजाति · `np.social_allowance.param.amount_endangered_group`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 3990.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 8 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 7 (eye) | no one yet |  |

### Monthly allowance: Child under five in a listed district

मासिक भत्ता: तोकिएको जिल्लाका पाँच वर्षमुनिका बालबालिका · `np.social_allowance.param.amount_child`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 532.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 10 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) row 8 (eye) | no one yet |  |

### Monthly allowance: Child under five in a Dalit family

मासिक भत्ता: दलित परिवारका पाँच वर्षमुनिका बालबालिका · `np.social_allowance.param.amount_dalit_child`

| From | Until, not included | Value | Status | Set by | Source | Checked by | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-07-17 | 2027-07-17 | 1000.00 | official | guidance | [citizens-budget-2083](#citizens-budget-2083) p.33, row 9 (eye)<br>[mowcsc-allowance](#mowcsc-allowance) last row (eye) | no one yet | Raised for this year; it was Rs 532. The table of the ministry shows both amounts for Dalit families, the budget only this one. |

## Sources

| Id | Title | Publisher | Read on | Covers the law until |
| --- | --- | --- | --- | --- |
| <a id="ita-2082"></a>ita-2082 | [Income Tax Act 2058, consolidated to Finance Act 2082 (आयकर ऐन, २०५८)](https://ird.gov.np/content/13405/income-tax-act--2058--as-amended-by/) | Inland Revenue Department | 2026-12-22 | 2026-07-17 |
| <a id="fa-2083"></a>fa-2083 | [Finance Act 2083, Act No. 10 of 2083 (आर्थिक ऐन, २०८३)](https://lawcommission.gov.np/content/13588/economic-ann--2083/) | Nepal Law Commission | 2026-12-22 | 2027-07-17 |
| <a id="ird-rates-2083"></a>ird-rates-2083 | [Tax rates for natural persons, 2083/84 (आ.व. २०८३/०८४ को करको दर)](https://ird.gov.np/content/13609/tax-rate-for-natural-persons-for-the/) | Inland Revenue Department | 2026-12-22 | 2027-07-17 |
| <a id="ird-faq"></a>ird-faq | [Frequently asked questions on income tax, answers for 2080/81](https://ird.gov.np/faq/?gid=97) | Inland Revenue Department | 2026-12-22 | 2024-07-16 |
| <a id="itr-2080"></a>itr-2080 | [Income Tax Rules 2059, consolidated to the 14th amendment (आयकर नियमावली, २०५९)](https://giwmscdnone.gov.np/media/app/public/275/posts/1719992280_87.pdf) | Nepal Law Commission | 2026-12-22 | 2024-05-28 |
| <a id="itr-2082"></a>itr-2082 | [Income Tax Rules 2059, consolidated to the 16th amendment (आयकर नियमावली, २०५९, सोह्रौं संशोधन सहित)](https://ird.gov.np/content/13410/income-tax-rules--2059--with-sixteenth-amendment-/) | Inland Revenue Department | 2026-12-22 | 2026-07-17 |
| <a id="itr-17th"></a>itr-17th | [Income Tax (Seventeenth Amendment) Rules 2083 (आयकर (सत्रौं संशोधन) नियमावली, २०८३), gazette of 15 Jestha 2083](https://dop.gov.np/content/12792/2083-ari-15-nga/) | Department of Printing | 2026-12-22 | 2027-07-17 |
| <a id="baker-tilly-2082"></a>baker-tilly-2082 | [Tax Fact 2025/26](https://bakertilly.com.np/storage/download/1750310698_Tax_Fact_2025-2026.pdf) | Baker Tilly Nepal (accounting firm) | 2026-12-22 | 2026-07-17 |
| <a id="ssf-pioneer"></a>ssf-pioneer | [Social security system in Nepal](https://pioneerlaw.com/resource/social-security-system-in-nepal/) | Pioneer Law Associates (law firm) | 2026-12-22 | 2023-07-17 |
| <a id="ord-16-2083"></a>ord-16-2083 | [Contribution-based Social Security (First Amendment) Ordinance 2083, No. 16, gazetted 2083-08-22](https://lawcommission.gov.np/content/13640/contributory-social-security--first-amendment--ordinance--2083/) | Nepal Law Commission | 2026-12-22 | 2027-07-17 |
| <a id="ord-21-2083"></a>ord-21-2083 | [Ordinance to Amend Certain Nepal Acts on Finance 2083, No. 21, gazetted 2083-08-23](https://lawcommission.gov.np/content/13645/ordinance-to-amend-certain2083/) | Nepal Law Commission | 2026-12-22 | 2027-07-17 |
| <a id="ird-withholding-2083"></a>ird-withholding-2083 | [Tax withheld from payments, 2083/84 (आ.व. २०८३/०८४ लागि भुक्तानीमा कर कट्टी दर)](https://ird.gov.np/content/13607/s-o-2083-084-tax-cut-rate-for-payment/) | Inland Revenue Department | 2026-12-22 | 2027-07-17 |
| <a id="ird-booklet-2083"></a>ird-booklet-2083 | [Information booklet on the Finance Act 2083 (आर्थिक ऐन, २०८३ सम्बन्धी जानकारी पुस्तिका)](https://ird.gov.np/content/13632/economic-act--2083---information-booklet-on/) | Inland Revenue Department | 2026-12-22 | 2027-07-17 |
| <a id="labour-act"></a>labour-act | [Labour Act 2074, with amendments to 14 Shrawan 2082 (श्रम ऐन, २०७४)](https://lawcommission.gov.np/content/13309/) | Nepal Law Commission | 2026-12-23 | 2027-07-17 |
| <a id="ord-15-2083"></a>ord-15-2083 | [Ordinance 15 of 2083 on labour and foreign employment (लगानी सहजीकरण तथा पूर्वाधार विकासका लागि श्रम तथा वैदेशिक रोजगार सम्बन्धी केही नेपाल ऐनलाई संशोधन गर्ने अध्यादेश, २०८३)](https://lawcommission.gov.np/content/13641/ordinance--2083-to-amend-some-nepal-acts/) | Nepal Law Commission | 2026-12-23 | 2027-07-17 |
| <a id="wage-notice-2082"></a>wage-notice-2082 | [Notice on the minimum wage, Nepal Gazette part 5, volume 75, number 20, 5 Shrawan 2082](https://leosurkhet.gov.np/content/4/minimum-wage-for-workers-except-for-the/) | Ministry of Labour, as posted by the Labour and Employment Office, Surkhet | 2026-12-23 | 2027-07-17 |
| <a id="wage-poster-2083"></a>wage-poster-2083 | [Main duties of employers under the Labour Act (प्रतिष्ठानले पालना गर्नुपर्ने मुख्य कानूनी प्रावधानहरु), 18 Mangsir 2083](https://leosurkhet.gov.np/content/30/main-legal-provisions-that-the-institution-must/) | Labour and Employment Office, Surkhet | 2026-12-23 | 2027-07-17 |
| <a id="ssf-procedure"></a>ssf-procedure | [Procedure for social security schemes 2075, with the 5th amendment (सामाजिक सुरक्षा योजना संचालन कार्यविधि, २०७५)](https://ssf.gov.np/list/act_regulation/social-security-operation-procedure-2075-with-5th-ammendment) | Social Security Fund | 2026-12-23 | 2027-07-17 |
| <a id="labour-rules"></a>labour-rules | [Labour Rules 2075 (श्रम नियमावली, २०७५)](https://giwmscdnone.gov.np/media/pdf_upload/10.%20%E0%A4%B6%E0%A5%8D%E0%A4%B0%E0%A4%AE%20%20%E0%A4%A8%E0%A4%BF%E0%A4%AF%E0%A4%AE%E0%A4%BE%E0%A4%B5%E0%A4%B2%E0%A5%80,%20%E0%A5%A8%E0%A5%A6%E0%A5%AD%E0%A5%AB_cskv4iv.pdf) | Nepal Law Commission | 2026-12-23 | 2026-12-23 |
| <a id="mowcsc-allowance"></a>mowcsc-allowance | [Social security allowance rates, schedule 9 of the distribution procedure of 2082 (सामाजिक सुरक्षा भत्ता वितरण कार्यविधि-२०८२ को अनुसूची-९)](https://mowcsc.gov.np/pages/social-security-allowance-rate-34/) | Ministry of Women, Children, Gender and Sexual Minorities, and Social Security | 2026-12-23 | 2027-07-17 |
| <a id="pension-fund-act"></a>pension-fund-act | [Pension Fund Act 2075 (निवृत्तभरण कोष ऐन, २०७५)](https://giwmscdnone.gov.np/media/app/public/275/posts/1719466943_30.pdf) | Government of Nepal | 2026-12-23 | 2019-03-18 |
| <a id="citizens-budget-2083"></a>citizens-budget-2083 | [Citizens' budget for 2083/84 (नागरिक बजेट, आर्थिक वर्ष २०८३/८४), Asoj 2083](https://giwmscdnone.gov.np/media/pdf_upload/Citizens%20Budget-2083-84-Updated%20Final%20for%20web%20page-10-10-26_d1zpxvi.pdf) | Ministry of Finance | 2026-12-23 | 2027-07-17 |
| <a id="ird-circulars-2080"></a>ird-circulars-2080 | [Circulars of 2080/81 (परिपत्र २०८०/०८१), number 148 of 18 Jestha 2081](https://ird.gov.np/content/13735/circular-2080-081/) | Inland Revenue Department | 2026-12-23 | 2025-07-17 |
