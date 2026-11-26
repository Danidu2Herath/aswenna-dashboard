import {
  CartesianGrid,
  Line,
  LineChart as RLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useThemeColors } from '@/lib/useThemeColors';

export interface Series {
  key: string;
  label: string;
  tone?: 'accent' | 'tertiary';
}

export function LineChart({
  data,
  xKey,
  series,
  height = 240,
}: {
  data: Array<Record<string, string | number>>;
  xKey: string;
  series: Series[];
  height?: number;
}) {
  const c = useThemeColors();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RLineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={c.cardLine} strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: c.textSoft, fontSize: 11 }}
          axisLine={{ stroke: c.cardLine }}
          tickLine={false}
        />
        <YAxis tick={{ fill: c.textSoft, fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: c.surface,
            border: `1px solid ${c.cardLine}`,
            borderRadius: 12,
            color: c.text,
            fontSize: 12,
          }}
        />
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.tone === 'tertiary' ? c.tertiary : c.accent}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4 }}
          />
        ))}
      </RLineChart>
    </ResponsiveContainer>
  );
}
