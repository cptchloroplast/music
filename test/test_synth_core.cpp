#include <unity.h>

#include "synth_core.h"

void setUp(void) {}

void tearDown(void) {}

void test_known_frequencies(void) {
  TEST_ASSERT_EQUAL_UINT16(262, synth::noteFrequency(60));
  TEST_ASSERT_EQUAL_UINT16(440, synth::noteFrequency(69));
  TEST_ASSERT_EQUAL_UINT16(523, synth::noteFrequency(72));
  TEST_ASSERT_EQUAL_UINT16(12544, synth::noteFrequency(127));
}

void test_invalid_note_returns_zero(void) {
  TEST_ASSERT_EQUAL_UINT16(0, synth::noteFrequency(128));
  TEST_ASSERT_EQUAL_UINT16(0, synth::noteFrequency(255));
}

void test_frequencies_do_not_decrease(void) {
  for (uint8_t note = 0; note < synth::kNoteCount - 1; ++note) {
    TEST_ASSERT_TRUE(synth::noteFrequency(note) <= synth::noteFrequency(note + 1));
  }
}

void test_sequencer_order_and_wrap(void) {
  const uint8_t expected[] = {60, 64, 67, 72, 67, 64, 62, 59, 60};
  synth::Sequencer sequencer;

  for (uint8_t step = 0; step < sizeof(expected); ++step) {
    TEST_ASSERT_EQUAL_UINT8(expected[step], sequencer.nextNote());
  }
}

int main(int argc, char **argv) {
  (void)argc;
  (void)argv;

  UNITY_BEGIN();
  RUN_TEST(test_known_frequencies);
  RUN_TEST(test_invalid_note_returns_zero);
  RUN_TEST(test_frequencies_do_not_decrease);
  RUN_TEST(test_sequencer_order_and_wrap);
  return UNITY_END();
}
