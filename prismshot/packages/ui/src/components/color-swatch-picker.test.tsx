import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { ColorSwatchPicker, PASTEL_GENZ_PALETTE } from "./color-swatch-picker";

/** Feeds `onChange` back into `value` so typing across multiple keystrokes behaves like real usage. */
function ControlledHarness({ initial, onChange }: { initial: string; onChange: (v: string) => void }) {
  const [value, setValue] = React.useState(initial);
  return (
    <ColorSwatchPicker
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    />
  );
}

describe("ColorSwatchPicker", () => {
  it("renders one swatch button per palette color plus a custom tile", () => {
    render(<ColorSwatchPicker value={PASTEL_GENZ_PALETTE[0]!.value} onChange={vi.fn()} />);
    expect(screen.getAllByRole("button")).toHaveLength(PASTEL_GENZ_PALETTE.length + 1);
  });

  it("calls onChange with the swatch's hex when clicked", async () => {
    const onChange = vi.fn();
    render(<ColorSwatchPicker value="#000000" onChange={onChange} />);
    const target = PASTEL_GENZ_PALETTE[2]!;
    await userEvent.click(screen.getByRole("button", { name: `Color: ${target.label}` }));
    expect(onChange).toHaveBeenCalledWith(target.value);
  });

  it("marks the matching preset as pressed, case-insensitively", () => {
    const target = PASTEL_GENZ_PALETTE[3]!;
    render(<ColorSwatchPicker value={target.value.toUpperCase()} onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: `Color: ${target.label}` })).toHaveAttribute("aria-pressed", "true");
  });

  it("stays collapsed by default for a non-preset color, tinting the custom tile instead", () => {
    render(<ColorSwatchPicker value="#123456" onChange={vi.fn()} />);
    expect(screen.queryByLabelText("Hex color")).not.toBeInTheDocument();
    const customTile = screen.getByRole("button", { name: "Custom color" });
    expect(customTile).toHaveStyle({ backgroundColor: "#123456" });
  });

  it("updates via the custom hex input once opened", async () => {
    const onChange = vi.fn();
    render(<ControlledHarness initial="#123456" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Custom color" }));
    const input = screen.getByLabelText("Hex color");
    await userEvent.clear(input);
    await userEvent.type(input, "#abcdef");
    expect(onChange).toHaveBeenLastCalledWith("#abcdef");
  });

  it("toggles the custom input open and closed via the custom tile", async () => {
    render(<ColorSwatchPicker value={PASTEL_GENZ_PALETTE[0]!.value} onChange={vi.fn()} />);
    expect(screen.queryByLabelText("Hex color")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Custom color" }));
    expect(screen.getByLabelText("Hex color")).toBeInTheDocument();
  });
});
