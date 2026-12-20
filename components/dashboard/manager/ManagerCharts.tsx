"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthPoint } from "@/lib/dashboard";
import { formatMoney } from "@/lib/utils";

const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: "1px solid #E6E2D6",
  boxShadow: "0 12px 30px rgba(37,61,50,0.12)",
  fontSize: 12,
  padding: "8px 10px",
  color: "#252923",
};

const AXIS_TICK = { fill: "#8a8f88", fontSize: 11 };

/** Revenue received per month (derived from successful mock transactions). */
export function ManagerRevenueChart({ data }: { data: MonthPoint[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 6, bottom: 0, left: 2 }}>
          <defs>
            <linearGradient id="managerRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D69A62" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#D69A62" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#EFEBE1" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={AXIS_TICK} dy={6} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
            width={58}
            tickFormatter={(value: number) => formatMoney(value, true)}
          />
          <Tooltip
            cursor={{ stroke: "#D69A62", strokeDasharray: "4 4" }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ fontWeight: 600, marginBottom: 2 }}
            formatter={(value) => [formatMoney(Number(value)), "Revenue received"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#C88950"
            strokeWidth={2.4}
            fill="url(#managerRevenueFill)"
            dot={{ r: 3.5, fill: "#ffffff", stroke: "#C88950", strokeWidth: 2 }}
            activeDot={{ r: 5.5, fill: "#253D32", stroke: "#ffffff", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Monthly revenue columns used on the Payments & Revenue page. */
export function ManagerMonthlyBars({ data }: { data: MonthPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 4, bottom: 0, left: 2 }}>
          <CartesianGrid vertical={false} stroke="#EFEBE1" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={AXIS_TICK} dy={6} />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
            width={58}
            tickFormatter={(value: number) => formatMoney(value, true)}
          />
          <Tooltip
            cursor={{ fill: "rgba(214,154,98,0.12)" }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ fontWeight: 600, marginBottom: 2 }}
            formatter={(value) => [formatMoney(Number(value)), "Revenue received"]}
          />
          <Bar dataKey="value" fill="#D69A62" radius={[7, 7, 0, 0]} maxBarSize={34} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const PIPELINE_STEPS: { key: "confirmed" | "preparation" | "inProgress" | "completed"; label: string; color: string }[] = [
  { key: "confirmed", label: "Confirmed", color: "#253D32" },
  { key: "preparation", label: "Preparation", color: "#D69A62" },
  { key: "inProgress", label: "In Progress", color: "#b6743a" },
  { key: "completed", label: "Completed", color: "#2E8B57" },
];

/** Horizontal stage bars showing how events are spread across the pipeline. */
export function ManagerPipelineBars({
  pipeline,
}: {
  pipeline: { confirmed: number; preparation: number; inProgress: number; completed: number };
}) {
  const max = Math.max(1, ...PIPELINE_STEPS.map((step) => pipeline[step.key]));
  const total = PIPELINE_STEPS.reduce((sum, step) => sum + pipeline[step.key], 0);

  return (
    <div>
      <div className="space-y-3.5">
        {PIPELINE_STEPS.map((step) => {
          const value = pipeline[step.key];
          return (
            <div key={step.key}>
              <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#4c514b]">{step.label}</span>
                <span className="font-semibold text-[#253D32]">
                  {value} <span className="font-normal text-[#8a8f88]">event{value === 1 ? "" : "s"}</span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1EEE6]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${(value / max) * 100}%`, backgroundColor: step.color, minWidth: value > 0 ? 10 : 0 }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 border-t border-[#EFEBE1] pt-3 text-[11.5px] text-[#8a8f88]">
        {total} accepted or completed event{total === 1 ? "" : "s"} in total. Pending requests are reviewed on the
        Booking Requests page.
      </p>
    </div>
  );
}
