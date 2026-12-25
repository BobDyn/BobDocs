import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

type Redirect = { to: string; anchors?: Record<string, string> }
export const redirects: Record<string, Redirect> = {
  "/bobsim/": {
    "to": "/bobsim/section-reference",
    "anchors": {
      "bobsim": "/bobsim/section-reference#bobsim",
      "analyses-in-a-study": "/bobsim/section-reference",
      "guides": "/bobsim/section-reference"
    }
  },
  "/startup-guide/bobsim": {
    "to": "/bobsim/section-reference#install",
    "anchors": {
      "choose-an-installation": "/bobsim/section-reference#install",
      "source-with-docker": "/bobsim/section-reference#docker",
      "source-with-local-tools": "/bobsim/section-reference#local-python",
      "desktop-package": "/bobsim/section-reference#install",
      "run-a-baseline": "/bobsim/section-reference#first-comparison",
      "if-the-first-run-fails": "/bobsim/section-reference#troubleshooting-and-source-work",
      "start-bobsim": "/bobsim/section-reference#install"
    }
  },
  "/use-guide/bobsim": {
    "to": "/bobsim/section-reference#first-comparison",
    "anchors": {
      "compare-two-setups": "/bobsim/section-reference#first-comparison",
      "_1-define-the-question": "/bobsim/section-reference#first-comparison",
      "_2-keep-a-baseline": "/bobsim/section-reference#first-comparison",
      "_3-make-one-change": "/bobsim/section-reference#first-comparison",
      "_4-review-and-run": "/bobsim/section-reference#first-comparison",
      "_5-compare-evidence": "/bobsim/section-reference#first-comparison",
      "_6-save-the-decision": "/bobsim/section-reference#first-comparison"
    }
  },
  "/workflows": {
    "to": "/bobsim/section-reference#analyses",
    "anchors": {
      "suspension-and-setup": "/bobsim/section-reference#kinematics-and-four-post",
      "handling-and-capability": "/bobsim/section-reference#vehicle-response",
      "track-and-lap-studies": "/bobsim/section-reference#qss-lap",
      "variants-results-and-sharing": "/bobsim/section-reference#studies-and-vehicle-review",
      "model-development-and-integration": "/boblib/",
      "choose-a-workflow": "/bobsim/section-reference#analyses"
    }
  },
  "/bobsim/app": {
    "to": "/bobsim/section-reference#setup",
    "anchors": {
      "geometry-preview": "/bobsim/section-reference#geometry",
      "studies": "/bobsim/section-reference#studies-and-vehicle-review",
      "simulation": "/bobsim/section-reference#analyses",
      "run-and-compare": "/bobsim/section-reference#studies-and-vehicle-review",
      "archive": "/bobsim/section-reference#results-and-archive",
      "openmodelica-toolchain": "/bobsim/section-reference#settings-and-files",
      "desktop-runtime-data": "/bobsim/section-reference#settings-and-files",
      "local-app-paths": "/bobsim/section-reference#settings-and-files",
      "setup-and-studies": "/bobsim/section-reference#setup",
      "architecture": "/bobsim/section-reference#architecture",
      "setup": "/bobsim/section-reference#setup"
    }
  },
  "/bobsim/standard-sim": {
    "to": "/bobsim/section-reference#vehicle-response",
    "anchors": {
      "rampsteereval": "/bobsim/section-reference#vehicle-response",
      "steadystateeval": "/bobsim/section-reference#vehicle-response",
      "transienteval": "/bobsim/section-reference#vehicle-response",
      "fourposteval": "/bobsim/section-reference#kinematics-and-four-post",
      "initialization-and-balance": "/bobsim/section-reference#initialization-and-balance",
      "load-transfer-interpretation": "/bobsim/section-reference#kinematics-and-four-post",
      "reports": "/bobsim/section-reference#report",
      "cli-workflows": "/bobsim/section-reference#troubleshooting-and-source-work",
      "vehicle-response-and-four-post": "/bobsim/section-reference#vehicle-response"
    }
  },
  "/bobsim/envelope": {
    "to": "/bobsim/section-reference#ggv",
    "anchors": {
      "vehicle-models": "/bobsim/section-reference#ggv",
      "ggv-envelope": "/bobsim/section-reference#ggv",
      "ymd-envelope": "/bobsim/section-reference#yaw-moment-diagram",
      "native-mbd-ymd": "/bobsim/section-reference#yaw-moment-diagram",
      "operating-state-usage": "/bobsim/section-reference#qss-lap",
      "output-locations": "/bobsim/section-reference#settings-and-files",
      "envelopes-and-laps": "/bobsim/section-reference#ggv",
      "track-and-racing-line": "/bobsim/section-reference#track-and-racing-line",
      "qss-lap": "/bobsim/section-reference#qss-lap",
      "transient-lap": "/bobsim/section-reference#transient-lap"
    }
  },
  "/bobsim/results": {
    "to": "/bobsim/section-reference#results-and-archive",
    "anchors": {
      "inspect-a-run": "/bobsim/section-reference#results-and-archive",
      "compare-vehicles": "/bobsim/section-reference#results-and-archive",
      "edit-a-report": "/bobsim/section-reference#report",
      "portable-packages": "/bobsim/section-reference#export-and-import",
      "files-on-disk": "/bobsim/section-reference#settings-and-files",
      "preserve-evidence": "/bobsim/section-reference#export-and-import",
      "results-and-sharing": "/bobsim/section-reference#results-and-archive",
      "replay": "/bobsim/section-reference#replay"
    }
  },
  "/bobsim/support": {
    "to": "/bobsim/section-reference#analyses",
    "anchors": {
      "workflow-coverage": "/bobsim/section-reference#analyses",
      "vehicle-coverage": "/bobsim/section-reference#architecture",
      "installation-boundary": "/bobsim/section-reference#install",
      "current-integration-limits": "/bobsim/section-reference#initialization-and-balance",
      "confidence-in-a-result": "/reference/vehicle-dynamics#correlation",
      "support-and-limits": "/bobsim/section-reference#analyses"
    }
  },
  "/bobsim/development": {
    "to": "/bobsim/section-reference#troubleshooting-and-source-work",
    "anchors": {
      "clone-and-run": "/bobsim/section-reference#install",
      "docker-environment": "/bobsim/section-reference#docker",
      "scene-capture": "/bobsim/section-reference#replay",
      "workflow-configurations": "/bobsim/section-reference#settings-and-files",
      "bobsim-development": "/bobsim/section-reference#troubleshooting-and-source-work",
      "native-and-legacy-execution": "/bobsim/section-reference#troubleshooting-and-source-work",
      "legacy-cli-optimization": "/bobsim/section-reference#troubleshooting-and-source-work",
      "quality-checks": "/bobsim/section-reference#troubleshooting-and-source-work",
      "desktop-release-builds": "/bobsim/section-reference#troubleshooting-and-source-work",
      "documentation-changes": "/bobsim/section-reference#troubleshooting-and-source-work",
      "troubleshooting": "/bobsim/section-reference#troubleshooting-and-source-work"
    }
  },
  "/bobsim/examples": {
    "to": "/bobsim/section-reference#results-and-archive",
    "anchors": {
      "reports": "/bobsim/section-reference#report",
      "animations": "/bobsim/section-reference#replay",
      "historical-output-examples": "/bobsim/section-reference#results-and-archive"
    }
  },
  "/boblib/setup": {
    "to": "/boblib/#load-and-run",
    "anchors": {
      "source-and-dependencies": "/boblib/#load-and-run",
      "inspect-the-result": "/boblib/#experiments",
      "load-and-run-boblib": "/boblib/#load-and-run",
      "omedit": "/boblib/#omedit",
      "command-line": "/boblib/#command-line"
    }
  },
  "/boblib/entry-points": {
    "to": "/boblib/#experiments",
    "anchors": {
      "external-commands-and-fmi": "/boblib/#exports",
      "model-experiments": "/boblib/#experiments",
      "vehiclesim": "/boblib/#experiments",
      "axle-rigs-and-fourpostsim": "/boblib/#experiments",
      "tire-transients-and-animation": "/boblib/#experiments"
    }
  },
  "/boblib/control-bus": {
    "to": "/boblib/#control-buses",
    "anchors": {
      "control-buses": "/boblib/#control-buses",
      "typed-contract": "/boblib/#control-buses",
      "ownership": "/boblib/#control-buses",
      "connect-a-signal": "/boblib/#control-buses",
      "signal-meaning-matters": "/boblib/#control-buses",
      "subsystem-replacement": "/boblib/#control-buses",
      "omedit-connections": "/boblib/#control-buses"
    }
  },
  "/boblib/exports": {
    "to": "/boblib/#exports",
    "anchors": {
      "choose-a-representation": "/boblib/#exports",
      "build-a-native-artifact-or-fmu": "/boblib/#native-binary-and-fmu",
      "integration-with-bobsim": "/boblib/#native-dae",
      "model-exports": "/boblib/#exports",
      "calibration-contract": "/boblib/#calibration-contract",
      "native-dae": "/boblib/#native-dae"
    }
  },
  "/boblib/development": {
    "to": "/boblib/#change-and-verify",
    "anchors": {
      "model-development": "/boblib/#change-and-verify",
      "make-a-focused-change": "/boblib/#change-and-verify",
      "checks": "/boblib/#change-and-verify",
      "baselines-and-integration": "/boblib/#change-and-verify",
      "troubleshooting": "/boblib/#change-and-verify"
    }
  },
  "/reference/metrics": {
    "to": "/reference/vehicle-dynamics",
    "anchors": {
      "reading-a-metric": "/reference/vehicle-dynamics#correlation",
      "current-bobsim-metric-families": "/reference/vehicle-dynamics#suspension-kinematics",
      "steady-state-handling": "/reference/vehicle-dynamics#understeer-gradient",
      "transient-handling": "/reference/vehicle-dynamics#transient-response",
      "frequency-domain-characterization": "/reference/vehicle-dynamics#transient-response",
      "suspension-kinematics-and-compliance": "/reference/vehicle-dynamics#suspension",
      "sensitivity-and-design-exploration-metrics": "/reference/vehicle-dynamics#correlation",
      "driver-and-telemetry-metrics": "/reference/vehicle-dynamics#correlation",
      "reliability-energy-and-operational-metrics": "/reference/vehicle-dynamics#correlation",
      "model-quality-and-uncertainty-metrics": "/reference/vehicle-dynamics#correlation",
      "choosing-metrics": "/reference/vehicle-dynamics#correlation",
      "envelope-and-limit-metrics": "/bobsim/section-reference#analyses",
      "ggv-metrics": "/bobsim/section-reference#ggv",
      "ymd-metrics": "/bobsim/section-reference#yaw-moment-diagram",
      "lap-metrics": "/bobsim/section-reference#qss-lap",
      "vehicle-performance-metrics": "/reference/vehicle-dynamics"
    }
  },
  "/reference/fsae-bridge": {
    "to": "/reference/vehicle-dynamics#correlation",
    "anchors": {
      "start-with-a-small-decision": "/bobsim/section-reference#first-comparison",
      "qss-defines-capability": "/bobsim/section-reference#qss-lap",
      "mbd-explains-response": "/bobsim/section-reference#vehicle-response",
      "team-handover": "/bobsim/section-reference#export-and-import",
      "fsae-engineering-workflow": "/reference/vehicle-dynamics#correlation",
      "core-workflow": "/reference/vehicle-dynamics#correlation",
      "evidence-levels": "/reference/vehicle-dynamics#correlation",
      "standardized-maneuvers-validate-response": "/reference/vehicle-dynamics#correlation",
      "coverage-drives-uncertainty": "/reference/vehicle-dynamics#correlation",
      "competition-data-matters": "/reference/vehicle-dynamics#correlation",
      "what-this-does-not-claim": "/reference/vehicle-dynamics#correlation"
    }
  },
  "/startup-guide/": {
    "to": "/bobsim/section-reference#install",
    "anchors": {}
  },
  "/use-guide/": {
    "to": "/bobsim/section-reference#analyses",
    "anchors": {}
  },
  "/startup-guide/boblib": {
    "to": "/boblib/#load-and-run",
    "anchors": {
      "choose-the-source": "/boblib/#load-and-run",
      "install-dependencies": "/boblib/#load-and-run",
      "open-the-model": "/boblib/#omedit",
      "check-the-checkout": "/boblib/#load-and-run"
    }
  },
  "/use-guide/boblib": {
    "to": "/boblib/#change-and-verify",
    "anchors": {}
  },
  "/boblib/package-map": {
    "to": "/boblib/#model-structure",
    "anchors": {
      "repository-layout": "/boblib/#model-structure",
      "records": "/boblib/#records-and-architectures",
      "experiments": "/boblib/#experiments"
    }
  },
  "/boblib/generation": {
    "to": "/boblib/#records-and-architectures",
    "anchors": {
      "experiment-settings": "/boblib/#experiments",
      "exported-calibration": "/boblib/#calibration-contract",
      "adapting-an-older-model": "/boblib/#records-and-architectures",
      "verify-a-new-architecture": "/boblib/#change-and-verify"
    }
  },
  "/boblib/cli-workflow": {
    "to": "/boblib/#command-line",
    "anchors": {
      "focused-checks": "/boblib/#change-and-verify",
      "reusable-exports-and-bobsim": "/boblib/#exports"
    }
  },
  "/boblib/omedit-workflow": {
    "to": "/boblib/#omedit",
    "anchors": {
      "buses-and-replacement": "/boblib/#control-buses",
      "run-and-examine-signals": "/boblib/#experiments"
    }
  },
  "/boblib/troubleshooting": {
    "to": "/boblib/#change-and-verify",
    "anchors": {}
  },
  "/bobsim/configuration": {
    "to": "/bobsim/section-reference#setup",
    "anchors": {
      "simulation-section": "/bobsim/section-reference#analyses",
      "execution-section": "/bobsim/section-reference#studies-and-vehicle-review",
      "report-section": "/bobsim/section-reference#report",
      "plots-section": "/bobsim/section-reference#report",
      "changes-that-need-a-new-run": "/bobsim/section-reference#results-and-archive",
      "app-configs": "/bobsim/section-reference#settings-and-files"
    }
  },
  "/bobsim/doe": {
    "to": "/bobsim/section-reference#studies-and-vehicle-review",
    "anchors": {
      "choose-simulations": "/bobsim/section-reference#analyses",
      "run-and-compare": "/bobsim/section-reference#studies-and-vehicle-review",
      "preserve-the-study": "/bobsim/section-reference#export-and-import",
      "legacy-cli-optimization": "/bobsim/section-reference#troubleshooting-and-source-work"
    }
  },
  "/bobsim/visualization": {
    "to": "/bobsim/section-reference#replay",
    "anchors": {
      "setup-preview": "/bobsim/section-reference#geometry",
      "capture-from-cli": "/bobsim/section-reference#replay"
    }
  },
  "/reference/": {
    "to": "/reference/vehicle-dynamics",
    "anchors": {}
  },
  "/reference/tires": {
    "to": "/reference/vehicle-dynamics#tires",
    "anchors": {
      "tire-behavior": "/reference/vehicle-dynamics#tires",
      "force-as-a-map": "/reference/vehicle-dynamics#force-as-a-map",
      "slip-and-force-buildup": "/reference/vehicle-dynamics#slip-and-force-buildup",
      "combined-slip": "/reference/vehicle-dynamics#combined-slip",
      "pneumatic-trail-and-scrub": "/reference/vehicle-dynamics#pneumatic-trail-and-scrub",
      "relaxation-pressure-temperature-and-wear": "/reference/vehicle-dynamics#relaxation-pressure-temperature-and-wear",
      "empirical-tire-models": "/reference/vehicle-dynamics#empirical-tire-models"
    }
  },
  "/use-guide/bobsim-cli": {
    "to": "/bobsim/section-reference#run-from-source"
  },
  "/reference/choosing-metrics": {
    "to": "/reference/vehicle-dynamics#the-design-questions"
  },
  "/bobsim/models": {
    "to": "/boblib/#formulations"
  },
  "/reference/fsae-season-plan": {
    "to": "/reference/vehicle-dynamics#correlation"
  },
  "/startup-guide/bobsim-without-docker": {
    "to": "/bobsim/section-reference#local-python"
  },
  "/boblib/unreleased": {
    "to": "/reference/versions"
  },
  "/bobsim/laptime": {
    "to": "/bobsim/section-reference#qss-lap"
  },
  "/bobsim/tracks": {
    "to": "/bobsim/section-reference#track-and-racing-line"
  },
  "/boblib/testing": {
    "to": "/boblib/#change-and-verify"
  },
  "/startup-guide/bobsim-troubleshooting": {
    "to": "/bobsim/section-reference#troubleshooting-and-source-work"
  }
}

export async function writeRedirects(outDir: string, base: string, origin: string) {
  const fileFor = (route: string) => resolve(outDir, route.replace(/^\//, '') + (route.endsWith('/') ? 'index.html' : '.html'))
  const prefix = (route: string) => base.replace(/\/$/, '') + route
  for (const [route, spec] of Object.entries(redirects)) {
    const destination = spec.to.split('#')[0]
    const html = await readFile(fileFor(destination), 'utf8')
    const anchors = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], destination + '#' + match[1]]))
    const data = JSON.stringify({
      to: prefix(spec.to),
      anchors: Object.fromEntries(Object.entries({ ...anchors, ...spec.anchors }).map(([key, value]) => [key, prefix(value)])),
    }).replace(/</g, '\\u003c')
    const target = prefix(spec.to)
    const output = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>BobDyn page moved</title><link rel="canonical" href="${origin}${prefix(destination)}">
<noscript><meta http-equiv="refresh" content="0;url=${target}"></noscript>
<script id="redirect-data" type="application/json">${data}</script>
<script>
const routes = JSON.parse(document.getElementById('redirect-data').textContent);
let hash = '';
try { hash = decodeURIComponent(location.hash.slice(1)); } catch {}
const url = new URL(Object.hasOwn(routes.anchors, hash) ? routes.anchors[hash] : routes.to, location.origin);
url.search = location.search;
location.replace(url.href);
</script></head>
<body><p>This page has moved. <a href="${target}">Continue to the consolidated guide.</a></p></body></html>`
    const outputPath = fileFor(route)
    await mkdir(dirname(outputPath), { recursive: true })
    await writeFile(outputPath, output)
  }
}
