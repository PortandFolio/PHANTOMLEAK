import fs from "node:fs";
import worker from "../worker/index.js";
const env = { ENVIRONMENT: "development", DAILY_SOFT_LIMIT: "85000" };
const res = await worker.fetch(new Request("https://quenhold.test/live?lang=fr"), env, { waitUntil() {} });
fs.writeFileSync("/tmp/obs_empty.html", await res.text());
