// Disposable r1. Compare small labels and selected weights on the live wheel.
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useLayoutEffect } from "react";
import { LiveFixture, liveDraft } from "./LiveFixture";
import "./WheelLetteringPrototype/fonts.css";

function Lettering({
  family,
  regular,
  selected,
}: {
  family: string;
  regular: number;
  selected: number;
}) {
  useLayoutEffect(() => {
    // Give shorter radial words more room within the existing printed sectors.
    const fit = () => {
      document
        .querySelectorAll<SVGTextElement>('[data-ring="outer"] text')
        .forEach((label) => {
          const length = Math.min(
            247,
            (label.textContent?.length ?? 0) * 22 * 0.68,
          );
          label.setAttribute("textLength", String(length));
        });
    };
    fit();
    const observer = new MutationObserver(fit);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <style>{`
        svg[data-aroma-wheel] text { font-family: 'Study-${family}', var(--tt-font-wheel); }
        svg[data-aroma-wheel] [data-category] text { font-family: 'Study-lora', var(--tt-font-heading); }
        svg[data-aroma-wheel] [data-ring] text {
          font-weight: ${regular};
          letter-spacing: 0.035em;
        }
        svg[data-aroma-wheel] [data-ring="outer"] text { text-transform: uppercase; }
        svg[data-aroma-wheel] [data-ring][aria-pressed="false"]:hover > text { font-weight: ${Math.round((regular + selected) / 2)}; }
        svg[data-aroma-wheel] [data-ring][data-selected="true"] > text { font-weight: ${selected}; stroke: none; }
      `}</style>
      <LiveFixture draft={liveDraft} />
    </>
  );
}
const meta = {
  title: "Pages/Prototypes/Wheel lettering",
  component: Lettering,
  parameters: {
    layout: "fullscreen",
    nextjs: { router: { pathname: "/new-degustation" } },
  },
} satisfies Meta<typeof Lettering>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = {
  name: "A · Source Sans 3",
  args: { family: "source-sans-3", regular: 450, selected: 720 },
};
