"use client";

import { useState } from "react";

function getXPosition(index, totalPoints, width) {
  if (totalPoints <= 1) {
    return width / 2;
  }

  return (index / (totalPoints - 1)) * width;
}

function buildPath(points, width, height, minSeconds, maxSeconds) {
  if (points.length === 0) {
    return "";
  }

  const range = Math.max(maxSeconds - minSeconds, 1);

  return points
    .map((point, index) => {
      const x = getXPosition(index, points.length, width);
      const y = height - ((point.seconds - minSeconds) / range) * height;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function formatSolveTime(secondsValue) {
  const minutes = Math.floor(secondsValue / 60);
  const seconds = secondsValue - minutes * 60;
  return `${minutes}:${seconds.toFixed(2).padStart(5, "0")}`;
}

function formatMetaLabel(point) {
  if (point.series === "practice") {
    return "Personal practice";
  }

  return point.playerName || point.title || "Competition solve";
}

export default function RubiksChart({ chart }) {
  const [activePointKey, setActivePointKey] = useState("");
  const practiceChart = chart.practice ?? [];
  const competitionChart = chart.competition ?? [];
  const allPoints = [...practiceChart, ...competitionChart];
  const keyedPoints = [
    ...practiceChart.map((point, index) => ({
      key: `practice-${point.title}-${index}`,
      point,
    })),
    ...competitionChart.map((point, index) => ({
      key: `competition-${point.title}-${index}`,
      point,
    })),
  ];

  if (allPoints.length === 0) {
    return (
      <div className="rounded-[2rem] border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold text-stone-900">No solves yet</h2>
        <p className="mt-2 text-stone-600">
          Add practice notes and the solve-time graph will appear here.
        </p>
      </div>
    );
  }

  const width = 920;
  const height = 320;
  const leftPadding = 76;
  const rightPadding = 28;
  const topPadding = 24;
  const bottomPadding = 56;
  const plotWidth = width - leftPadding - rightPadding;
  const plotHeight = height - topPadding - bottomPadding;
  const secondsValues = allPoints.map((point) => point.seconds);
  const minSeconds = Math.min(...secondsValues);
  const maxSeconds = Math.max(...secondsValues);
  const paddedMinSeconds = Math.max(0, minSeconds - 10);
  const paddedMaxSeconds = maxSeconds + 10;
  const yTicks = [
    paddedMinSeconds,
    paddedMinSeconds + (paddedMaxSeconds - paddedMinSeconds) / 2,
    paddedMaxSeconds,
  ];
  const xTickCount = Math.max(practiceChart.length, competitionChart.length, 1);
  const xTicks = Array.from({ length: xTickCount }, (_, index) => index);
  const practicePath = buildPath(
    practiceChart,
    plotWidth,
    plotHeight,
    paddedMinSeconds,
    paddedMaxSeconds,
  );
  const competitionPath = buildPath(
    competitionChart,
    plotWidth,
    plotHeight,
    paddedMinSeconds,
    paddedMaxSeconds,
  );
  const activePoint =
    keyedPoints.find((entry) => entry.key === activePointKey)?.point ?? null;

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/75 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Solve-time graph
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Lower is better. Hover a point to see who recorded that solve.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-stone-500">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            Personal practice
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-blue-600" />
            Competition
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-stone-100/80 px-4 py-3 text-sm text-stone-700">
        {activePoint ? (
          <span>
            <span className="font-semibold text-stone-950">
              {formatMetaLabel(activePoint)}
            </span>{" "}
            • {activePoint.solveTime}
            {activePoint.label ? ` • ${activePoint.label}` : ""}
          </span>
        ) : (
          <span>Hover over any point to inspect the solve.</span>
        )}
      </div>

      <div className="mt-6 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[20rem] min-w-[44rem] w-full"
          role="img"
          aria-label="Rubik's cube solve times graph"
        >
          <g transform={`translate(${leftPadding}, ${topPadding})`}>
            {xTicks.map((tick) => {
              const x = getXPosition(tick, xTickCount, plotWidth);

              return (
                <line
                  key={`x-grid-${tick}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={plotHeight}
                  stroke="rgba(120,113,108,0.1)"
                />
              );
            })}

            {yTicks.map((tick) => {
              const range = Math.max(paddedMaxSeconds - paddedMinSeconds, 1);
              const y = plotHeight - ((tick - paddedMinSeconds) / range) * plotHeight;

              return (
                <g key={`y-${tick}`}>
                  <line
                    x1="0"
                    y1={y}
                    x2={plotWidth}
                    y2={y}
                    stroke="rgba(120,113,108,0.18)"
                    strokeDasharray="4 6"
                  />
                  <text
                    x="-12"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fill="#78716c"
                  >
                    {formatSolveTime(tick)}
                  </text>
                </g>
              );
            })}

            {practicePath ? (
              <path
                d={practicePath}
                fill="none"
                stroke="#059669"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            {competitionPath ? (
              <path
                d={competitionPath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            {[
              { key: "practice", points: practiceChart, fill: "#10b981" },
              { key: "competition", points: competitionChart, fill: "#2563eb" },
            ].map((series) =>
              series.points.map((point, index) => {
                const range = Math.max(paddedMaxSeconds - paddedMinSeconds, 1);
                const x = getXPosition(index, series.points.length, plotWidth);
                const y =
                  plotHeight -
                  ((point.seconds - paddedMinSeconds) / range) * plotHeight;
                const key = `${series.key}-${point.title}-${index}`;
                const isActive = activePointKey === key;

                return (
                  <g
                    key={key}
                    onMouseEnter={() => setActivePointKey(key)}
                    onMouseLeave={() => setActivePointKey("")}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isActive ? "8" : "6"}
                      fill={series.fill}
                      stroke="white"
                      strokeWidth="2"
                      className="cursor-pointer transition-all"
                    />
                    <title>{`${formatMetaLabel(point)} • ${point.solveTime}`}</title>
                  </g>
                );
              }),
            )}

            {xTicks.map((tick) => {
              const x = getXPosition(tick, xTickCount, plotWidth);
              const label =
                practiceChart[tick]?.label ??
                competitionChart[tick]?.label ??
                `Solve ${tick + 1}`;

              return (
                <text
                  key={`axis-${tick}`}
                  x={x}
                  y={plotHeight + 24}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#78716c"
                >
                  {label}
                </text>
              );
            })}
          </g>
        </svg>
      </div>
    </section>
  );
}
