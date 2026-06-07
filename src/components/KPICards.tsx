/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { DashboardMetrics } from "../types";
import { FileText, Languages, Share2, Globe, Sparkles } from "lucide-react";

interface KPICardsProps {
  metrics: DashboardMetrics;
  isDarkMode: boolean;
}

export const KPICards: React.FC<KPICardsProps> = ({ metrics, isDarkMode }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* CARD 1: Total Publications */}
      <div 
        className={`rounded-xl border p-5 transition-all duration-300 ${
          isDarkMode 
            ? "bg-[#0b1329] border-slate-800 text-slate-100 shadow-xl shadow-slate-950/25" 
            : "bg-white border-slate-100 text-slate-800 shadow-sm"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              รายการประชาสัมพันธ์ทั้งหมด
            </p>
            <h3 className={`text-3xl font-extrabold tracking-tight mt-1 font-mono ${
              isDarkMode ? "text-emerald-400" : "text-emerald-600"
            }`}>
              {metrics.totalPublications.toLocaleString()}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-emerald-500" /> ดึงสดตรงจากระบบ Google Sheet
            </p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500">
            <FileText className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* CARD 2: Language Versions Balance */}
      <div 
        className={`rounded-xl border p-5 transition-all duration-300 ${
          isDarkMode 
            ? "bg-[#0b1329] border-slate-800 text-slate-100 shadow-xl shadow-slate-950/25" 
            : "bg-white border-slate-100 text-slate-800 shadow-sm"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              สัดส่วนภาษาเอกสาร (Languages)
            </p>
            <div className="flex items-baseline gap-4 mt-2">
              <div className="flex flex-col">
                <span className={`text-xl font-bold font-mono ${isDarkMode ? "text-sky-300" : "text-sky-600"}`}>
                  {metrics.totalThai}
                </span>
                <span className="text-[9/px] text-slate-400 font-bold uppercase tracking-wider">ไทย (TH)</span>
              </div>
              <div className="border-l border-slate-200 dark:border-slate-700/70 h-7 self-center" />
              <div className="flex flex-col">
                <span className={`text-xl font-bold font-mono ${isDarkMode ? "text-amber-400" : "text-amber-600"}`}>
                  {metrics.totalEnglish}
                </span>
                <span className="text-[9/px] text-slate-400 font-bold uppercase tracking-wider">อังกฤษ (EN)</span>
              </div>
              {metrics.totalOtherOrBilingual > 0 && (
                <>
                  <div className="border-l border-slate-200 dark:border-slate-700/70 h-7 self-center" />
                  <div className="flex flex-col">
                    <span className={`text-xl font-bold font-mono ${isDarkMode ? "text-purple-400" : "text-purple-600"}`}>
                      {metrics.totalOtherOrBilingual}
                    </span>
                    <span className="text-[9/px] text-slate-400 font-bold uppercase tracking-wider">ทวิภาษา / อื่นๆ</span>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-sky-500/10 text-sky-500">
            <Languages className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* CARD 3: Active Channels Count */}
      <div 
        className={`rounded-xl border p-5 transition-all duration-300 ${
          isDarkMode 
            ? "bg-[#0b1329] border-slate-800 text-slate-100 shadow-xl shadow-slate-950/25" 
            : "bg-white border-slate-100 text-slate-800 shadow-sm"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              ช่องทางการเผยแพร่ที่ใช้งาน
            </p>
            <h3 className={`text-3xl font-extrabold tracking-tight mt-1 font-mono ${
              isDarkMode ? "text-amber-400" : "text-amber-600"
            }`}>
              {metrics.activeChannelsCount.toLocaleString()}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <Globe className="h-3 w-3 text-amber-500" /> แพลตฟอร์มโซเชียลมีเดีย
            </p>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/10 text-amber-500">
            <Share2 className="h-5 w-5" />
          </div>
        </div>
      </div>
    </div>
  );
};
