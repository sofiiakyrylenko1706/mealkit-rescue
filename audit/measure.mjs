// Runs Lighthouse (mobile, default throttling) several times and prints the median.
//   CHROME_PATH=... node audit/measure.mjs http://localhost:3000/ audit/after 5
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [url = "http://localhost:3000/", dir = "audit/after", runs = "5"] = process.argv.slice(2);
mkdirSync(`${dir}/runs`, { recursive: true });

const rows = [];
for (let i = 1; i <= Number(runs); i++) {
  const out = `${dir}/runs/run-${i}.json`;
  execFileSync(
    "npx",
    ["--yes", "lighthouse@latest", url, "--only-categories=performance", "--output=json", `--output-path=${out}`, "--chrome-flags=--headless=new", "--quiet"],
    { stdio: "ignore", shell: process.platform === "win32" }
  );
  const r = JSON.parse(readFileSync(out, "utf8"));
  const a = r.audits;
  rows.push({
    score: Math.round(r.categories.performance.score * 100),
    lcp: a["largest-contentful-paint"].numericValue,
    fcp: a["first-contentful-paint"].numericValue,
    tbt: a["total-blocking-time"].numericValue,
    cls: a["cumulative-layout-shift"].numericValue,
    bytes: a["total-byte-weight"].numericValue,
  });
  console.log(`run ${i}:`, rows.at(-1));
}

const median = (k) => {
  const v = rows.map((r) => r[k]).sort((x, y) => x - y);
  return v[Math.floor(v.length / 2)];
};
const summary = {
  url,
  runs: rows.length,
  performance: median("score"),
  lcp_s: +(median("lcp") / 1000).toFixed(2),
  fcp_s: +(median("fcp") / 1000).toFixed(2),
  tbt_ms: Math.round(median("tbt")),
  cls: +median("cls").toFixed(3),
  page_kb: Math.round(median("bytes") / 1024),
};
writeFileSync(`${dir}/summary.json`, JSON.stringify(summary, null, 2) + "\n");
console.log("median:", summary);
