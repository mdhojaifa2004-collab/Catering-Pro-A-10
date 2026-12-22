"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthPoint, StatusSlice } from "@/lib/dashboard";
import { formatMoney } from "@/lib/utils";

export const BOOKING_STATUS_COLORS: Record<string, string> = {
  pending: "#D98A1F",
  confirmed: "#5269B0",
  preparation: "#8C9BE0",
  in_progress: "#202A44",
  completed: "#1F9D6B",
  rejected: "#D0443B",
  cancelled: "#A7B0C2",
};

const TOOLTIP_STYLE = {
  borderRadius: 8,
  border: "1px solid #E4E8F0",
  boxShadow: "0 12px 30px rgba(32,42,68,0.12)",
  fontSize: 12,
  padding: "8px 10px",
  color: "#20263A",
};

const AXIS_TICK = { fill: "#7a8499", fontSize: 11 };

/** Bookings created per month (derived from live workspace data). */
export function BookingBarChart({ data }: { data: MonthPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -22 }}>
          <CartesianGrid vertical={false} stroke="#EDF0F6" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={AXIS_TICK} dy={6} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={AXIS_TICK} width={44} />
          <Tooltip
            cursor={{ fill: "rgba(82,105,176,0.07)" }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ fontWeight: 600, marginBottom: 2 }}
            formatter={(value) => [Number(value), "Bookings created"]}
          />
          <Bar dataKey="value" fill="#5269B0" radius={[4, 4, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Successful payment volume per month (derived from live workspace data). */
export function RevenueAreaChart({ data }: { data: MonthPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 6, bottom: 0, left: 2 }}>
          <defs>
            <linearGradient id="adminRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5269B0" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#5269B0" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#EDF0F6" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={AXIS_TICK} dy={6} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
            width={58}
            tickFormatter={(value: number) => formatMoney(value, true)}
          />
          <Tooltip
            cursor={{ stroke: "#5269B0", strokeDasharray: "4 4" }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ fontWeight: 600, marginBottom: 2 }}
            formatter={(value) => [formatMoney(Number(value)), "Revenue received"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#5269B0"
            strokeWidth={2.2}
            fill="url(#adminRevenueFill)"
            dot={{ r: 3, fill: "#ffffff", stroke: "#5269B0", strokeWidth: 2 }}
            activeDot={{ r: 5, fill: "#5269B0", stroke: "#ffffff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Donut chart + legend for booking status distribution. */
export function StatusDonut({ data }: { data: StatusSlice[] }) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0);
  const visible = data.filter((slice) => slice.value > 0);

  if (total === 0) {
    return <p className="py-10 text-center text-[12.5px] text-[#6B7488]">No bookings have been recorded yet.</p>;
  }

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-[172px] w-[172px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="value"
              nameKey="label"
              innerRadius={54}
              outerRadius={80}
              paddingAngle={2}
              stroke="#ffffff"
              strokeWidth={2}
            >
              {visible.map((slice) => (
                <Cell key={slice.key} fill={BOOKING_STATUS_COLORS[slice.key] ?? "#A7B0C2"} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, name) => [`${Number(value)} booking${Number(value) === 1 ? "" : "s"}`, String(name)]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[22px] font-bold leading-none text-[#20263A]">{total}</span>
          <span className="mt-1 text-[10.5px] font-medium uppercase tracking-wide text-[#7a8499]">Bookings</span>
        </div>
      </div>

      <ul className="grid w-full flex-1 gap-x-4 gap-y-2 sm:grid-cols-1">
        {data.map((slice) => (
          <li key={slice.key} className="flex items-center justify-between gap-3 text-[12px]">
            <span className="flex items-center gap-2 text-[#4b5466]">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: BOOKING_STATUS_COLORS[slice.key] ?? "#A7B0C2" }}
              />
              {slice.label}
            </span>
            <span className="font-semibold text-[#20263A]">{slice.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
