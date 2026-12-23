// SPDX-License-Identifier: Apache-2.0
import type { WatchedPage } from "./model.js";

const TAX = [
  "income-tax",
  "small-business-tax",
  "foreign-service-tax",
  "withholding-tax",
  "hire-vehicle-tax",
] as const;

/**
 * Each address was opened and read on 2026-12-22 or 23, and each site's robots.txt then allowed it with
 * a delay of 10 seconds between requests. Only the first page of a list is read.
 */
export const PAGES: readonly WatchedPage[] = [
  {
    id: "ird-rates",
    name: "Inland Revenue Department: tax rates",
    url: "https://ird.gov.np/category/taxrateincentives/",
    kind: "list",
    affects: TAX,
  },
  {
    id: "ird-income-tax-act",
    name: "Inland Revenue Department: Income Tax Act",
    url: "https://ird.gov.np/category/incometaxact/",
    kind: "list",
    affects: TAX,
  },
  {
    id: "ird-circulars",
    name: "Inland Revenue Department: circulars",
    url: "https://ird.gov.np/category/circulars/",
    kind: "list",
    affects: TAX,
  },
  {
    id: "law-ordinances",
    name: "Law Commission: ordinances",
    url: "https://lawcommission.gov.np/category/1809/",
    kind: "list",
    affects: [...TAX, "ssf-contribution", "labour-pay"],
  },
  {
    id: "gazette-extra",
    name: "Department of Printing: gazette supplements of 2083",
    url: "https://dop.gov.np/category/Ari-2083/",
    kind: "list",
    affects: [...TAX, "ssf-contribution", "social-allowance", "labour-pay"],
  },
  {
    id: "mof-finance-bills",
    name: "Ministry of Finance: finance acts, ordinances and bills",
    url: "https://mof.gov.np/category/economic-act---bill/",
    kind: "list",
    affects: TAX,
  },
  {
    id: "mowcsc-notices",
    name: "Ministry for Social Security: allowance notices",
    url: "https://mowcsc.gov.np/category/social-security-information-and-news/",
    kind: "list",
    affects: ["social-allowance"],
  },
  {
    id: "mowcsc-allowance",
    name: "Ministry for Social Security: allowance rates",
    url: "https://mowcsc.gov.np/pages/social-security-allowance-rate-34/",
    kind: "table",
    affects: ["social-allowance"],
  },
];
