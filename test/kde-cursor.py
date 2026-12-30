"""KDE cursor position must survive updates without cursor metadata."""
import os
import runpy
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

gi = Mock()
with patch.dict("sys.modules", {"gi": gi, "gi.repository": gi.repository}):
    portal = runpy.run_path(
        str(Path(__file__).parents[1] / "app/gnome-portal.py")
    )


class KdeCursorTest(unittest.TestCase):
    def desktop(self, desktop_name):
        with patch.dict(
            os.environ,
            {
                "XDG_CURRENT_DESKTOP": desktop_name,
                "WAYLAND_DISPLAY": "wayland-0",
            },
            clear=True,
        ):
            desktop = portal["Desktop"](Mock(), Mock())
        desktop.size = (6685, 2160)
        desktop.origin = (0, 0)
        desktop.observed = 0
        desktop.cursor = None
        desktop.point = None
        desktop.target = None
        desktop.scaled = False
        desktop.activity.pointer = Mock()
        return desktop

    def test_kde_keeps_cursor_when_metadata_missing(self):
        desktop = self.desktop("KDE")

        desktop.update(None, (6685, 2160), (100, 200), 1)
        self.assertEqual(desktop.cursor, (100.0, 200.0))

        # KWin alternates cursor metadata with point=None updates.
        desktop.update(None, (6685, 2160), None, 2)
        self.assertEqual(desktop.cursor, (100.0, 200.0))

    def test_kde_move_records_cursor_target(self):
        desktop = self.desktop("KDE")
        desktop.node = 1
        desktop.notify = Mock()

        desktop.move((300, 400))
        self.assertEqual(desktop.cursor, (300, 400))

    def test_gnome_still_clears_cursor_when_pointer_leaves(self):
        desktop = self.desktop("ubuntu:GNOME")

        desktop.update(None, (6685, 2160), (100, 200), 1)
        self.assertEqual(desktop.cursor, (100.0, 200.0))

        desktop.update(None, (6685, 2160), None, 2)
        self.assertIsNone(desktop.cursor)


if __name__ == "__main__":
    unittest.main()
