import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ProviderActions, Text, type SignInProvider } from "@/design-system";

function Example() {
  const { t } = useTranslation();
  const [selection, select] = useState<SignInProvider>();
  return (
    <>
      <ProviderActions
        label={(provider) => t("ui.provider", { provider })}
        onSelect={select}
      />
      <Text role="status">{selection}</Text>
    </>
  );
}

const meta = {
  title: "Molecules/Provider actions",
  component: Example,
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SignIn: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const choices = canvas.getAllByRole("button");
    await expect(
      choices.map((button) =>
        button.getAttribute("aria-label")?.split(" ").at(-1),
      ),
    ).toEqual(["Google", "Facebook", "GitHub"]);
    const [google, facebook] = choices;
    for (const button of choices) {
      await expect(button).toHaveStyle({
        backgroundColor: "rgba(0, 0, 0, 0)",
        borderWidth: "0px",
        boxShadow: "none",
      });
      await expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(
        44,
      );
      await expect(
        button.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(44);
    }
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.hover(google);
    await expect(await body.findByRole("tooltip")).toHaveTextContent(
      /(Sign in with|Увійти через) Google/,
    );
    await expect(google).toHaveStyle({ boxShadow: "none" });
    await userEvent.unhover(google);
    await userEvent.tab();
    await expect(google).toHaveFocus();
    await userEvent.tab();
    await expect(facebook).toHaveFocus();
    await expect(facebook).toHaveStyle({ outlineStyle: "solid" });
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("status")).toHaveTextContent("facebook");
  },
};

export const UkrainianPhone: Story = {
  ...SignIn,
  globals: { locale: "ua", viewport: { value: "phone" } },
};
