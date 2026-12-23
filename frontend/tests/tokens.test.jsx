import React from "react";
import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { useTheme } from "@mui/material/styles";
import { readFileSync } from "node:fs";
import { tokens } from "../design-system/tokens";
import { TeaThemeProvider, theme } from "../design-system/theme";

const css = readFileSync("design-system/tokens/tokens.css", "utf8");
test("board 9 interface palette and states", () => {
  const values = {
    paper: "#f5f1e6",
    panel: "#fbf8f1",
    field: "#ffffff",
    rule: "#d9d0bd",
    cardRule: "#e0d7c4",
    controlLine: "#b9ad94",
    chipLine: "rgba(33,26,21,.2)",
    ink: "#2b241d",
    soft: "#504738",
    muted: "#6b5f4e",
    highContrast: "#000000",
    inverse: "#ffffff",
    chipInk: "#211a15",
    green: "#34533f",
    onGreen: "#ffffff",
    focus: "#3f6b57",
    tint: "#e3eee6",
    line: "#8fb5a0",
    selectedInk: "#2f5a49",
    star: "#7a4a1c",
    error: "#96331e",
    avatar: "#8c8678",
    scrim: "rgba(43,36,29,.4)",
  };
  expect(tokens.color).toEqual(values);
  expect(tokens.state).toEqual({
    disabled: 0.55,
    focusWidth: "2px",
    focusOffset: "2px",
    shadow: "0 6px 20px rgba(43,36,29,.12)",
  });
});
test("type and dimensions", () => {
  expect(tokens.font.wheel).toBe('"Source Sans 3", Arial, sans-serif');
  expect(tokens.font.wheelCategory).toBe('"Lora Wheel", Georgia, "Times New Roman", serif');
  expect(tokens.tracking.wheelChoice).toBe('0.035em');
  expect(tokens.weight).toMatchObject({
    wheelCategory: 400, wheelChoice: 450, wheelHover: 585, wheelSelected: 720,
  });
  expect(tokens.font.wordmark).toBe('"Shippori Mincho", Georgia, "Times New Roman", serif');
  expect(tokens.font.heading).toBe('Lora, Georgia, "Times New Roman", serif');
  expect(tokens.font.body).toBe('system-ui, -apple-system, "Segoe UI", sans-serif');
  expect(tokens.weight.heading).toBe(500);
  const title = { fontFamily: tokens.font.heading, fontWeight: 500 };
  expect(theme.typography.h1).toMatchObject(title);
  expect(theme.typography.h2).toMatchObject(title);
  expect(theme.components.MuiDialogTitle.styleOverrides.root).toMatchObject(title);
  expect(tokens.type).toMatchObject({
    display: "48px",
    brand: "17px",
    page: "28px",
    phonePage: "24px",
    panel: "16px",
    card: "19px",
    body: "13px",
    caption: "12px",
    history: "11.5px",
  });
  expect(tokens.lineHeight.body).toBe(1.4);
  expect(tokens.size).toMatchObject({
    header: "48px",
    control: "32px",
    target: "44px",
    panel: "270px",
    column: "880px",
  });
  expect(tokens.radius.control).toBe("6px");
});
test("generated CSS and provider consume the same tokens", () => {
  for (const [group, values] of Object.entries(tokens)) {
    for (const [key, value] of Object.entries(values)) {
      const name = (group + "-" + key).replace(
        /[A-Z]/g,
        (c) => "-" + c.toLowerCase(),
      );
      expect(css).toContain("--tt-" + name + ": " + value + ";");
    }
  }
  function Sample() {
    return <span>{useTheme().palette.primary.main}</span>;
  }
  expect(theme.typography.body1.fontFamily).toBe(tokens.font.body);
  expect(
    renderToStaticMarkup(
      <TeaThemeProvider>
        <Sample />
      </TeaThemeProvider>,
    ),
  ).toContain(tokens.color.green);
});
