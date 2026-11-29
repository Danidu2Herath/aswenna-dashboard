import { useThemeColors } from '@/lib/useThemeColors';

export function Sparkline({
  values,
  tone = 'accent',
  height = 36,
}: {
  values: number[];
  tone?: 'accent' | 'tertiary' | 'danger';
  height?: number;
}) {
  const colors = useThemeColors();
  const stroke = colors[tone === 'accent' ? 'accent' : tone === 'tertiary' ? 'tertiary' : 'danger'];
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * 100;
      const y = height - ((v - min) / span) * (height - 4) - 2;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="h-9 w-full" role="img" aria-hidden>
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
