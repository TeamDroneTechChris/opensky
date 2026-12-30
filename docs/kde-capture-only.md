# KDE Plasma Wayland capture-only spike

This branch tests whether Opensky can use the existing GNOME portal and
PipeWire transport on KDE Plasma Wayland. It is intentionally narrow:

- capture and screen decoding only
- no AI model calls
- no window movement, clicks, scrolling, typing or pasting
- one display at 100% scale

## Requirements

- KDE Plasma on Wayland
- `xdg-desktop-portal` and `xdg-desktop-portal-kde`
- PipeWire
- Node.js 24 and npm

Check the session:

```sh
echo "$XDG_SESSION_TYPE"
echo "$XDG_CURRENT_DESKTOP"
```

`XDG_SESSION_TYPE` should be `wayland`, and `XDG_CURRENT_DESKTOP` should
contain `KDE` or `Plasma`.

## Run the checks

```sh
npm ci --ignore-scripts
TMPDIR=/tmp npm run check
npm run test:kde
```

`npm run test:kde` starts the portal session, reads the monitor geometry and
decodes one screen frame. It prints a line like:

```text
KDE portal capture smoke test passed: monitor 1920x1080, frame 1920x1080 BGRA
```

## Troubleshooting

- If the portal is not found, check that `xdg-desktop-portal` is running and
  `xdg-desktop-portal-kde` is installed.
- If the frame fails, check that PipeWire is running and the portal screen
  share request is not denied.
- If Opensky does not select the KDE driver, confirm `XDG_CURRENT_DESKTOP`
  contains only KDE/Plasma tokens and `WAYLAND_DISPLAY` is set.

## Known limits

Input remains disabled in this spike. A later change can enable portal
keyboard and pointer input once capture is proven stable on a real Plasma
session.
