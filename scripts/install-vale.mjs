#!/usr/bin/env node
// Downloads a pinned Vale release into a folder and checks its SHA-256.
//
// Vale is a Go binary, not an npm package, so package-lock.json cannot pin it.
// This script does: each release archive has its hash below. To move to a new
// version, copy the hashes from that release's vale_<version>_checksums.txt
// and change VALE_VERSION in the makefile.
//
// Usage: node scripts/install-vale.mjs <version> <dir>

import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SHA256 = {
  "3.30.0": {
    "Linux_64-bit.tar.gz": "7405d6da97dc2484650a96fefad003f844ff968def2d7a816e6953f001ab4819",
    "Linux_arm64.tar.gz": "0ca729cfa7bf51f92033c7524a1c8ec9dfe8f6636935de0dc87d8a77ff5b0584",
    "macOS_64-bit.tar.gz": "8e2f00a4b64a211b47ec97303c15cea6ded191d83baf3d548782194fbc4523fa",
    "macOS_arm64.tar.gz": "c8680746aef073cbb35d84b4e56de5c0d62d03e6d8b7eb6335410c145731cfdc",
    "Windows_64-bit.zip": "83d386e01822990132e40cdaa7290f72dd06622b3198b49ebfcfc6ef915dcf6d",
    "Windows_arm64.zip": "17fe9b6aadbabb75146a380591e593886b18a8eb80a68aaf548af27bfa833516",
  },
};

function platformAsset() {
  const os = { linux: "Linux", darwin: "macOS", win32: "Windows" }[process.platform];
  const arch = { x64: "64-bit", arm64: "arm64" }[process.arch];
  if (!os || !arch) throw new Error(`No Vale build for ${process.platform}/${process.arch}.`);
  return `${os}_${arch}.${os === "Windows" ? "zip" : "tar.gz"}`;
}

async function main() {
  const [version, dir] = process.argv.slice(2);
  if (!version || !dir) throw new Error("Usage: install-vale.mjs <version> <dir>");
  const asset = platformAsset();
  const expected = SHA256[version]?.[asset];
  if (!expected) throw new Error(`No pinned SHA-256 for Vale ${version} ${asset}. Add it to ${process.argv[1]}.`);

  const url = `https://github.com/errata-ai/vale/releases/download/v${version}/vale_${version}_${asset}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`GET ${url} returned HTTP ${response.status}.`);
  const archive = Buffer.from(await response.arrayBuffer());
  const actual = createHash("sha256").update(archive).digest("hex");
  if (actual !== expected) throw new Error(`SHA-256 mismatch for ${url}: got ${actual}, want ${expected}.`);

  mkdirSync(dir, { recursive: true });
  const archivePath = path.join(dir, `vale.${asset.endsWith(".zip") ? "zip" : "tar.gz"}`);
  writeFileSync(archivePath, archive);
  // bsdtar on Windows 10+ also reads .zip.
  execFileSync("tar", ["-xf", archivePath, "-C", dir], { stdio: "inherit" });
  rmSync(archivePath);
  const binary = path.join(dir, process.platform === "win32" ? "vale.exe" : "vale");
  if (!existsSync(binary)) throw new Error(`${binary} is not in the archive.`);
  if (process.platform !== "win32") chmodSync(binary, 0o755);
  console.log(`Vale ${version} installed at ${binary}`);
}

main().catch((error) => {
  console.error(`install-vale: ${error.message}`);
  process.exit(1);
});
