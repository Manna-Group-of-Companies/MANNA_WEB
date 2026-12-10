#!/usr/bin/env node
/**
 * Runs the Express API (server/, port 4000) together with the website.
 *
 *   node scripts/dev-all.mjs            # API + main site (client/, Vite dev, http://localhost:3000)
 *   node scripts/dev-all.mjs --prod     # API + main site as an optimised build (smoothest)
 *   node scripts/dev-all.mjs --demo     # API + the standalone 3D demo (web/, http://localhost:3000)
 *
 * Ctrl+C stops everything. Vite opens the browser itself.
 */
import { spawn, execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";
const PROD = process.argv.includes("--prod");
const DEMO = process.argv.includes("--demo");

const site = DEMO
  ? {
      name: "3d-demo",
      dir: "web",
      color: "\x1b[33m",
      cmd: PROD ? ["run", "build", "&&", "npm", "run", "start"] : ["run", "dev"],
      env: { LEADS_API_URL: process.env.LEADS_API_URL ?? "http://localhost:4000" },
    }
  : {
      name: "site",
      dir: "client",
      color: "\x1b[35m",
      // Production: build, then serve the build on the same port with the same /api proxy.
      cmd: PROD ? ["run", "build", "&&", "npx", "vite", "preview"] : ["run", "dev"],
      env: {},
    };

const apps = [{ name: "api", dir: "server", color: "\x1b[36m", cmd: ["run", "dev"], env: {} }, site];

for (const app of apps) {
  if (!existsSync(join(root, app.dir, "node_modules"))) {
    console.error(`\n${app.dir}/node_modules is missing. Run:  npm install --prefix ${app.dir}\n`);
    process.exit(1);
  }
}

const children = apps.map((app) => {
  const child = spawn("npm", app.cmd, {
    cwd: join(root, app.dir),
    shell: true,
    env: { ...process.env, ...app.env, FORCE_COLOR: "1" },
  });
  const tag = `${app.color}[${app.name}]\x1b[0m `;
  const pipe = (stream, out) => {
    let buf = "";
    stream.on("data", (d) => {
      buf += d.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? "";
      for (const l of lines) out.write(tag + l + "\n");
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => {
    console.log(`${tag}stopped (exit ${code ?? "signal"})`);
    stopAll(code ?? 0);
  });
  return child;
});

let stopping = false;
function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const c of children) {
    if (c.exitCode !== null) continue;
    try {
      // npm runs through a shell, so kill the whole process tree.
      if (isWin) execSync(`taskkill /pid ${c.pid} /T /F`, { stdio: "ignore" });
      else c.kill("SIGTERM");
    } catch {}
  }
  setTimeout(() => process.exit(code), 300);
}
process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
