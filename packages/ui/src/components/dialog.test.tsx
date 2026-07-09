import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

function ExampleDialog() {
  return (
    <Dialog>
      <DialogTrigger>Open settings</DialogTrigger>
      <DialogContent>
        <DialogTitle>Export settings</DialogTitle>
        <DialogDescription>Configure resolution and format.</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("is closed by default", () => {
    render(<ExampleDialog />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens on trigger click and renders content", async () => {
    render(<ExampleDialog />);
    await userEvent.click(screen.getByText("Open settings"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Export settings")).toBeInTheDocument();
  });

  it("closes with the close button", async () => {
    render(<ExampleDialog />);
    await userEvent.click(screen.getByText("Open settings"));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
