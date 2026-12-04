import fs from "fs";
import path from "path";
import defaultContent from "../../client/src/data/defaultContent.ts";

const nav = ["About", "Education", "Skills", "Projects", "Experience", "Contact"];
const out = path.join(__dirname, "../data/defaultContent.json");
const payload = { ...defaultContent, navigation: nav };
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(payload, null, 2));
console.log("Wrote", out);