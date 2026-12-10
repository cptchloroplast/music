#include <Arduino.h>

#include "synth_core.h"

const uint8_t kAudioPin = 9;     // Wire a piezo or speaker (with a series resistor) to GND
const uint32_t kStepMs = 500;    // Time between the start of consecutive notes
const uint32_t kNoteMs = 180;    // How long each note sounds

synth::Sequencer sequencer;

void setup() {
  Serial.begin(115200);
  pinMode(kAudioPin, OUTPUT);
}

void loop() {
  static uint32_t previous = 0;  // Keeps its value between calls to loop()

  uint32_t now = millis();
  if (now - previous < kStepMs) return;  // Timer-based timing, so loop() never blocks
  previous = now;

  uint8_t note = sequencer.nextNote();
  // tone() makes a 50%-duty square wave at full pin voltage: pitch and length
  // are controllable, but volume is not. It is non-blocking; a timer stops the note.
  tone(kAudioPin, synth::noteFrequency(note), kNoteMs);
  Serial.println(note);
}
