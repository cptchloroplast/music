#ifndef SYNTH_CORE_H
#define SYNTH_CORE_H

#include <stdint.h>  // Exact-size types: uint8_t is 0-255, uint16_t is 0-65535

// Each board keeps constant data in flash and needs its own header to read it back.
#if defined(ARDUINO_ARCH_AVR)
#include <avr/pgmspace.h>
#elif defined(ARDUINO_ARCH_ESP8266)
#include <pgmspace.h>
#endif

// PROGMEM puts data in flash instead of RAM (the Uno has 2 KB RAM but 32 KB flash).
// Ordinary pointers cannot read flash, so the read macros call the board's pgm_read_* helpers.
// Off-board, where PROGMEM is undefined, they become normal memory reads so code stays testable.
#if defined(PROGMEM)
#define SYNTH_PROGMEM PROGMEM
#define SYNTH_READ_BYTE(address) pgm_read_byte(address)
#define SYNTH_READ_WORD(address) pgm_read_word(address)
#else
#define SYNTH_PROGMEM
#define SYNTH_READ_BYTE(address) (*reinterpret_cast<const uint8_t *>(address))
#define SYNTH_READ_WORD(address) (*reinterpret_cast<const uint16_t *>(address))
#endif

namespace synth {  // Groups these names, so callers write synth::noteFrequency(...)

const uint8_t kNoteCount = 128;      // MIDI notes 0 through 127
const uint8_t kSequenceLength = 8;   // Number of steps in the melody

uint16_t noteFrequency(uint8_t note);  // Returns Hz for a MIDI note, or 0 if out of range

class Sequencer {
 public:
  Sequencer();

  uint8_t nextNote();  // Returns the next melody note and advances the position

 private:
  uint8_t index_;  // Private: only the class itself can change the current step
};

}

#endif
