// @vitest-environment jsdom

import { act } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, expect, it, vi } from "vitest";

import Dropdown from "@/components/dropdowns/DropdownAccordion";
import Note from "@/components/instrument/Note";
import { getMenuContent } from "@/resources/dropdown-content";
import { useInstrumentStore } from "@/stores/useInstrumentStore";
import { useThemeStore } from "@/stores/useThemeStore";

function Settings() {
  const instrument = useInstrumentStore((s) => s.instrument);
  return <Dropdown content={getMenuContent(instrument)} />;
}

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);

  await act(async () => {
    root.render(
      <>
        <Settings />
        <output>
          <Note
            notePitchValue={4}
            stringIndex={0}
            fretNumber={0}
            isOpenNote
            showDot
            isPosition
            isTonic={false}
          />
        </output>
      </>,
    );
  });

  return async () => {
    await act(async () => root.unmount());
    container.remove();
    useInstrumentStore.setState(useInstrumentStore.getInitialState(), true);
    useThemeStore.setState(useThemeStore.getInitialState(), true);
    localStorage.clear();
    vi.unstubAllGlobals();
  };
});

function control(name: string) {
  return Array.from(document.querySelectorAll<HTMLElement>("button, label")).find(
    (element) => element.textContent?.trim() === name,
  );
}

async function click(...names: string[]) {
  for (const name of names) {
    const target = control(name);
    if (!target) throw new Error(`Missing control: ${name}`);
    await act(async () => target.click());
  }
}

function selectedOptions() {
  return Array.from(document.querySelectorAll("label"))
    .filter((label) => label.control?.matches(":checked"))
    .map((label) => label.textContent);
}

it("updates string choices and categories when switching instruments", async () => {
  await click("Instrument");
  expect(selectedOptions()).toContain("6 strings");
  await click("Bass");
  expect(selectedOptions()).toContain("4 strings");
  expect(control("10 strings")).toBeUndefined();
  await click("Tuning");
  expect(document.body.textContent).toContain("E-A-D-G");
  expect(document.body.textContent).not.toContain("E-A-D-G-B-E");

  await click("Instrument", "Keyboard");
  expect(control("4 strings")).toBeUndefined();
  expect(control("Tuning")).toBeUndefined();
  expect(control("Scale Position")).toBeUndefined();
  expect(control("Note Display")).toBeDefined();

  await click("Guitar");
  expect(control("Tuning")).toBeDefined();
  expect(control("Scale Position")).toBeDefined();
  expect(selectedOptions()).toContain("6 strings");
});

it("updates the tuning readout when a guitar preset is selected", async () => {
  await click("Tuning");
  expect(document.body.textContent).toContain("E-A-D-G-B-E");
  await click("Drop D");
  expect(selectedOptions()).toContain("Drop D");
  expect(selectedOptions()).not.toContain("Standard");
  expect(document.body.textContent).toContain("D-A-D-G-B-E");
});

it("updates the open E label for the selected scale, tonic and display mode", async () => {
  const note = document.querySelector("output")!;
  expect(note.textContent).toBe("E");
  await click("Tonic Note", "C", "Note Display", "Intervals");
  expect(note.textContent).toBe("III");
  await click("Scales", "Ionian");
  expect(note.textContent).toBe("iii");
  await click("Tonic Note", "A");
  expect(note.textContent).toBe("V");
  await click("Note Display", "Blank");
  expect(note.textContent).toBe("");
  await click("Pitch");
  expect(note.textContent).toBe("E");
});

it("selects one scale position at a time", async () => {
  await click("Scale Position", "First");
  expect(selectedOptions()).toContain("First");
  expect(selectedOptions()).not.toContain("All");
  await click("Second");
  expect(selectedOptions()).toContain("Second");
  expect(selectedOptions()).not.toContain("First");
});
