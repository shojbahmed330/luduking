import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = ["#F5B301", "#2E9E4D", "#2D6CDF", "#E14545", "#8B5CF6", "#EC4899"];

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
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.08)" />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }}
          dy={10}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.4)", fontWeight: "bold", backgroundColor: "var(--card)", color: "var(--foreground)" }}
        />
        {players.map((player, idx) => (
          <Line
            key={player.id}
            type="monotone"
            dataKey={player.name}
            stroke={COLORS[idx % 6] || "#000"}
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
