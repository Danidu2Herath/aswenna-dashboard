import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useThemeColors } from '@/lib/useThemeColors';

export interface Slice {
  name: string;
  value: number;
}

export function DonutChart({ data, height = 200 }: { data: Slice[]; height?: number }) {
  const c = useThemeColors();
  const palette = [c.accent, c.tertiary, c.warning, c.danger, c.textSoft];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="86%" paddingAngle={2} stroke="none">
          {data.map((_, i) => (
            <Cell key={i} fill={palette[i % palette.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: c.surface,
            border: `1px solid ${c.cardLine}`,
            borderRadius: 12,
            color: c.text,
            fontSize: 12,
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
