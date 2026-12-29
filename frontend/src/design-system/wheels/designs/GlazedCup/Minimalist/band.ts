import { arc } from 'd3';

export function band(from: number, to: number, width: number, corner = 2) {
  const half = (width * Math.PI) / 360;
  return (
    arc().cornerRadius(corner)({
      innerRadius: from,
      outerRadius: to,
      startAngle: -half,
      endAngle: half,
    }) ?? ''
  );
}
