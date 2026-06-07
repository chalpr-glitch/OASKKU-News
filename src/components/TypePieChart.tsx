/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useMemo } from "react";
import { Publication } from "../types";
import { Chart, registerables, ChartConfiguration } from "chart.js";
import { Layers } from "lucide-react";

Chart.register(...registerables);

interface TypePieChartProps {
  publications: Publication[];
  isDarkMode: boolean;
}

export const TypePieChart: React.FC<TypePieChartProps> = ({
  publications,
  isDarkMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  // Aggregate publications by 'type' (ประเภท)
  const sortedTypes = useMemo(() => {
    const counts: Record<string, number> = {};
    publications.forEach((pub) => {
      const typeStr = pub.type || "ทั่วไป";
      counts[typeStr] = (counts[typeStr] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [publications]);

  useEffect(() => {
    if (!canvasRef.current) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = sortedTypes.map((d) => d.name);
    const values = sortedTypes.map((d) => d.count);

    // Warm professional colors
    const colorPalette = [
      "rgba(16, 185, 129, 0.75)", // Emerald
      "rgba(14, 165, 233, 0.75)",  // Sky
      "rgba(245, 158, 11, 0.75)",  // Amber (Orange)
      "rgba(139, 92, 246, 0.75)",  // Purple
      "rgba(244, 63, 94, 0.75)",   // Rose
      "rgba(100, 116, 139, 0.75)", // Slate
      "rgba(20, 184, 166, 0.75)",  // Teal
      "rgba(236, 72, 153, 0.75)",  // Pink
    ];

    const textColor = isDarkMode ? "#e2e8f0" : "#334155";

    const config: ChartConfiguration = {
      type: "pie",
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: colorPalette.slice(0, labels.length),
            borderColor: isDarkMode ? "#0f172a" : "#ffffff",
            borderWidth: 2,
            hoverOffset: 10,
          },
        ],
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
                return ` ${item.label}: ${value} รายการ (${pct}%)`;
              },
            },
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
  }, [sortedTypes, isDarkMode]);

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
          <Layers className={`h-4 w-4 ${isDarkMode ? "text-emerald-400" : "text-[#003366]"}`} />
          <h3 className={`text-xs font-bold uppercase tracking-wider ${
            isDarkMode ? "text-slate-100" : "text-blue-900"
          }`}>
            สัดส่วนตามประเภทงานเผยแพร่ (Publication Types)
          </h3>
        </div>
      </div>

      <div className="flex-1 relative min-h-0 w-full flex items-center justify-center">
        {sortedTypes.length === 0 ? (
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
