#!/usr/bin/env node
// Fails if physical left/right styling sneaks in. RTL and LTR must come from logical
// properties (ps/pe, ms/me, start/end, inset-inline) so the layout mirrors automatically.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = "src";
const SKIP = ["src/generated"];
const tailwind =
  /(?<![\w-])-?(?:pl|pr|ml|mr|left|right|rounded-[lr]|rounded-[tb][lr]|border-[lr]|scroll-m[lr]|scroll-p[lr])-[\w[\]./%-]+|(?<![\w-])(?:text|float|clear)-(?:left|right)(?![\w-])/g;
const css = /(?:^|[\s;{])(?:left|right|margin-left|margin-right|padding-left|padding-right|border-left|border-right|text-align:\s*(?:left|right))\s*:/gm;

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (SKIP.some((s) => p.startsWith(s))) continue;
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(p)) files.push(p);
  }
})(ROOT);

let problems = 0;
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (line.includes("logical-css-ignore")) return;
    const isCss = file.endsWith(".css");
    const strings = isCss ? [] : [...line.matchAll(/(?:className=|class=)?["'`]([^"'`]*)["'`]/g)].map((m) => m[1]);
    const hits = isCss ? line.match(css) ?? [] : strings.flatMap((s) => s.match(tailwind) ?? []);
    for (const h of hits) {
      problems++;
      console.error(`${file}:${i + 1}  physical direction "${h.trim()}": use a logical equivalent (ps/pe, ms/me, start/end, inset-inline)`);
    }
  });
}
if (problems) {
  console.error(`\n${problems} physical left/right usage(s) found.`);
  process.exit(1);
}
console.log(`Logical CSS check passed (${files.length} files).`);
