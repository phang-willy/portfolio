import fs from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import process from "node:process";

const mode = process.argv[2];
if (!mode) {
  console.error(
    "Usage: node scripts/next-with-server-port.mjs <dev|start> [args...]",
  );
  process.exit(1);
}

const loadEnvFile = (envPath) => {
  try {
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      if (key === "NODE_ENV") continue;
      let value = trimmed.slice(idx + 1).trim();
      // Remove surrounding quotes: KEY="value" or KEY='value'
      value = value.replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
      if (process.env[key] == null) process.env[key] = value;
    }
  } catch {
    // Ignore missing/unreadable env files.
  }
};

// Load runtime env in priority order:
// 1) front/.env then ../.env (project local values)
// 2) front/.env.exemple then ../.env.exemple (fallback defaults)
[
  path.join(process.cwd(), ".env"),
  path.join(process.cwd(), "..", ".env"),
  path.join(process.cwd(), ".env.exemple"),
  path.join(process.cwd(), "..", ".env.exemple"),
].forEach(loadEnvFile);

const port = process.env.SERVER_PORT ?? process.env.PORT ?? "3000";

const passthroughArgs = process.argv.slice(3);
const pollingRequested =
  process.env.WATCHPACK_POLLING != null &&
  process.env.WATCHPACK_POLLING !== "" &&
  process.env.WATCHPACK_POLLING !== "false";
const useWebpackPolling = mode === "dev" && pollingRequested;
const nextArgs = useWebpackPolling
  ? [
      ...passthroughArgs.filter(
        (arg) => arg !== "--turbo" && arg !== "--turbopack",
      ),
      "--webpack",
    ]
  : passthroughArgs;

if (useWebpackPolling) {
  console.log(
    "WATCHPACK_POLLING is set; starting Next with webpack so Docker file changes are detected.",
  );
}

const nextBin = path.join(
  process.cwd(),
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

const child = spawn(
  process.execPath,
  [nextBin, mode, "-H", "0.0.0.0", "-p", port, ...nextArgs],
  {
    stdio: "inherit",
    env: process.env,
  },
);

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
