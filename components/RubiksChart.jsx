"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const PRACTICE_COLOR = "#22c55e";
const COMPETITION_COLOR = "#3b82f6";

function formatSolveTime(secondsValue) {
  const minutes = Math.floor(secondsValue / 60);
  const seconds = secondsValue - minutes * 60;
  return `${minutes}:${seconds.toFixed(2).padStart(5, "0")}`;
}

function buildChartData(practiceChart, competitionChart) {
  const totalRows = Math.max(practiceChart.length, competitionChart.length, 1);

  return Array.from({ length: totalRows }, (_, index) => {
    const practice = practiceChart[index];
    const competition = competitionChart[index];

    return {
      index: index + 1,
      label:
        practice?.label ??
        competition?.label ??
        `Solve ${index + 1}`,
      practiceSeconds: practice?.seconds ?? null,
      practiceSolveTime: practice?.solveTime ?? "",
      practicePlayerName: practice?.playerName ?? "Personal practice",
      competitionSeconds: competition?.seconds ?? null,
      competitionSolveTime: competition?.solveTime ?? "",
      competitionPlayerName: competition?.playerName ?? "",
    };
  });
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0]?.payload;

  if (!point) {
    return null;
  }

  return (
    <div className="grid gap-2 rounded-lg border border-border/70 bg-background px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-foreground">{point.label}</p>
      {point.practiceSeconds !== null ? (
        <div className="grid gap-1">
          <p className="text-muted-foreground">Personal practice</p>
          <p className="font-medium text-foreground">{point.practiceSolveTime}</p>
        </div>
      ) : null}
      {point.competitionSeconds !== null ? (
        <div className="grid gap-1">
          <p className="text-muted-foreground">
            {point.competitionPlayerName || "Competition"}
          </p>
          <p className="font-medium text-foreground">{point.competitionSolveTime}</p>
        </div>
      ) : null}
    </div>
  );
}

export default function RubiksChart({ chart }) {
  const practiceChart = chart.practice ?? [];
  const competitionChart = chart.competition ?? [];
  const chartData = buildChartData(practiceChart, competitionChart);
  const hasData = chartData.length > 0;

  if (!hasData) {
    return (
      <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>No solves yet</CardTitle>
          <CardDescription>
            Add practice notes and the solve-time graph will appear here.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-border/70 bg-background/90">
        <CardHeader>
          <CardTitle>Solve-time graph</CardTitle>
          <CardDescription>
          Lower is better. Hover any point to see whose solve it was.
          </CardDescription>
        </CardHeader>
      <CardContent>
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ left: 8, right: 8, top: 4, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis
                dataKey="index"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
                stroke="hsl(var(--muted-foreground))"
                tickFormatter={(value) => `#${value}`}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => formatSolveTime(value)}
                width={72}
                stroke="hsl(var(--muted-foreground))"
              />
              <Tooltip cursor={false} content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="practiceSeconds"
                name="Personal practice"
                stroke={PRACTICE_COLOR}
                strokeWidth={2}
                dot={{ r: 5, fill: PRACTICE_COLOR, stroke: PRACTICE_COLOR }}
                activeDot={{ r: 7, fill: PRACTICE_COLOR, stroke: PRACTICE_COLOR }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="competitionSeconds"
                name="Competition"
                stroke={COMPETITION_COLOR}
                strokeWidth={2}
                dot={{ r: 5, fill: COMPETITION_COLOR, stroke: COMPETITION_COLOR }}
                activeDot={{ r: 7, fill: COMPETITION_COLOR, stroke: COMPETITION_COLOR }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
