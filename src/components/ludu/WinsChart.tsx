import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["var(--ludu-gold)", "var(--ludu-green)", "var(--ludu-blue)", "var(--ludu-red)", "var(--chart-5)", "var(--chart-6)"];

/** Loaded only when the Insights tab opens, so the chart code does not slow the first screen. */
export default function WinsChart({
  data,
  players,
}: {
  data: Record<string, string | number>[];
  players: { id: string; name: string }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} aria-label="First place wins chart" margin={{ top: 8, right: 12, bottom: 8, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fontWeight: 500, fill: "var(--muted-foreground)" }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fontWeight: 500, fill: "var(--muted-foreground)" }}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{ borderRadius: "16px", border: "1px solid var(--border)", boxShadow: "var(--shadow-chart)", fontWeight: "bold", backgroundColor: "var(--card)", color: "var(--foreground)" }}
        />
        {players.map((player, idx) => (
          <Line
            key={player.id}
            type="monotone"
            dataKey={player.name}
            stroke={COLORS[idx % COLORS.length] ?? "var(--ludu-gold)"}
            strokeWidth={3}
            dot={{ r: 3, strokeWidth: 2, fill: "var(--card)" }}
            isAnimationActive={false}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
