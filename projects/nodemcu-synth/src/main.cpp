#include <Arduino.h>

#include "synth_core.h"

synth::Sequencer sequencer;

void setup() {
  Serial.begin(115200);
}

void loop() {
  uint8_t note = sequencer.nextNote();
  Serial.print(note);
  Serial.print(" ");
  Serial.println(synth::noteFrequency(note));
  delay(500);
}
