/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useMemo } from "react";
import { Publication } from "../types";
import { Chart, registerables, ChartConfiguration } from "chart.js";
import { TrendingUp } from "lucide-react";

Chart.register(...registerables);

interface TimelineLineChartProps {
  publications: Publication[];
  isDarkMode: boolean;
}

export const TimelineLineChart: React.FC<TimelineLineChartProps> = ({
  publications,
  isDarkMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  // Group publication history chronologically
  const sortedTimeline = useMemo(() => {
    const buckets: Record<string, { count: number; sortKey: number; name: string }> = {};

    publications.forEach((pub) => {
      if (!pub.parsedDate || !pub.yearNum || pub.monthNum === null) return;

      const year = pub.yearNum;
      const month = pub.monthNum; // 0-based
      const key = `${year}-${String(month + 1).padStart(2, "0")}`; // YYYY-MM
      
      const thaiMonths = [
        "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
        "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
      ];

      const labelName = `${thaiMonths[month]} ${year}`; // e.g. "มิ.ย. 2026"
      const sortKeyValue = year * 100 + month;

      if (!buckets[key]) {
        buckets[key] = {
          count: 0,
          sortKey: sortKeyValue,
          name: labelName,
        };
      }
      buckets[key].count += 1;
    });

    // Sort ascending by chronological sortKey
    return Object.values(buckets).sort((a, b) => a.sortKey - b.sortKey);
  }, [publications]);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = sortedTimeline.map((d) => d.name);
    const values = sortedTimeline.map((d) => d.count);

    const textColor = isDarkMode ? "#e2e8f0" : "#334155";
    const gridColor = isDarkMode ? "rgba(71, 85, 105, 0.2)" : "rgba(226, 232, 240, 0.8)";
    const lineColor = "rgba(16, 185, 129, 1)"; // Emerald
    const areaColor = isDarkMode ? "rgba(16, 185, 129, 0.15)" : "rgba(16, 185, 129, 0.1)";

    const config: ChartConfiguration = {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "จำนวนบทความเผยแพร่ต่อเดือน",
            data: values,
            borderColor: lineColor,
            backgroundColor: areaColor,
            borderWidth: 3.5,
            fill: true,
            tension: 0.35, // Smooth Bezier curve
            pointBackgroundColor: lineColor,
            pointBorderColor: isDarkMode ? "#0f172a" : "#ffffff",
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: isDarkMode ? "#0f172a" : "#ffffff",
            titleColor: isDarkMode ? "#10b981" : "#111827",
            bodyColor: isDarkMode ? "#f1f5f9" : "#374151",
            borderColor: "rgba(16, 185, 129, 0.3)",
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (item) => ` ผลงานเผยแพร่: ${item.formattedValue} รายการ`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: textColor,
              font: {
                family: "Sarabun, Inter",
                size: 11,
              },
            },
            grid: {
              display: false,
            },
          },
          y: {
            ticks: {
              color: textColor,
              font: {
                family: "Inter",
                size: 11,
              },
              precision: 0,
            },
            grid: {
              color: gridColor,
            },
            beginAtZero: true,
          },
        },
      },
    };

    chartInstanceRef.current = new Chart(canvasRef.current, config);

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [sortedTimeline, isDarkMode]);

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
          <TrendingUp className={`h-4 w-4 ${isDarkMode ? "text-emerald-450 animate-pulse" : "text-[#003366]"}`} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isDarkMode ? "text-slate-100" : "text-blue-900"
          }`}>
            กราฟแนวโน้มการเผยแพร่ความรู้ (Timeline Trend)
          </h3>
        </div>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Monthly Trend</span>
      </div>

      <div className="flex-1 relative min-h-0 w-full">
        {sortedTimeline.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
            ไม่มีแนวโน้มข้อมูลไทม์ไลน์ที่รองรับ
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>
    </div>
  );
};
