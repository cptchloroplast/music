# music

PlatformIO workspace for synthesizer firmware. `libs/synth-core` holds code used by more than one device; each directory under `projects/` is a separate, deployable firmware.

## Setup

```sh
python3 -m venv .venv
.venv/bin/pip install platformio==6.2.0
```

The virtual environment is ignored by git. PlatformIO downloads board platforms and toolchains into `~/.platformio` on the first build.

## Build and upload

```sh
make devices
make build
make upload PORT=/dev/ttyACM0
make monitor PORT=/dev/ttyACM0
```

`make devices` lists attached boards. Pass `PORT` explicitly when more than one is plugged in. Use `PROJECT=nodemcu-synth` for the ESP8266 firmware, and `ENV=<name>` to override a project's default environment. `make clean` removes build artifacts.

## Four-gang synth

`projects/four-gang` plays an eight-note sequence on pin 9 with Arduino's `tone()`. Connect a piezo buzzer or a small speaker with a series resistor between pin 9 and GND.

`tone()` produces a 50%-duty square wave at full pin voltage, so pitch and note length are controllable but volume is not. Sketch constants in `projects/four-gang/src/main.cpp`:

- `kStepMs` — time between notes (currently 500 ms)
- `kNoteMs` — note duration (currently 180 ms)

Change the melody by editing `kSequence` in `libs/synth-core/src/synth_core.cpp`. Numbers are MIDI notes: 69 is A4 (440 Hz), and each step of 12 is one octave.

## Shared code

`libs/synth-core` contains:

- `noteFrequency(note)` — converts a MIDI note to Hz using a lookup table
- `Sequencer` — walks `kSequence` and returns the next note

The lookup tables are marked `SYNTH_PROGMEM`, which stores them in flash rather than the Uno's small RAM. The `SYNTH_READ_*` macros in `libs/synth-core/src/synth_core.h` hide the difference between AVR and ESP8266 so the same source builds for both boards.

## Adding another project

Copy one of the directories under `projects/`, then edit its `platformio.ini`: set `platform` and `board`, and keep the `lib_deps` line pointing at `../../libs/synth-core`. That line is what makes the shared code available to the new firmware.

## Testing

```sh
make test
```

This runs the native Unity tests in `test/` against `libs/synth-core`. No board is needed. PlatformIO downloads the Unity framework on the first run. You can also run `.venv/bin/pio test -e native` directly. The same command runs in CI via `.github/workflows/test.yml` on pushes to `main` and on pull requests.

## Hardware validation

`hardware/four-gang.kicad_sch` is the control-panel schematic. `hardware/` also holds the rendered PDF, SVG and PNG. To check the schematic and confirm those rendered files are up to date:

```sh
make validate-diagram
```

This runs KiCad's electrical rules check, re-exports all three images to a temporary directory, and compares them with the stored files while ignoring export timestamps. It needs `kicad-cli` and `rsvg-convert` on `PATH`.

## Layout

- `platformio.ini` — native test environment for the shared library
- `test/` — Unity tests for `synth-core`
- `libs/synth-core/` — shared note frequencies and sequencer
- `projects/four-gang/` — Arduino Uno firmware using `tone()` on pin 9
- `projects/nodemcu-synth/` — NodeMCU 1.0 skeleton that prints notes to serial using the same shared library
