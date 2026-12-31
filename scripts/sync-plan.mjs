// Regenerate the active bundle from Markdown. Historical snapshots are immutable.
import fs from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
const root = new URL("../", import.meta.url);
const file = new URL("web/plan-snapshot.json",root);
const snapshot = JSON.parse(fs.readFileSync(file,"utf8"));
const days = ["gym1","gym2","gym3","gym4","gym5","day6","overview"];
for (const day of days) {
 const path = "plans/" + day + ".md";
 const text = fs.readFileSync(new URL(path,root),"utf8");
 const sha = createHash("sha1").update("blob " + Buffer.byteLength(text) + "\0" + text).digest("hex");
 snapshot[path] = {text,sha};
}
const output = JSON.stringify(snapshot,null,2) + "\n";
if (process.argv.includes("--check")) {
 if (fs.readFileSync(file,"utf8") !== output) throw Error("Snapshot out of sync: " + fileURLToPath(file));
} else fs.writeFileSync(file,output);
