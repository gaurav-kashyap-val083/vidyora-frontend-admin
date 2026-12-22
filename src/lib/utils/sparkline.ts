export const SPARKLINE_WIDTH = 96;
export const SPARKLINE_HEIGHT = 28;
const PAD = 2;

export function buildSparklinePath(values: number[]): string {
  if (values.length < 2) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return values
    .map((value, index) => {
      const x = PAD + (index / (values.length - 1)) * (SPARKLINE_WIDTH - PAD * 2);
      const y = SPARKLINE_HEIGHT - PAD - ((value - min) / span) * (SPARKLINE_HEIGHT - PAD * 2);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}
