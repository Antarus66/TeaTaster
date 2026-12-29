const radians = Math.PI / 180;

function letterWidth(letter: string) {
  if ('iíltfrjI .'.includes(letter)) return 0.31;

  if ('MWmwШЩЮЖФшщюж'.includes(letter)) return 0.85;

  return letter.toUpperCase() === letter ? 0.65 : 0.55;
}

type WordProps = {
  angle: number;
  radius: number;
  label: string;
  size: number;
  space: number;
  active: boolean;
  centered?: boolean;
};

export function Word({ angle, radius, label, size, space, active, centered }: WordProps) {
  const flip = Math.sin(angle * radians) < -0.0001;
  const width = [...label].reduce((total, letter) => total + letterWidth(letter), 0);
  return (
    <text
      transform={`translate(0 ${-radius}) rotate(${flip ? 90 : -90})`}
      dominantBaseline="central"
      textAnchor={centered ? 'middle' : flip ? 'start' : 'end'}
      fontWeight={active ? 700 : 450}
      fontSize={size}
      textLength={width * size > space ? space : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}
