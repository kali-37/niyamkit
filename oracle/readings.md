# Reading notes

What was read in the official documents on 22 and 23 December 2026, and how. `oracle.py` was written from these notes and cites them as R1 to R10. R11 to R13 are not about income tax. "By eye" means that an AI looked at the picture of the page. The
notes also cover rules that Niyamkit does not have yet.

## R1. IRD rate sheet, natural persons, FY 2083/84 (posted 22 Shrawan 2083)

Page https://ird.gov.np/content/13609/tax-rate-for-natural-persons-for-the/ ; PDF linked in its viewer (giwmscdnone.gov.np ...\_bgqv4sp.pdf), 6 pages.

- p1 slabs, single = couple: 1% to 10 lakh; 10% to 15 lakh; 20% to 25 lakh; 27% to 40 lakh; 29% (27+2 percentage points) above. Worked total: taxable 60 lakh -> 12,45,000.
- p1 note: 1% (row 1) is not charged for a registered sole-proprietor firm, on pension income, or on income of natural persons contributing to a pension fund (nivrittabharan kosh) or the contribution-based Social Security Fund. {Sch.1 s.1(1),(2)}
- p2 "amounts not included in income / deductible": (1) approved retirement fund contribution: lower of 5 lakh or 1/3 of assessable income, deducted from taxable income. (2) remote area, deducted from TAXABLE INCOME: Ka 50,000 Kha 40,000 Ga 30,000 Gha 20,000 Nga 10,000. (3) staff at Nepal's diplomatic missions: 75% of foreign allowance deducted. (4) pension income: 25% of the exemption limit deducted from taxable income. (5) disabled: additional 50% of the exemption limit deducted from taxable income. (6) investment (life) insurance: lower of premium, 40,000. (7) health insurance with resident insurer: lower of premium, 20,000.
- p3 (8) own private building insurance: lower of premium, 10,000. (9) children's education fees paid to a resident person: lower of 25% of fees, 25,000. (10) resident woman with ONLY employment income: 10% rebate on tax payable. (11) approved medical expenses: lower of 15% of actual cost, **750**, as a tax credit.
- p3 Presumptive D-01 {s.4(4)}: business income <= 3 lakh AND turnover <= 30 lakh: metro/sub-metro 7,500; municipality 4,000; elsewhere 2,500.
- p4-5 Turnover D-02 {s.4(4ka)}: only Nepal-source business income, taxable business income <= 10 lakh, turnover 30 lakh..1 crore, not professionals (doctor, engineer, consultant...). Sum of (ka) flat as D-01 + (kha) turnover 30-50 lakh: 0.25% (gas, cigarettes etc. with <=3% commission/margin), 1% other goods, 2% services + (ga) 50 lakh-1 crore: 0.3% / 0.8% / 2%. Instalments: end Poush (turnover to 20 Poush), end Asar.
- p5 Non-resident natural person: 25% of taxable income. Capital gains (non-business land/building): owned >=5 y 7.5%, <5 y 10%. Listed securities: >365 days 7.5%, <=365 days 10%.
- p5-6 Resident person not doing business, s.95ka(6kha)(6ga)(6gha): foreign-currency payment for software/similar electronic services, consultancy, or uploading audio-visual content on social media: 5% of amount received (withheld by the bank).
- p6 vehicle annual tax table (hire vehicles): cars etc <=1300cc 6,500; <=2000 7,000; <=2900 7,500; <=4000 9,500; >4000 11,000; minitruck/minibus/water tanker 9,500; mini tipper 11,000; truck/bus 12,500; dozer etc 17,500; oil tanker/gas bullet/tipper 17,500; tractor 3,500; power tiller 3,000; auto/three-wheeler/tempo 3,500; EV <=50kW 4,000; <=125 5,000; <=200 7,500; >200 9,500; e-rickshaw 3,500; two-wheeler 3,000.
- The medical cap of 750 on this sheet is not what Rule 17 says since 1 Shrawan 2081 (1,500). See R9.

**Warning.** A machine reading of the same PDF said 50 lakh where the page says 40 lakh. Do not trust text extracted from Nepali PDFs.

## R2. Sources located

- Income Tax Act 2058 as amended by Finance Act 2082: https://ird.gov.np/content/13405/income-tax-act--2058--as-amended-by/ (247-page PDF on giwmscdnone, suffix \_7h85rod.pdf; posted 18 Poush 2082). Schedule 1 is near the end.
- IRD listing page structure (GIWMS CMS, shared by ird/dop/lawcommission/mof/donidcr): cards with <h3><a href="/content/{id}/{slug}/">title</a></h3> and a BS date paragraph like "२२ साउन, २०८३"; href has surrounding whitespace; ?page=2 pagination. robots.txt: User-agent \* / Crawl-delay: 10, no Disallow.

## R3. DoNIDCR allowance table (https://donidcr.gov.np/pages/social-security-allowance-rate/, HTML, undated, machine reading)

senior 70+ 4000; Dalit or former-Karnali-district 60+ 2660; single women 60+ (never married/divorced/judicially separated/widowed) 2660; widow any age 2660; full disability (red card, Ka) 3990; severe disability (blue card, Kha) 2128; endangered indigenous groups 3990; children under 5 (Schedule 5 districts, and Dalit families nationwide), max two per mother 532. Monthly.

## R4. Income Tax Act 2058 as amended by Finance Act 2082, Schedule 1, pp.157-162 (read by eye) = law for FY 2082/83

- s.1(1) resident natural person: (ka) EMPLOYMENT taxable income to 5 lakh 1%; proviso: not charged for registered sole-proprietor firm, pension income, natural persons contributing to pension fund or contribution-based SSF. (kha) 5-7 lakh: 5,000 + 10%; (ga) 7-10 lakh: 25,000 + 20%; (gha) 10-20 lakh: 85,000 + 30%; (nga) 20-50 lakh: additional 20% ON the (gha) tax rate (=36%), above 50 lakh additional 30% (=39%).
- s.1(2) couple electing under s.50: 6 lakh 1%; 6-8: 6,000+10%; 8-11: 26,000+20%; 11-20: 86,000+30%; 20-50 36%; >50 39%. Same proviso.
- s.1(3),(4): capital gain on non-business chargeable asset: rest taxed at 10%; land/building owned >=5y 5%, <5y 7.5%; NEPSE-listed interest >365 days 5%, <=365 days 7.5%. General rates apply to the greater of (income minus gain) and 5/6 lakh. Applies if income exceeds 5/6 lakh.
- s.1(4ka): resident not in business, income under s.95ka(6kha)(6ga)(6gha): 5%.
- s.1(5) remote allowance: as prescribed, max 50,000, deducted from taxable income. s.1(6) diplomatic staff: 75% of foreign allowance deducted.
- s.1(7) presumptive 7,500/4,000/2,500. s.1(8) non-resident 25%.
- s.1(9ka) pension: 25% of the (ka) amount deducted from taxable income, but not above the prescribed limit. s.1(10) disability: additional 50% of the (ka) amount deducted from taxable income. s.1(11) resident woman earning ONLY employment income: 10% rebate on tax payable. s.1(12) investment insurance: lower of premium, 40,000. s.1(16) health insurance (resident insurer): lower of premium, 20,000. s.1(16ka) own private building, resident insurer: lower of premium, 5,000.
- s.1(13) vehicles 2082/83: <=1300cc 5,500; 1301-2000 6,000; 2001-2900 6,500; 2901-4000 8,000; >4000 9,000; minitruck/minibus/tanker 8,000; mini tipper 9,000; truck/bus 10,500; dozer etc 15,500; oil tanker/tipper 15,500; tractor 2,500; power tiller 2,000; auto/three-wheeler/tempo 2,500; EV <=50kW 3,000; <=125 4,000; <=200 6,000; >200 7,500.

## R5. Same Act PDF, p.163 and amendment-history endnotes pp.228-244

- s.1(17) turnover tax s.4(4ka): up to 30 lakh the s.4(4) flat tax; above: (ka) gas/cigarettes etc <=3% margin 0.25% on 30-50 lakh, 0.3% on 50 lakh-1 crore; (kha) others 1% / 0.8%; (ga) services 2%.
- Endnotes show the LAST amending Act of each item, so values hold from that Act until the 2082 text: 36%/39% top bands (notes 426, 430): Finance Act 2080. Provisos (425, 429): FA 2080. Capital-gain subsections (432, 433): FA 2079. 5% on foreign e-services (435): FA 2080 (was 1%, inserted by FA 2079). Remote (436): FA 2075. Presumptive amounts (438): FA 2076. Pension (440), building insurance 5,000 (449), turnover tax (450): FA 2078. Women's rebate (442): FA 2065. Life insurance (444): 25,000 -> 40,000 by FA **2079**. Vehicle table (445): FA 2080. Health insurance (448): FA 2072.
- Conclusion: for FY 2080/81, 2081/82 and 2082/83 every Schedule 1 natural-person value above is identical, on official evidence.
- Not directly seen: note 424's header (which Act last set the single slabs; list ends with FA 2076 as an EARLIER version, and the CGT thresholds of 5/6 lakh came with FA 2079, so FA 2079 is the likely one).
- FY 2079/80: before FA 2080 the top band was "above 20 lakh: +20%" (36%), with no 39% band.

## R6. Rules and IRD FAQ (machine reading: check by eye before you rely on it)

- Income Tax Rules 2059 consolidated to the 14th amendment (2080/3/1), https://giwmscdnone.gov.np/media/app/public/275/posts/1719992280_87.pdf : Rule 17(3) medical credit cap 750. Rule 21 retirement: lower of 3 lakh or 1/3; for contribution-based SSF lower of 5 lakh or 1/3. Rule 38 remote zones 50/40/30/20/10 thousand. Rule 39 pension deduction not above the pension income. Rule 14 paisa ignored for s.27/28 amounts.
- IRD FAQ https://ird.gov.np/faq/?gid=97 (FY 2080/81): same slabs; medical 750 or 15%; retirement 3 lakh / 1/3, SSF 5 lakh / 1/3; "excess credit carried forward"; women 10%; donation lower of 1 lakh or 5% of adjusted taxable income; two-employer people must file.
- Rules 17, 21, 38 and 39 were later read by eye in a newer text. See R9.
- Ordinance 21 of 2083 (in force 23 Mangsir 2083) touches ITA 10, 11, 12gha, 47kha, 88(1), 92(1), 95ka(5kha): no salary-slab change reported (secondary, urpca.com.np).

## R7. Ordinances, read by eye on the Law Commission's own PDFs

- Ordinance 16 of 2083 (gazetted 2083-08-22, in force at once), 4 pages, content/13640: s.4 adds s.7(1ka) to the Contribution-based Social Security Act 2074: contributable income is not less than 60% of the contributor's remuneration (paarishramik). CONFIRMED officially.
- Ordinance 21 of 2083 (gazetted 2083-08-23), 17 pages, content/13645, s.3 on the Income Tax Act: s.10(tha), s.11(3nga)(ka) (concession shares 25%/40%), s.12gha (CSR 1%), new s.47kha (mergers), s.88(1) proviso (6) (5% on fund returns), s.92(1)(nya), new s.95ka(5kha) (land pooling). It does NOT touch the salary slabs or s.95ka(6kha)(6ga)(6gha). So the 5% foreign-service tax stands.
- Ordinance 15 of 2083 (content/13641) changes the Labour Act and foreign employment; not a tax rule.
- Listing tables on lawcommission/dop/mof/donidcr: columns no., title, date ("मंसिर २६, २०८३, शुक्रबार १४:५९"), PDF link, content link. robots.txt of all four hosts and of IRD: "User-agent: \* / Crawl-delay: 10".

## R8. Tax office's sheet of withholding rates, 2083/84, read by eye (6 pages)

https://ird.gov.np/content/13607/s-o-2083-084-tax-cut-rate-for-payment/ , posted 22 Shrawan 2083.

- p.1: interest 15%; royalty, service fee, commission, sales bonus 15%; meeting allowance, occasional teaching, exam work 15%; retirement payment 5% on what is left after the larger of 5 lakh or 50%; aircraft lease 10%; service fee to a provider registered for VAT 1.5%; rent 10%; vehicle hire by an owner registered for VAT 1.5%; mutual fund 5% for a person and 15% for others.
- p.2: transport 2.5%, or 1.5% for a provider registered for VAT; foreign school fees 5%; literary royalty to a resident 1.5%; insurance agent 20%; dividend 5%; investment insurance gain 5%; gain from an unapproved fund 5%; interest from banks, cooperatives and bonds to a person not connected with a business 6%; windfall 25%.
- p.3: contracts above 50,000 1.5%; house rent received by a person: none; article in a newspaper: none; private payments by a person: none; prizes up to 5 lakh none and 25% on the rest; commodity futures 10%.
- p.4: listed shares of a resident person 7.5% (more than 365 days) or 10%; unlisted shares 10%; land or private house 7.5% (5 years or more) or 10%, compulsory acquisition 2.5%; language test fee 15%.
- p.5: foreign-currency payment for software, consultancy and social media 5%; online shop operator to its sellers 1%; ride-sharing operator 1%.
- pp.5-6, final payments (s.92): dividends; rent of land or a house to a person not in business; investment insurance gain; unapproved fund gain; bank interest to a person; payments to non-residents; retirement payments other than a regular pension; meeting allowance up to 20,000 for each meeting, teaching and exam work; windfalls; mutual fund returns to a person; gains under s.95ka(2) and (5) of a person who does not want to file; foreign-currency payments under s.95ka(6kha), (6ga), (6gha) and service payments under (6nga); insurance agents; hire of vehicles by a person who pays the yearly vehicle tax.

The hire-vehicle table of the rate sheet (R1, p.6) was read a second time and agrees with R1.

## R9. Income Tax Rules 2059 after the 16th amendment, and the 17th, read by eye

Consolidated text of the tax office, posted 18 Poush 2082, 21 pages:
https://ird.gov.np/content/13410/income-tax-rules--2059--with-sixteenth-amendment-/

- p.264, endnotes 7 and 8: the 15th amendment began on 1 Shrawan 2081 and the 16th on 1 Shrawan 2082. Both were gazetted on 15 Jestha of their year, so no amount changed inside a fiscal year.
- p.252, Rule 13: a car for private use from the employer counts as 0.5% of the salary that the person draws; a house as 2%. For others 1% of the car's market value a year, and 25% of the rent.
- p.253, Rule 14: fractions of a rupee are dropped when section 27 or 28 turns a payment into rupees.
- p.254, Rule 17(3): medical credit cap **1,500**. Endnote 18: raised from 750 by the 15th amendment. Rule 17(1) and (2): bills of a recognised hospital or doctor count; cosmetic surgery and costs that an insurer paid do not.
- p.255, Rule 21: retirement deduction, lower of **5 lakh** or 1/3 of assessable income, for every approved fund. Endnotes 21 and 22: 3 lakh before the 15th amendment, with 5 lakh for the Social Security Fund.
- p.259, Rule 31: an employer may take the medical credit into account, and withholds in equal monthly parts.
- p.261, Rule 38: remote areas 50, 40, 30, 20 and 10 thousand. Set by the 3rd amendment. Rule 39: the pension deduction cannot be more than the pension.

17th amendment, gazette of 15 Jestha 2083, 3 pages, https://dop.gov.np/content/12792/2083-ari-15-nga/ :
in force from 1 Shrawan 2083. It replaces Rule 15 and changes words in Rule 26. Rules 17, 21, 38 and 39 stay.

## R11. Labour Act 2074, and Ordinance 15 of 2083, read by eye

https://lawcommission.gov.np/content/13309/ , 92 pages, with the amendments of 2075, 2081 and 14 Shrawan 2082:

- p.1, s.2(ka): basic remuneration includes the yearly increment after a year of service.
- p.14, s.28: at most 8 hours a day and 48 a week. p.15, s.30: at most 4 more hours a day and 24 a week. s.31: those are paid at one and a half times the basic remuneration.
- p.16, s.36: a yearly increment of at least half a day's basic remuneration. s.37: a month's basic remuneration as festival payment each year, in proportion to the time served in the first year.
- p.18-20: 1 day off a week; 13 public holidays, 14 for women; 1 day of home leave for 20 days worked; 12 days of sick leave; 14 weeks of maternity leave, 60 days of them paid; 15 days for a father; 13 days of mourning. Home leave adds up to 90 days and sick leave to 45, and is paid out at the last basic remuneration.
- p.21, s.52: provident fund, 10% from the worker's basic remuneration and the same from the employer. p.22, s.53: gratuity of 8.33% of basic remuneration each month. Both go into the Social Security Fund for its members.
- p.23, s.54: medical insurance of at least 1 lakh, paid half and half. s.55: accident insurance of at least 7 lakh, paid by the employer.

Ordinance 15 of 2083, 4 pages, gazetted 22 Mangsir 2083, in force at once,
https://lawcommission.gov.np/content/13641/ordinance--2083-to-amend-some-nepal-acts/ : adds ss.10ka and 13ka (no loss of rights
in part-time work or on probation) and changes ss.58, 59 and 131. It changes no rate.

Minimum wage, Nepal Gazette part 5, volume 75, number 20, 5 Shrawan 2082, pages 5 and 6, read by eye at
https://leosurkhet.gov.np/content/4/minimum-wage-for-workers-except-for-the/ : from 1 Shrawan 2082, all but tea estates.

| Minimum              | Basic pay | Dearness allowance | Total  |
| -------------------- | --------- | ------------------ | ------ |
| Month                | 12,170    | 7,380              | 19,550 |
| Day                  | 470       | 284                | 754    |
| Hour                 | 63        | 38                 | 101    |
| Hour, part-time work |           |                    | 107    |

It cancels the notice of 32 Shrawan 2080. The same office repeats the amounts of the month on 18 Mangsir 2083,
https://leosurkhet.gov.np/content/30/main-legal-provisions-that-the-institution-must/ . The site of the ministry and
rajpatra.dop.gov.np did not answer.

Labour Rules 2075, https://giwmscdnone.gov.np/media/pdf_upload/10.%20%E0%A4%B6%E0%A5%8D%E0%A4%B0%E0%A4%AE%20%20%E0%A4%A8%E0%A4%BF%E0%A4%AF%E0%A4%AE%E0%A4%BE%E0%A4%B5%E0%A4%B2%E0%A5%80,%20%E0%A5%A8%E0%A5%A6%E0%A5%AD%E0%A5%AB_cskv4iv.pdf (read by machine): no rule says how many days or
hours make a month's pay. Rule 77 sets basic pay at 60% of the average pay for some work, never below the minimum wage.

## R13. Social security allowances, read by eye

https://mowcsc.gov.np/pages/social-security-allowance-rate-34/ , schedule 9 of the distribution procedure of 2082, page of the ministry
that took the allowances over: same table as in the notes above (4,000 / 2,660 / 2,660 / 2,660 / 3,990 / 2,128 / 3,990 / 532; ages 70, 60 and 60),
plus one row: children under five in Dalit families everywhere, at most two of one mother, **1,000**. The row above it, 532, still names Dalit families too, next to the listed districts. The ministry's questions and
answers show the same table.

Citizens' budget for 2083/84, Ministry of Finance, Asoj 2083, https://giwmscdnone.gov.np/media/pdf_upload/Citizens%20Budget-2083-84-Updated%20Final%20for%20web%20page-10-10-26_d1zpxvi.pdf : p.33, the whole table for this year with the same ages and amounts. Dalit children under five everywhere **1,000**, children under five in 25 listed districts, at most two of one mother, **532**. p.32: the 1,000 is a rise. The table of the Department of National ID, https://donidcr.gov.np/pages/social-security-allowance-rate/ ,
still has only 532 and does not know the new row.

## R14. Pension Fund Act 2075, read by machine

https://giwmscdnone.gov.np/media/app/public/275/posts/1719466943_30.pdf : ss.3 and 4 set up the निवृत्तभरण कोष as an autonomous body;
s.9: for permanent staff of the civil, health, parliamentary, army and police services; s.10: the office deducts a share of the
salary and the state adds its own. The Act does not mention the Provident Fund or the Citizen Investment Trust. The proviso of
Schedule 1 on the 1% uses the same name, निवृत्तभरण कोष.

## R15. Circulars of the tax office, 2080/81 to 2082/83

Published together on 2 Poush 2083, https://ird.gov.np/category/circulars/ . Page 32 of 2080/81 was read by eye, the rest searched by
machine:

- 2080/81, p.32, circular 148 of 18 Jestha 2081, table of changes to the Income Tax Rules: rule 17(3) from 750 to **1,500**; rule 21
  from 3 lakh to **5 lakh**, and the separate limit for the Social Security Fund is deleted.
- 2081/82, circular 9: medical costs that an employer pays back are income from employment, s.8(2)(chha).
- 2082/83, p.19, circular 139: back pay after a court case belongs to the years that it is for, s.22(2).
- 2082/83, p.16, circular 131: a firm of one person within the limits of D-01 needs no audit report. It does not say whether
  professionals may use D-01.
- Nothing on the 1% and the Provident Fund, the women's rebate, couples, or cars and houses from an employer.

## R12. Contributions to the Social Security Fund, read by eye

Procedure for social security schemes 2075 with the 5th amendment, 22 pages, listed in December 2026 as the current one at
https://ssf.gov.np/list/act_regulation : p.17, s.25: the employer takes **11%** from the worker's basic remuneration, adds **20%**
of it and pays in **31%**. Of that 1.20% is for treatment and maternity, 0.80% for accidents, 0.67% for dependants and 28.33% for
old age. p.1: s.25 as changed by the 4th amendment, in force from 1 Baisakh 2082. The text before that was not read.

## R10. Gifts and relief funds, and this year's booklet of the tax office, read by eye

Income Tax Act as consolidated after the Finance Act 2082, https://ird.gov.np/content/13405/ :

- p.15, s.2(kana1): "adjusted taxable income" is taxable income worked out without the deductions of ss.12, 12ka, 12kha and 12ga. The retirement deduction of s.63 does come off first.
- p.33, s.12(2): gifts to an approved tax-exempt organisation, lower of **1 lakh** or **5% of adjusted taxable income**. Endnote 143, p.192: both unchanged since before 2080/81.
- p.34, s.12kha: what is given to the Prime Minister's disaster relief fund or to the reconstruction fund of the Government of Nepal is deducted **in full**. Endnote 145: in force since before 2080/81.

Finance Act 2083, s.57, p.191: the 1 lakh of s.12(2) becomes **3 lakh** from 1 Shrawan 2083. The 5% stays. S.12kha is not touched.

Information booklet on the Finance Act 2083, Inland Revenue Department, 22 Bhadra 2083, 49 pages,
https://ird.gov.np/content/13632/economic-act--2083---information-booklet-on/ :

- p.10: repeats the rise from 1 to 3 lakh.
- p.11: the 1% tax on ride sharing and the 5% tax on foreign-currency service income are **final** taxes.
- pp.13-14, worked example for 2082/83: taxable income 15,00,000, given to the reconstruction fund 2,00,000, taxable income after that 13,00,000.
