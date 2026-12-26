"""Run after the site build with python tests/check_workflows.py /path/to/BobSim."""

import ast
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path


DOCS = Path(__file__).resolve().parents[1] / "docs"
ANALYSES = {
    "mbd-maneuver": ("Maneuver", "vehicle-response", "Full MBD"),
    "four-post": ("Four Post", "kinematics-and-four-post", "axle rigs"),
    "ggv": ("GGV", "ggv", "Lite"),
    "ymd": ("YMD", "yaw-moment-diagram", "Lite"),
    "racing-line": ("Racing line", "track-and-racing-line", "clearance"),
    "lap-qss": ("QSS lap", "qss-lap", "radial GGV"),
}


class Guide(HTMLParser):
    """Collect headings, aliases and text, including collapsed help."""

    def __init__(self, path: Path):
        super().__init__()
        self.targets = set()
        self.text = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        if target := dict(attrs).get("id"):
            self.targets.add(target)

    def handle_data(self, data):
        self.text.append(data)


def check(repo: Path) -> None:
    """Check the published instructions against the paired application source."""
    app = repo / "app"
    ui = app / "ui" if (app / "ui/static").is_dir() else app
    js = (ui / "static/app.js").read_text()
    html = (ui / "static/index.html").read_text()
    guide = Guide(DOCS / ".vitepress/dist/bobsim/section-reference.html")
    text = " ".join(" ".join(guide.text).split())
    source = (DOCS / "bobsim/section-reference.md").read_text()
    picker = html.split('id="simulation-catalog"', 1)[1].split("</dialog>", 1)[0]
    stale = re.compile(r"\b(?:3|6|10|14)[ -]?DOF\b|DynPy|KinPy|LiteDirect|Write to MBD|Build \+ run|Jounce \(mm\)", re.I)
    if match := stale.search(text + picker):
        raise ValueError(f"Retired workflow in guide or catalog: {match[0]}")
    topics = js.split("const SETUP_DOC_TOPICS =", 1)[1].split("function documentationUrl", 1)[0]
    targets = set(re.findall(r': "([a-z-]+)"', topics))
    targets.update(re.findall(r'sectionDocsUrl\("([a-z-]+)"', js))
    targets.update(re.findall(r'section-reference#([a-z-]+)', html))
    if missing := targets - guide.targets:
        raise ValueError(f"Missing application help destinations: {missing}")
    catalog = json.loads((repo / "tests/fixtures/practice_ev_catalog.json").read_text())
    if catalog != {key: spec[0] for key, spec in ANALYSES.items()}:
        raise ValueError(f"Review the Practice EV analysis catalog: {catalog}")
    for key, (name, anchor, model) in ANALYSES.items():
        if f'"{key}": "{anchor}"' not in topics and f'{key}: "{anchor}"' not in topics:
            raise ValueError(f"Review the application help link for {name}")
        row = next(line for line in source.splitlines() if line.startswith(f"| [{name}](#{anchor}) |"))
        if model not in row:
            raise ValueError(f"Review the documented inputs for {name}")
    # A new vehicle structure needs review even when the application labels stay the same.
    setup = repo / "bobsim/analyses/envelope/lite_setup.py"
    if not setup.is_file():
        setup = repo / "simulations/envelope/lite_setup.py"
    if not setup.is_file():
        setup = app / "lite_setup.py"  # Earlier Practice EV builds
    tree = ast.parse(setup.read_text())
    contract = next(n.value for n in tree.body if isinstance(n, ast.Assign)
                    and getattr(n.targets[0], "id", "") == "SUPPORTED")
    actual = {k.arg: ast.literal_eval(k.value) for k in contract.keywords}
    expected = dict(front="stabar", rear="stabar", front_rod_to="lower", rear_rod_to="upper",
                    differential="ClutchLSD", front_brakes="Outboard", rear_brakes="Outboard",
                    rotor_effects=True)
    if actual != expected:
        raise ValueError(f"Review the documented Lite architecture: {actual}")
    for label in ("Create from a template", "Create Vehicle", "Heave (chassis up) (mm)",
                  "Compare with Full MBD", "Michigan driver & advanced studies", "Report PDF"):
        if label not in text:
            raise ValueError(f"Missing guide step: {label}")
    if "/releases/download/" in source or text.index("./BobSim") > text.index("Create from a template"):
        raise ValueError("Check the installation path for the Practice EV build")
    print(f"Verified {len(targets)} help destinations, {len(ANALYSES)} analyses and Lite architecture")


if __name__ == "__main__":
    check(Path(sys.argv[1]))
