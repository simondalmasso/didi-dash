import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configPath = path.join(root, "wrangler.jsonc");

function runWrangler(args) {
  const cli = path.join(root, "node_modules", "wrangler", "bin", "wrangler.js");
  execFileSync(process.execPath, [cli, ...args], {
    cwd: root,
    env: process.env,
    stdio: "inherit"
  });
}

async function main() {
  const dryRun = process.argv.slice(2).includes("--dry-run");
  const args = ["deploy", "--config", configPath];
  if (dryRun) args.push("--dry-run");

  console.log(dryRun
    ? "Running the Worker dry run; production will not be changed."
    : "Deploying Didi Dash with Cloudflare Access protecting the ingestion route...");
  runWrangler(args);
  console.log(dryRun ? "Wrangler dry run completed." : "Worker deployment command completed.");
}

main().catch((error) => {
  console.error("Deployment failed:", error?.message ?? "UnknownError");
  process.exitCode = 1;
});
