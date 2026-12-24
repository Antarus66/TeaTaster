import React from "react";
import { test, expect, vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import "@/shared/i18n";
import { FlavorChip } from "@/design-system";
test("chip removal", () => {
  const remove = vi.fn();
  render(
    <FlavorChip
      id="tea"
      variant="live"
      color="white"
      label="Tea"
      removeLabel="Remove Tea"
      onRemove={remove}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Remove Tea" }));
  expect(remove).toHaveBeenCalledOnce();
});
import LangControls from "@/shell/components/LangControls/LangControls";
import i18n from "@/shared/i18n";
test("language menu changes locale", async () => {
  render(<LangControls />);
  fireEvent.click(screen.getByLabelText("Switch language"));
  fireEvent.click(await screen.findByText("UA"));
  expect(i18n.language).toBe("ua");
});
