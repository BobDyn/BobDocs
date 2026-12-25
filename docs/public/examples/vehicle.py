"""Evaluate a trusted standard vehicle export built with --equations."""
import sys

from bobdae import open_equations


def inspect_vehicle(artifact):
    with open_equations(artifact, overrides={"initialVel": 2.0}) as model:
        point = model.solve_consistent()
        print(model.nx, model.nz, model.nr)
        print(model.read(["velX", "Fz_FL", "handwheelTorque"]))

        inputs = [0.0] * model.nu
        inputs[model.input_names.index("steeringAngleCommand")] = 0.05
        trial = model.residual(0.0, point["x"], point["xdot"], point["z"], inputs)
        print("Peak residual before and after steering", point["residual_max"], max(abs(trial)))


if __name__ == "__main__":
    inspect_vehicle(sys.argv[1])
