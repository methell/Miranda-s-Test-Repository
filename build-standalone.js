/* Bundles index.html + styles.css + app.js + stores-catalog.js into one
   self-contained file you can email yourself, drop on a USB stick, or
   open from anywhere with no other files next to it.

   Run:  node build-standalone.js   ->  shop-hub-standalone.html          */

const fs = require("fs");
const path = require("path");

const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), "utf8");

let html = read("index.html");

html = html.replace(
  '<link rel="stylesheet" href="styles.css">',
  "<style>\n" + read("styles.css") + "\n</style>"
);

html = html.replace(
  '<script src="stores-catalog.js"></script>\n<script src="app.js"></script>',
  "<script>\n" + read("stores-catalog.js") + "\n</script>\n<script>\n" + read("app.js") + "\n</script>"
);

const out = path.join(dir, "shop-hub-standalone.html");
fs.writeFileSync(out, html);
console.log("Built " + out + " (" + (fs.statSync(out).size / 1024).toFixed(1) + " KB)");
