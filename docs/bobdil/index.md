---
layout: doc
title: BobDIL
section: Driving simulator
description: Open the BobDIL Unity project on Linux, drive the practice course and import a vehicle FMU.
---

# BobDIL

BobDIL is a driver-in-the-loop simulator for Unity. The **Placeholder EV**
provides a practice car for testing controls and cameras.
A [BobLib vehicle](#drive-a-boblib-vehicle) runs through the native
plugin using FMI 2.0 Co-Simulation.

## Open the project

The [Unity project](https://github.com/BobDyn/BobDIL) targets **Linux x86-64**
with Git, Unity Hub and Unity Editor **6000.6.12f1**.

```bash
git clone https://github.com/BobDyn/BobDIL.git
```

1. In Unity Hub, add the **BobDIL** folder and open it with Unity 6000.6.12f1.
2. In the editor, choose **BobDIL → Open Driving Practice**.
3. Choose **BobDIL → Models → Placeholder EV**, then press **Play**.

## Start a practice run

In **Drive**, choose a course and press **Enter**. The default keyboard
controls are **W** for acceleration, **S** for braking and **A** and **D**
for steering. **Esc** pauses the run. **Settings** lists the current bindings.

## Drive a BobLib vehicle

The public project ships without vehicle binaries. A
[driver-controlled vehicle FMU](/boblib/#bobdil-and-driver-inputs)
takes handwheel and pedal commands and returns motion, tire loads and
handwheel torque. The plugin requires CMake 3.16 or later and a C compiler.
With Unity closed, build it from the BobDIL directory.

```bash
cmake -S native -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native
cmake --install build/native
```

The plugin installs under `Assets/Plugins/Linux/x86_64`. Reopen the project
and start Driving Practice. **Garage → Import FMU** accepts an absolute
path or a file selected with **Browse** (Zenity). **Save and select** keeps
a local copy for future sessions. The next run in **Drive** uses that vehicle.

An FMU executes native code on your machine. Only import trusted Linux x86-64 builds.
