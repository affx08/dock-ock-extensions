#!/usr/bin/env node
// Checks one submission. Runs from the marketplace's own copy of the tools, never from the submission's,
// and only reads the submission: nothing in it is executed.
//   node tools/check-pr.mjs --base <checkout> --head <checkout> --author <GitHub name> [--trusted] < changed-files
// Writes a report in Markdown and exits with 1 when something must be fixed.
import fs from "node:fs";
import path from "node:path";
import { check, describe, rules } from "./check.mjs";

const option = name => { const i = process.argv.indexOf("--" + name); return i < 0 ? "" : process.argv[i + 1] };
const base = option("base"), head = option("head"), author = option("author").toLowerCase(), trusted = process.argv.includes("--trusted");
const changed = fs.readFileSync(0, "utf8").split("\n").filter(Boolean);
const problems = [], advice = [], lines = [];
const code = s => "`" + String(s).replace(/[`\r\n]/g, " ").slice(0, 300) + "`";

const ids = [...new Set(changed.filter(f => f.startsWith("extensions/") && f.split("/").length > 2).map(f => f.split("/")[1]))];
const others = changed.filter(f => !ids.some(id => f.startsWith(`extensions/${id}/`)));
if (others.length && !trusted) problems.push("A submission can only change files inside its own extension folder. These are outside it: " + others.slice(0, 10).map(code).join(", "));
if (!ids.length && !trusted) problems.push(`Put your extension in ${code("extensions/yourname.widget-name/")}`);
if (ids.length > 1 && !trusted) problems.push("Send one extension at a time, so each can be reviewed on its own.");

for (const id of ids) {
    const dir = path.join(head, "extensions", id), old = path.join(base, "extensions", id, "extension.json");
    if (!trusted && id.split(".")[0] !== author) problems.push(`The first part of the id must be your GitHub name in lower case: ${code(author + "." + id.split(".").slice(1).join("."))}`);
    if (!fs.existsSync(dir)) { advice.push(`${code(id)} is removed by this change.`); continue }
    if (fs.lstatSync(dir).isSymbolicLink()) { problems.push(`${code(id)} is a link, not a folder.`); continue }
    const { manifest, notes } = check(dir);
    for (const n of notes) (n.error ? problems : advice).push(code(describe(n)));
    if (manifest.id !== id) problems.push(`The folder is called ${code(id)} but its id is ${code(manifest.id)}. They must be the same.`);
    const before = fs.existsSync(old) ? JSON.parse(fs.readFileSync(old, "utf8")) : null;
    const newer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false };
    if (before && !newer(String(manifest.version), before.version)) problems.push(`Raise the version. It is ${code(manifest.version)} and the marketplace already has ${code(before.version)}.`);
    if (!Array.isArray(manifest.screenshots) || !manifest.screenshots.length) problems.push("Add at least one screenshot, so people can see it before they install it.");
    const icon = path.join(dir, String(manifest.icon));
    if (fs.existsSync(icon) && fs.existsSync(path.join(base, "templates/icon.png")) && fs.statSync(icon).isFile() && fs.readFileSync(icon).equals(fs.readFileSync(path.join(base, "templates/icon.png"))))
        problems.push("The icon is still the one from the template. Draw your own.");

    lines.push(`### ${code(manifest.name ?? id)} ${code(manifest.version ?? "no version")}`, "", before ? `An update from ${code(before.version)}.` : "A new extension.", "");
    const permissions = Array.isArray(manifest.permissions) ? manifest.permissions : [], had = before?.permissions ?? [];
    lines.push("**Permissions:** " + (permissions.length ? permissions.map(p => code(p) + (before && !had.includes(p) ? " (new)" : "")).join(", ") : "none"), "");
}
const report = [];
report.push(problems.length ? `## ${problems.length === 1 ? "1 thing" : problems.length + " things"} to fix` : "## The automatic checks passed", "", ...problems.map(p => "- " + p), "");
if (advice.length) report.push("## Worth a look", "", ...advice.map(p => "- " + p), "");
report.push(...lines, problems.length ? "Push the fixes to the same branch and this runs again." : "Next, it is run and looked at by us. We reply on this page.");
console.log(report.join("\n"));
process.exit(problems.length ? 1 : 0);
