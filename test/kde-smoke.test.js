const test = require("node:test");
const assert = require("node:assert/strict");
const { run } = require("../scripts/check-kde");

test("KDE smoke test captures monitor and frame without input", async () => {
  const calls = [];
  const driver = {
    kde: true,
    gnome: true,
    async open() {
      calls.push("open");
    },
    async monitor() {
      calls.push("monitor");
      return { positioned: true, x: 0, y: 0, width: 1920, height: 1080 };
    },
    async screenshot() {
      calls.push("screenshot");
      return {
        width: 1920,
        height: 1080,
        format: "BGRA",
        image: Buffer.alloc(1920 * 1080 * 4),
      };
    },
    close() {
      calls.push("close");
    },
    move() {
      throw Error("move");
    },
    click() {
      throw Error("click");
    },
    press() {
      throw Error("press");
    },
    type() {
      throw Error("type");
    },
    paste() {
      throw Error("paste");
    },
  };

  const result = await run({ driverFactory: () => driver });

  assert.deepEqual(calls, ["open", "monitor", "screenshot", "close"]);
  assert.equal(result.monitor.width, 1920);
  assert.equal(result.frame.width, 1920);
});
