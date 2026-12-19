// Copies the website files into the "www" folder, which is what the Android app uses.
// Run it with:  npm run copy   (or npm run sync, which also updates the Android app)
// (You keep editing index.html, styles.css and script.js in the main folder as usual.)

const fs = require("fs");

const files = ["index.html", "styles.css", "script.js"];

fs.mkdirSync("www", { recursive: true }); // make the www folder if it doesn't exist

for (const file of files) {
  fs.copyFileSync(file, `www/${file}`);
  console.log(`copied ${file} -> www/${file}`);
}
