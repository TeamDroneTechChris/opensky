// Capture-only KDE Plasma Wayland smoke test.
// It starts the portal session, reads the monitor geometry and decodes one
// screen frame. It makes no model calls and never moves, clicks or types.
const { linux } = require("../app/linux");

function envFor(overrides = {}) {
  return {
    ...process.env,
    XDG_CURRENT_DESKTOP: "KDE",
    XDG_SESSION_TYPE: "wayland",
    WAYLAND_DISPLAY: process.env.WAYLAND_DISPLAY || "wayland-0",
    ...overrides,
  };
}

function validGeometry(geometry, name) {
  const width = geometry?.width;
  const height = geometry?.height;
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1
  )
    throw Error(`Invalid ${name} geometry: ${JSON.stringify(geometry)}`);
}

async function run({ env = envFor(), driverFactory = linux } = {}) {
  const driver = driverFactory(env, async () => {
    throw Error("unexpected helper");
  });
  if (!driver.kde || !driver.gnome)
    throw Error("KDE portal driver was not selected.");
  try {
    // open() flips the portal's allowed gate and starts the sharing session.
    // monitor()/screenshot() refuse with ENDED until it has run, so the smoke
    // test must mirror the real app (main.js calls driver.open() first).
    await driver.open();
    const monitor = await driver.monitor();
    validGeometry(monitor, "monitor");
    const frame = await driver.screenshot();
    validGeometry(frame, "frame");
    if (
      !Buffer.isBuffer(frame.image) ||
      frame.image.length < frame.width * frame.height * 4
    )
      throw Error("Invalid portal frame image.");
    console.log(
      `KDE portal capture smoke test passed: monitor ${monitor.width}x${monitor.height}, frame ${frame.width}x${frame.height} ${frame.format}`,
    );
    return { monitor, frame };
  } finally {
    await driver.close?.();
  }
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error?.message || error);
    process.exitCode = 1;
  });
}

module.exports = { run, envFor };
