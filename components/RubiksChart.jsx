"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
} from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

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
    <div className="grid gap-2 rounded-lg border bg-background px-3 py-2 text-xs shadow-md">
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

const chartConfig = {
  practiceSeconds: {
    label: "Personal practice",
    color: "var(--chart-2)",
  },
  competitionSeconds: {
    label: "Competition",
    color: "var(--chart-4)",
  },
};

export default function RubiksChart({ chart }) {
  const practiceChart = chart.practice ?? [];
  const competitionChart = chart.competition ?? [];
  const chartData = buildChartData(practiceChart, competitionChart);
  const hasData = practiceChart.length > 0 || competitionChart.length > 0;

  if (!hasData) {
    return (
      <Card>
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
    <Card>
      <CardHeader>
        <CardTitle>Solve-time graph</CardTitle>
        <CardDescription>
          Lower is better. Hover any point to see whose solve it was.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[320px] w-full">
          <LineChart data={chartData} margin={{ left: 12, right: 12, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="index"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `#${value}`}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => formatSolveTime(value)}
              width={72}
            />
            <ChartTooltip cursor={false} content={<CustomTooltip />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              type="monotone"
              dataKey="practiceSeconds"
              stroke="var(--color-practiceSeconds)"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="competitionSeconds"
              stroke="var(--color-competitionSeconds)"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              connectNulls
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
