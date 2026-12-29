const rad = Math.PI / 180;
type Label = { label: string; radius: number; angle: number };
type Word = Label & { size: number; room: number; centered?: boolean; bold: boolean };
function letterWidth(letter: string) {
  if ('iíltfrjI .'.includes(letter)) return 0.31;

  if ('MWmwШЩЮЖФшщюж'.includes(letter)) return 0.85;

  return letter.toUpperCase() === letter ? 0.65 : 0.55;
}

export function Radial({ label, angle, radius, room, size, centered, bold }: Word) {
  const flip = Math.sin(angle * rad) < -0.0001;
  const estimate = [...label].reduce((n, letter) => n + letterWidth(letter), 0);
  return (
    <text
      transform={`translate(0 ${-radius}) rotate(${flip ? 90 : -90})`}
      dominantBaseline="central"
      textAnchor={centered ? 'middle' : flip ? 'start' : 'end'}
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
