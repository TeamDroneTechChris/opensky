const test = require("node:test");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

test("KDE Mutter idle skip regression test passes", () => {
  const script = path.join(__dirname, "kde-idle.py");
  execFileSync("python3", [script], { stdio: "pipe" });
});
