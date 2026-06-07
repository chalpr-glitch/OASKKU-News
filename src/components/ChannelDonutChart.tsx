/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useMemo } from "react";
import { Publication } from "../types";
import { Chart, registerables, ChartConfiguration } from "chart.js";
import { PieChart as PieIcon } from "lucide-react";

Chart.register(...registerables);

interface ChannelDonutChartProps {
  publications: Publication[];
  isDarkMode: boolean;
}

export const ChannelDonutChart: React.FC<ChannelDonutChartProps> = ({
  publications,
  isDarkMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  // Aggregate channels distribution
  const chartDataCombined = useMemo(() => {
    const counts: Record<string, number> = {};
    publications.forEach((pub) => {
      const ch = pub.channel || "ไม่ระบุ";
      counts[ch] = (counts[ch] || 0) + 1;
    });

    const list = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return list;
  }, [publications]);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = chartDataCombined.map((d) => d.name);
    const values = chartDataCombined.map((d) => d.count);

    // Dynamic brand or nice color palette
    // 1. Navy/Facebook Indigo, 2. Crimson/YouTube, 3. Light Green/Line, 4. Red/TikTok, etc.
    const colorPalette = [
      "rgba(59, 130, 246, 0.8)",  // Blue (Facebook)
      "rgba(239, 68, 68, 0.8)",   // Red (YouTube)
      "rgba(34, 197, 94, 0.8)",   // Green (LINE)
      "rgba(236, 72, 153, 0.8)",  // Pink (TikTok or Instagram)
      "rgba(245, 158, 11, 0.8)",  // Amber (Website / Other)
      "rgba(139, 92, 246, 0.8)",  // Purple 
      "rgba(99, 102, 241, 0.8)",  // Indigo
      "rgba(14, 165, 233, 0.8)",  // Sky Blue
    ];

    const borderPalette = colorPalette.map(c => c.replace("0.8", "1"));
    const textColor = isDarkMode ? "#e2e8f0" : "#334155";

    const config: any = {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: colorPalette.slice(0, labels.length),
            borderColor: isDarkMode ? "#0f172a" : "#ffffff",
            borderWidth: 2,
            hoverOffset: 12,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: textColor,
              padding: 14,
              font: {
                family: "Sarabun, Inter",
                size: 11,
              },
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: isDarkMode ? "#0f172a" : "#ffffff",
            titleColor: isDarkMode ? "#10b981" : "#111827",
            bodyColor: isDarkMode ? "#f1f5f9" : "#374151",
            borderColor: "rgba(16, 185, 129, 0.2)",
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (item) => {
                const total = item.dataset.data.reduce((a: any, b: any) => a + b, 0) as number;
                const value = item.raw as number;
                const pct = ((value / total) * 100).toFixed(1);
                return ` ${item.label}: ${value} ครั้ง (${pct}%)`;
              }
            }
          }
        },
        cutout: "60%", // inner hollow size
      }
    };

    chartInstanceRef.current = new Chart(canvasRef.current, config);

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [chartDataCombined, isDarkMode]);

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
          <PieIcon className={`h-4 w-4 ${isDarkMode ? "text-sky-400" : "text-[#003366]"}`} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isDarkMode ? "text-slate-100" : "text-blue-900"
          }`}>
            สัดส่วนช่องทางการประชาสัมพันธ์
          </h3>
        </div>
      </div>

      <div className="flex-1 relative min-h-0 w-full flex items-center justify-center">
        {chartDataCombined.length === 0 ? (
          <div className="text-center text-xs text-slate-400">
            ไม่มีข้อมูลที่สอดคล้องกับเงื่อนไข
          </div>
        ) : (
          <div className="w-full h-full p-2">
            <canvas ref={canvasRef} />
          </div>
        )}
      </div>
    </div>
  );
};
