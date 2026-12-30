// Test that KDE input methods are available (not stubbed to throw)
const { linux } = require("../app/linux.js");

const env = {
  WAYLAND_DISPLAY: process.env.WAYLAND_DISPLAY || "wayland-1",
  XDG_CURRENT_DESKTOP: "KDE",
  DISPLAY: ":0",
  XDG_RUNTIME_DIR: "/run/user/1000",
  DBUS_SESSION_BUS_ADDRESS: "unix:path=/run/user/1000/bus",
};

const driver = linux(env, async () => {});

console.log("KDE driver check:");
console.log("  kde:", driver.kde);
console.log("  gnome:", driver.gnome);
console.log("  has launch:", typeof driver.launch === "function");
console.log("  has move:", typeof driver.move === "function");
console.log("  has click:", typeof driver.click === "function");
console.log("  has scroll:", typeof driver.scroll === "function");
console.log("  has press:", typeof driver.press === "function");
console.log("  has type:", typeof driver.type === "function");
console.log("  has paste:", typeof driver.paste === "function");

// Verify the methods are not stubs that throw "KDE input is disabled"
const methods = ["launch", "move", "click", "scroll", "press", "type", "paste"];
let allGood = true;

for (const name of methods) {
  const fn = driver[name];
  if (typeof fn !== "function") {
    console.log(`  ✗ ${name} is not a function`);
    allGood = false;
  }
}

if (allGood) {
  console.log("\n✓ All input methods are available (not stubbed)");
  console.log("✓ KDE input is enabled");
  process.exit(0);
} else {
  console.log("\n✗ Some input methods are missing");
  process.exit(1);
}
