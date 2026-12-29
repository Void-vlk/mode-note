import { describe, expect, it } from "vitest";

import {
  getInstrumentTunings,
  getStringQuantities,
} from "@/hooks/getInstrumentValues";
import { buildNoteDisplay } from "@/hooks/getNoteValues";
import { Scales } from "@/resources/scales";
import { Instruments, NoteDisplay } from "@/resources/types";

describe("Instrument and tuning options", () => {
  it("offers the supported string counts for guitar and bass", () => {
    expect(getStringQuantities(Instruments.Guitar)).toEqual([6, 7, 8, 9, 10]);
    expect(getStringQuantities(Instruments.Bass)).toEqual([4, 5, 6, 7]);
  });

  it("offers no string counts or tuning presets for keyboards", () => {
    expect(getStringQuantities(Instruments.Keys)).toEqual([]);
    expect(getInstrumentTunings(Instruments.Keys, 0)).toEqual([]);
  });

  it("distinguishes guitar and bass presets with the same string count", () => {
    const guitar = getInstrumentTunings(Instruments.Guitar, 6).map((t) => t.name);
    const bass = getInstrumentTunings(Instruments.Bass, 6).map((t) => t.name);

    expect(guitar).toContain("DADGAD");
    expect(guitar).not.toContain("Bass DADGAD");
    expect(bass).toContain("Bass DADGAD");
    expect(bass).not.toContain("DADGAD");
  });

  it("offers Drop A and only seven-string presets for a seven-string guitar", () => {
    const presets = getInstrumentTunings(Instruments.Guitar, 7);
    expect(presets.map((t) => t.name)).toContain("Drop A");
    for (const preset of presets) {
      expect(preset.stringTunings).toHaveLength(7);
    }
  });
});

describe("Note display", () => {
  it("uses the selected accidental for pitch labels", () => {
    const pitch = (sharp: boolean) =>
      buildNoteDisplay(1, NoteDisplay.Note, sharp, Scales.Chromatic, 0);
    expect(pitch(true)).toBe("C♯");
    expect(pitch(false)).toBe("D♭");
  });

  it("shows E as the fifth of A major or suppresses its label in blank mode", () => {
    const label = (mode: NoteDisplay) =>
      buildNoteDisplay(4, mode, true, Scales.Major, 9);
    expect(label(NoteDisplay.Interval)).toBe("V");
    expect(label(NoteDisplay.Blank)).toBe("");
  });
});
