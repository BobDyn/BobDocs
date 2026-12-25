"""Run in a fresh process with bobdae installed. Trusted archives only."""
from hashlib import sha256
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import numpy as np
from bobdae import System


def load(fmu, directory):
    build = directory / "_build"
    build.mkdir()
    hashes = {}
    with ZipFile(fmu) as archive:
        meta = json.loads(archive.read("resources/boblib-build.json"))
        if meta["backend"] != "direct-fmu":
            raise ValueError("Expected the Lite driving FMU (direct-fmu backend)")
        for name in ("bridge.so", "model_init.xml", "model_info.json",
                     "model_JacLSJac1.bin", "libSimulationRuntimeC.so",
                     "libOpenModelicaRuntimeC.so", "libomcgc.so", "libmoo.so"):
            member = "resources/" + name
            data = archive.read(member)
            hashes[name] = sha256(data).hexdigest()
            if hashes[name] != meta["packaged_sha256"][member]:
                raise ValueError(f"Checksum mismatch: {name}")
            (build / name).write_bytes(data)
    manifest = {"sha256": hashes, "api_version": meta.get("equation_api_version"),
                "backend": meta.get("equation_backend")}
    (directory / "system.json").write_text(json.dumps(manifest))
    return System(directory, overrides=meta["recipe_calibration"])


# region evaluate
def evaluate(model):
    u = np.zeros(model.nu)
    point = model.solve_consistent(inputs=u)
    args = (0.0, point["x"], point["xdot"], point["z"])
    baseline = model.residual(*args, inputs=u)

    u[model.input_names.index("steeringAngleCommand")] = 0.05
    trial = model.residual(*args, inputs=u)
    jac = model.algebraic_jacobian(*args, inputs=u)

    print("States, algebraics, residuals:", model.nx, model.nz, model.nr)
    print("Baseline max:", format(np.max(np.abs(baseline)), ".6g"))
    print("Largest change:", format(np.max(np.abs(trial - baseline)), ".6g"))
    print("Jacobian shape:", jac.shape)
# endregion evaluate


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        evaluate(load(Path(sys.argv[1]), Path(folder)))
