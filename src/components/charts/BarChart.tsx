import {
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useThemeColors } from '@/lib/useThemeColors';

export function BarChart({
  data,
  xKey,
  barKey,
  height = 240,
  tone = 'accent',
}: {
  data: Array<Record<string, string | number>>;
  xKey: string;
  barKey: string;
  height?: number;
  tone?: 'accent' | 'tertiary';
}) {
  const c = useThemeColors();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RBarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={c.cardLine} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: c.textSoft, fontSize: 11 }}
          axisLine={{ stroke: c.cardLine }}
          tickLine={false}
        />
        <YAxis tick={{ fill: c.textSoft, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: c.cardLine }}
          contentStyle={{
            background: c.surface,
            border: `1px solid ${c.cardLine}`,
            borderRadius: 12,
            color: c.text,
            fontSize: 12,
          }}
        />
        <Bar
          dataKey={barKey}
          fill={tone === 'tertiary' ? c.tertiary : c.accent}
          radius={[6, 6, 0, 0]}
          maxBarSize={34}
        />
      </RBarChart>
    </ResponsiveContainer>
  );
}
