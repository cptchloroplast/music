#include "synth_core.h"

namespace synth {

// Precomputed equal temperament: 440 * 2^((note - 69) / 12), rounded to whole Hz.
// The array index is the MIDI note number: 69 is A4 = 440 Hz, 60 is middle C = 262 Hz.
// Adding 12 to a note doubles the frequency, which is one octave.
// Keeping the answers here avoids floating-point math on the Uno at runtime.
// SYNTH_PROGMEM stores the table in flash, since the Uno has only 2 KB of RAM.
const uint16_t kNoteFrequencies[kNoteCount] SYNTH_PROGMEM = {
    8,   9,   9,  10,  10,  11,  12,  12,
   13,  14,  15,  15,  16,  17,  18,  19,
   21,  22,  23,  24,  26,  28,  29,  31,
   33,  35,  37,  39,  41,  44,  46,  49,
   52,  55,  58,  62,  65,  69,  73,  78,
   82,  87,  92,  98, 104, 110, 117, 123,
  131, 139, 147, 156, 165, 175, 185, 196,
  208, 220, 233, 247, 262, 277, 294, 311,
  330, 349, 370, 392, 415, 440, 466, 494,
  523, 554, 587, 622, 659, 698, 740, 784,
  831, 880, 932, 988, 1047, 1109, 1175, 1245,
  1319, 1397, 1480, 1568, 1661, 1760, 1865, 1976,
  2093, 2217, 2349, 2489, 2637, 2794, 2960, 3136,
  3322, 3520, 3729, 3951, 4186, 4435, 4699, 4978,
  5274, 5588, 5920, 6272, 6645, 7040, 7459, 7902,
  8372, 8870, 9397, 9956, 10548, 11175, 11840, 12544,
};

// A C major arpeggio: C4, E4, G4, C5, G4, E4, D4, B3.
const uint8_t kSequence[kSequenceLength] SYNTH_PROGMEM = {60, 64, 67, 72, 67, 64, 62, 59};

uint16_t noteFrequency(uint8_t note) {
  if (note >= kNoteCount) return 0;
  return SYNTH_READ_WORD(&kNoteFrequencies[note]);  // pgm_read_word on AVR, plain read otherwise
}

Sequencer::Sequencer() : index_(0) {}

uint8_t Sequencer::nextNote() {
  uint8_t note = SYNTH_READ_BYTE(&kSequence[index_]);
  index_ = (index_ + 1) % kSequenceLength;  // Wrap to the first step after the last one
  return note;
}

}
