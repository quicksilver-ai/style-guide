import { execFileSync } from "node:child_process";
import { rmSync, mkdirSync } from "node:fs";
mkdirSync("public", { recursive: true });
const target = "site/public/quicksilver-assets.zip";
rmSync("../" + target, { force: true });
execFileSync(
  "zip",
  ["-q", "-r", target, "marks", "concepts", "motion", "-x", "*/.*"],
  { cwd: ".." },
);
