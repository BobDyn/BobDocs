"""Run from a directory where a new 'circuit' package can be created."""

from pathlib import Path

from bobdae import Session, export_system


def main():
    source = Path(__file__).with_name("Circuit.mo")
    directory = export_system("Circuit", "circuit", load_files=[source])
    with Session(directory) as first, Session(directory, overrides={"conductance": 2}) as second:
        for model in (first, second):
            point = model.solve_consistent(x=[1.0], inputs=[0.0])
            print(model.read(["conductance", "voltage", "current", "power"]))
            print("Maximum residual", point["residual_max"])


if __name__ == "__main__":
    main()
