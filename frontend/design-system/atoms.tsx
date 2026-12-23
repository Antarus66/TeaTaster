import { ArchiveRestore, Funnel, History, Leaf, Menu, Pencil, Trash2, X } from "lucide-react";
import { Tooltip } from "./overlays";
import { tokens } from "./tokens";
import React, { type ComponentPropsWithRef as Props } from "react";
import type * as C from "./contracts";
import s from "./components.module.css";
const glyphs = { ArchiveRestore, Funnel, History, Leaf, Menu, Pencil, Trash2, X };
export function classes(...names: (string | undefined | false)[]) {
  return names.filter(Boolean).join(" ");
}
export function Button({
  variant = "secondary",
  type = "button",
  className,
  busy,
  disabled,
  ...props
}: C.ButtonProps) {
  return (
    <button
      type={type}
      className={classes(s.button, s[variant], className)}
      disabled={busy || disabled}
      aria-busy={busy}
      {...props}
    />
  );
}
export function IconButton({ glyph, compact, className, ...props }: C.IconButtonProps) {
  // Opening a drawer focuses Close before the user has asked for a hint.
  const [initialFocus, setInitialFocus] = React.useState(!!props.autoFocus);
  if (!glyph) return <Button {...props} className={className} variant="icon" />;
  const button = (
    <Button
      {...props}
      className={classes(s.glyph, compact && s.compact, className)}
      variant="icon"
      onBlur={(event) => {
        if (initialFocus) setInitialFocus(false);
        props.onBlur?.(event);
      }}
    >
      <Icon glyph={glyph} />
    </Button>
  );
  return props.disabled || props.busy ? (
    button
  ) : (
    <Tooltip
      disableFocusListener={initialFocus}
      title={props["aria-label"]}
      slotProps={{
        popper: {
          popperOptions: { strategy: "fixed" },
          modifiers: [
            { name: "preventOverflow", options: { tether: false, padding: 8 } },
          ],
        },
      }}
    >
      {button}
    </Tooltip>
  );
}
export function Link({ className, ...props }: C.LinkProps) {
  return <a className={classes(s.link, className)} {...props} />;
}
export function Text({ tone = "body", className, ...props }: C.TextProps) {
  return <span className={classes(s.body, s[tone], className)} {...props} />;
}
export function Heading({
  level = 2,
  size = level === 1 ? "page" : "panel",
  wordmark = size === "brand",
  className,
  ...props
}: C.HeadingProps) {
  return React.createElement("h" + level, {
    className: classes(s.heading, s["size_" + size], wordmark && s.wordmark, className),
    ...props,
  });
}
export function Input({ density, className, ...props }: C.InputProps) {
  return <input data-density={density} className={classes(s.field, density && s.compact, className)} {...props} />;
}
export function Checkbox({ className, ...props }: C.CheckboxProps) {
  return (
    <input
      className={classes(s.checkbox, className)}
      {...props}
      type="checkbox"
    />
  );
}
export function Textarea({ density, className, ...props }: C.TextareaProps) {
  return <textarea data-density={density} className={classes(s.field, density && s.compact, className)} {...props} />;
}
export function Select({ density, className, ...props }: C.SelectProps) {
  return <select data-density={density} className={classes(s.field, density && s.compact, className)} {...props} />;
}
export function Avatar({ alt, className, src, ...props }: C.AvatarProps) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      src={src}
      className={classes(s.avatar, className)}
      {...props}
    />
  ) : (
    <span className={classes(s.avatar, className)} role="img" aria-label={alt}>
      {alt.slice(0, 1)}
    </span>
  );
}
export function Icon({ glyph, ...props }: Props<"span"> & { glyph?: C.Glyph }) {
  if (glyph) {
    const Shape = glyphs[glyph];
    return <Shape aria-hidden="true" size={20} strokeWidth={1.75} />;
  }
  return <span aria-hidden="true" {...props} />;
}
export function Star({ filled }: C.StarProps) {
  return (
    <Icon className={filled ? s.star : s.muted}>{filled ? "★" : "☆"}</Icon>
  );
}
export function Divider({ className, ...props }: Props<"hr">) {
  return <hr className={classes(s.divider, className)} {...props} />;
}
export function Surface({
  variant,
  className,
  ...props
}: Props<"div"> & { variant?: "paper" }) {
  const surface = variant === "paper" ? s.paper : s.surface;
  return <div data-paper={variant === "paper" ? "" : undefined} className={classes(surface, className)} {...props} />;
}
// Preserve catalog paint. Pick the foreground using WCAG relative luminance.
function chipText(color?: string) {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return undefined;
  const luminance = (hex: string) =>
    [1, 3, 5].reduce((sum, i, index) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][index] *
          (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  const background = luminance(color) + 0.05;
  if (background / (luminance(tokens.color.chipInk) + 0.05) >= 4.5)
    return undefined;
  return 1.05 / background >= 4.5
    ? tokens.color.inverse
    : tokens.color.highContrast;
}
export function Chip({
  color,
  variant = "review",
  className,
  style,
  ...props
}: C.ChipProps) {
  return (
    <span
      className={classes(s.chip, s[variant], className)}
      style={{ backgroundColor: color, color: chipText(color), ...style }}
      {...props}
    />
  );
}
