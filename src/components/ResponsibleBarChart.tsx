/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useMemo } from "react";
import { Publication } from "../types";
import { Chart, registerables, ChartConfiguration } from "chart.js";
import { BarChart3 } from "lucide-react";

Chart.register(...registerables);

interface ResponsibleBarChartProps {
  publications: Publication[];
  isDarkMode: boolean;
}

export const ResponsibleBarChart: React.FC<ResponsibleBarChartProps> = ({
  publications,
  isDarkMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  // Compute aggregated publications count by responsible staff
  const sortedData = useMemo(() => {
    const counts: Record<string, number> = {};
    publications.forEach((pub) => {
      const name = pub.responsible || "ไม่ระบุ";
      counts[name] = (counts[name] || 0) + 1;
    });

    // Convert to list & sort descending
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Show top 10 for absolute clarity
  }, [publications]);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = sortedData.map((d) => d.name);
    const values = sortedData.map((d) => d.count);

    // Color theme overrides
    const textColor = isDarkMode ? "#e2e8f0" : "#334155";
    const gridColor = isDarkMode ? "rgba(71, 85, 105, 0.2)" : "rgba(226, 232, 240, 0.8)";
    const hoverColor = "rgba(16, 185, 129, 1)"; // Emerald-500
    const primaryBgColor = isDarkMode ? "rgba(16, 185, 129, 0.75)" : "rgba(16, 185, 129, 0.8)";

    const config: ChartConfiguration = {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "ผลงานเผยแพร่ (ครั้ง)",
            data: values,
            backgroundColor: primaryBgColor,
            borderColor: "rgba(16, 185, 129, 1)",
            borderWidth: 1,
            borderRadius: 6,
            hoverBackgroundColor: hoverColor,
            barThickness: 18,
          },
        ],
      },
      options: {
        indexAxis: "y", // Horizontal bars for names so they are highly readable!
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false, // Clean look, label in y-axis is clear
          },
          tooltip: {
            backgroundColor: isDarkMode ? "#0f172a" : "#ffffff",
            titleColor: isDarkMode ? "#10b981" : "#111827",
            bodyColor: isDarkMode ? "#f1f5f9" : "#374151",
            borderColor: "rgba(16, 185, 129, 0.3)",
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (item) => ` เผยแพร่แล้ว: ${item.formattedValue} ครั้ง`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColor,
              font: {
                family: "Inter, Sarabun",
                size: 11,
              },
              precision: 0, // only integers
            },
            grid: {
              color: gridColor,
            },
          },
          y: {
            ticks: {
              color: textColor,
              font: {
                family: "Sarabun, Inter",
                size: 11,
              },
            },
            grid: {
              display: false, // hide vertical lines for horizontal bars
            },
          },
        },
      },
    };

    chartInstanceRef.current = new Chart(canvasRef.current, config);

    // Dynamic clean up
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [sortedData, isDarkMode]);

  return (
    <div
      className={`rounded-xl border p-4 transition-all duration-300 h-80 flex flex-col ${
        isDarkMode
          ? "bg-[#0b1329] border-slate-800 text-slate-100 shadow-xl"
          : "bg-white border-slate-100 text-slate-800 shadow-sm"
      }`}
    >
      <div className={`flex items-center gap-2 mb-3 justify-between border-b pb-2 ${
        isDarkMode ? "border-slate-800/80" : "border-slate-100"
      }`}>
        <div className="flex items-center gap-1.5">
          <BarChart3 className={`h-4 w-4 ${isDarkMode ? "text-emerald-400" : "text-[#003366]"}`} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isDarkMode ? "text-slate-100" : "text-blue-900"
          }`}>
            ผลงานบุคลากรรายบุคคล (Staff Performance)
          </h3>
        </div>
        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Top 10 Staff</span>
      </div>

      <div className="flex-1 relative min-h-0 w-full">
        {sortedData.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
            ไม่มีข้อมูลที่สอดคล้องกับเงื่อนไข
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>
    </div>
  );
};
