#!/usr/bin/env node
/**
 * Deploy the built site to the GitHub Pages user-site repo.
 *
 *   node scripts/deploy-pages.mjs
 *
 * Builds dist/, syncs it into neonznikhil/neonznikhil.github.io (public user
 * site), commits and pushes. Enables Pages on the first run.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, cpSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const WORK = join(ROOT, ".deploy", "pages");
const OWNER = "neonznikhil";
const REPO = `${OWNER}.github.io`;
const SITE = `https://${OWNER}.github.io`;

const run = (cmd, args, cwd = ROOT) =>
  execFileSync(cmd, args, { cwd, stdio: ["ignore", "inherit", "inherit"], shell: cmd === "npm" });
const quiet = (cmd, args, cwd = ROOT) =>
  execFileSync(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"] }).toString().trim();

// 1. build
console.log("building…");
run("npm", ["run", "build"]);
if (!existsSync(join(DIST, "index.html"))) throw new Error("build produced no dist/index.html");

// 2. prepare working checkout
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });

const url = `https://github.com/${OWNER}/${REPO}.git`;
try {
  run("git", ["clone", "--depth", "1", url, "."], WORK);
} catch (e) {
  // empty repo: clone prints a warning but still creates .git; if it truly failed, init.
  if (!existsSync(join(WORK, ".git"))) {
    run("git", ["init", "-b", "main"], WORK);
    run("git", ["remote", "add", "origin", url], WORK);
  }
}
for (const entry of readdirSync(WORK)) {
  if (entry !== ".git") rmSync(join(WORK, entry), { recursive: true, force: true });
}

// 3. copy build
cpSync(DIST, WORK, { recursive: true });

// 4. commit + push
run("git", ["add", "-A"], WORK);
const changed = quiet("git", ["status", "--porcelain"], WORK);
if (changed) {
  const stamp = new Date().toISOString().replace("T", " ").slice(0, 16);
  run("git", ["-c", "user.name=neonznikhil", "-c", "user.email=nikhiladwaan@gmail.com", "commit", "-m", `Deploy ${stamp}`], WORK);
  run("git", ["push", "-u", "origin", "main"], WORK);
  console.log("pushed");
} else {
  console.log("nothing changed");
}

// 5. enable Pages (first run)
try {
  run("gh", ["api", "-X", "POST", `repos/${OWNER}/${REPO}/pages`, "-f", "source[branch]=main", "-f", "source[path]=/"]);
  console.log("Pages enabled");
} catch (e) {
  console.log("(Pages already enabled or needs one manual toggle in Settings)");
}
console.log(`\ndeployed -> ${SITE}`);
