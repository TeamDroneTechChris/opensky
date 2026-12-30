const test = require("node:test");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

test("KDE cursor position regression test passes", () => {
  const script = path.join(__dirname, "kde-cursor.py");
  execFileSync("python3", [script], { stdio: "pipe" });
});
