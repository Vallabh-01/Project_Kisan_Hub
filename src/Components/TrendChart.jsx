import { useId } from "react";
import { AreaChart, Area, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { rupees } from "../utils/hubData";

export default function TrendChart({ data, temperature = false }) {
  const gradient = useId().replace(/:/g, "");
  const format = temperature ? value => value + "°C" : rupees;
  const stroke = temperature ? "#ba6a13" : "#187555";
  return (
    <div className="trend-chart" role="img" aria-label={data.map(d => d.date + " " + format(d.value)).join(", ")}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, bottom: 0, left: 0, right: 20 }}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.2} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#dae5dc" />
          <XAxis dataKey="date" tickMargin={9} axisLine={false} tickLine={false} minTickGap={16} />
          <YAxis domain={["auto", "auto"]} tickFormatter={format} width={temperature ? 44 : 58} tickLine={false} axisLine={false} />
          <Tooltip formatter={value => [format(value), temperature ? "High" : "Price"]} />
          <Area dataKey="value" type="monotone" stroke={stroke} strokeWidth={2.5}
            fill={`url(#${gradient})`} dot={{ r: 3.5, fill: "white", strokeWidth: 2 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
