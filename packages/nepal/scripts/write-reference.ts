// SPDX-License-Identifier: Apache-2.0
import { writeFileSync } from "node:fs";
import { writeReference } from "./reference.ts";

writeFileSync(new URL("../../../docs/parameters.md", import.meta.url), writeReference());
