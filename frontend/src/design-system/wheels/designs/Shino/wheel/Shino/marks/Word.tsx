const rad = Math.PI / 180;
const rotate = (angle: number) => 'rotate(' + angle + ')';
export function Word({
  angle,
  radius,
  room,
  size,
  label,
  bold = false,
  alignRim = false,
}: {
  angle: number;
  radius: number;
  room: number;
  size: number;
  label: string;
  bold?: boolean;
  alignRim?: boolean;
}) {
  const flip = Math.sin(angle * rad) < -0.0001;
  const estimate = [...label].reduce(
    (n, l) =>
      n +
      ('iíltfrjI .'.includes(l)
        ? 0.31
        : 'MWmwШЩЮЖФшщюж'.includes(l)
          ? 0.85
          : l.toUpperCase() === l
            ? 0.65
            : 0.55),
    0,
  );
  return (
    <text
      transform={'translate(0 ' + -radius + ') ' + rotate(flip ? 90 : -90)}
      dominantBaseline="central"
      textAnchor={alignRim ? (flip ? 'start' : 'end') : 'middle'}
      pointerEvents="none"
      fontWeight={bold ? 700 : 450}
      fontSize={size}
      textLength={estimate * size > room ? room : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}
