"""KDE must not call the GNOME Mutter idle monitor."""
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


class KdeIdleTest(unittest.TestCase):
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
        desktop.idle = Mock(return_value=0)
        desktop.activity.update = Mock()
        return desktop

    def test_kde_poll_does_not_call_mutter_idle(self):
        desktop = self.desktop("KDE")

        self.assertTrue(desktop.poll())
        desktop.idle.assert_not_called()
        desktop.activity.update.assert_not_called()

    def test_gnome_poll_still_uses_mutter_idle(self):
        desktop = self.desktop("ubuntu:GNOME")

        self.assertTrue(desktop.poll())
        desktop.idle.assert_called_once()
        desktop.activity.update.assert_called_once()


if __name__ == "__main__":
    unittest.main()