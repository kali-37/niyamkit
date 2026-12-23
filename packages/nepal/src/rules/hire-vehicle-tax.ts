// SPDX-License-Identifier: Apache-2.0
import { formula, input, ratio, variable } from "@niyamkit/engine";
import data from "../data/hire-vehicle-tax.json" with { type: "json" };
import { since } from "../fiscal-year.js";
import { paramsFrom } from "../load.js";
import { choice, say } from "../say.js";
import { pickBy } from "./table.js";

/** Yearly income tax of a person who owns vehicles for hire, paid when they are registered or renewed. */
const PREFIX = "np.hire_vehicle_tax";
const param = paramsFrom(data, PREFIX);

const VEHICLES = [
  choice(
    "car_1300",
    "Car, jeep, van or microbus, up to 1,300 cc",
    "कार, जिप, भ्यान वा माइक्रोबस, १३०० सीसीसम्म",
  ),
  choice(
    "car_2000",
    "Car, jeep, van or microbus, up to 2,000 cc",
    "कार, जिप, भ्यान वा माइक्रोबस, २००० सीसीसम्म",
  ),
  choice(
    "car_2900",
    "Car, jeep, van or microbus, up to 2,900 cc",
    "कार, जिप, भ्यान वा माइक्रोबस, २९०० सीसीसम्म",
  ),
  choice(
    "car_4000",
    "Car, jeep, van or microbus, up to 4,000 cc",
    "कार, जिप, भ्यान वा माइक्रोबस, ४००० सीसीसम्म",
  ),
  choice(
    "car_above_4000",
    "Car, jeep, van or microbus, above 4,000 cc",
    "कार, जिप, भ्यान वा माइक्रोबस, ४००० सीसीभन्दा माथि",
  ),
  choice("small_truck", "Mini truck, minibus or water tanker", "मिनीट्रक, मिनीबस वा पानी ट्याङ्कर"),
  choice("mini_tipper", "Mini tipper", "मिनी टिपर"),
  choice("truck_or_bus", "Truck or bus", "ट्रक वा बस"),
  choice(
    "heavy_machine",
    "Dozer, excavator, loader, roller or crane",
    "डोजर, एक्साभेटर, लोडर, रोलर वा क्रेन",
  ),
  choice("oil_tanker", "Oil tanker, gas bullet or tipper", "तेल ट्याङ्कर, ग्यास बुलेट वा टिपर"),
  choice("tractor", "Tractor", "ट्र्याक्टर"),
  choice("power_tiller", "Power tiller", "पावर टिलर"),
  choice("three_wheeler", "Auto rickshaw, three-wheeler or tempo", "अटो रिक्सा, थ्री ह्विलर वा टेम्पो"),
  choice("electric_50", "Electric vehicle, up to 50 kW", "विद्युतीय सवारी, ५० किलोवाटसम्म"),
  choice("electric_125", "Electric vehicle, up to 125 kW", "विद्युतीय सवारी, १२५ किलोवाटसम्म"),
  choice("electric_200", "Electric vehicle, up to 200 kW", "विद्युतीय सवारी, २०० किलोवाटसम्म"),
  choice(
    "electric_above_200",
    "Electric vehicle, above 200 kW",
    "विद्युतीय सवारी, २०० किलोवाटभन्दा माथि",
  ),
  choice("e_rickshaw", "Electric rickshaw", "विद्युतीय ई-रिक्सा"),
  choice("two_wheeler", "Two-wheeler", "दुई पाङ्ग्रे सवारी"),
] as const;

export const inputs = {
  vehicle: input(`${PREFIX}.input.vehicle`, "code", say("Kind of vehicle", "सवारी साधनको प्रकार"), {
    choices: VEHICLES,
  }),
  count: input(`${PREFIX}.input.count`, "int", say("How many of them?", "कतिवटा?"), {
    ifOmitted: { value: 1n, note: say("Taken as one vehicle", "एउटा सवारी साधन मानियो") },
  }),
};

const tax = variable(`${PREFIX}.tax`, "money", say("Tax for the year", "वर्षभरिको कर"), [
  formula("money", {
    period: since("2080/81"),
    law: "Income Tax Act, Schedule 1, section 1(13)",
    deps: { ...inputs, ...pickBy(VEHICLES, (code) => param(`amount_${code}`, "money")) },
    run: (get, op) =>
      op.times(
        say("Amount for each vehicle, times their number", "प्रति सवारी कर र सङ्ख्याको गुणन"),
        get[get.vehicle() as (typeof VEHICLES)[number]["code"]](),
        ratio(get.count()),
      ),
  }),
]);

export const outputs = [tax] as const;
