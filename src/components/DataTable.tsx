/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { Publication } from "../types";
import { ExternalLink, ChevronLeft, ChevronRight, CornerDownRight, Newspaper } from "lucide-react";

interface DataTableProps {
  publications: Publication[];
  searchQuery: string;
  isDarkMode: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
  publications,
  searchQuery,
  isDarkMode,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Automatically reset to page 1 if the dataset changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [publications]);

  const totalPages = Math.ceil(publications.length / itemsPerPage) || 1;

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return publications.slice(startIndex, startIndex + itemsPerPage);
  }, [publications, currentPage]);

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  /**
   * Safe and fast highlighter of search text inside Thai strings
   */
  const highlightText = (text: string, search: string) => {
    if (!search || !search.trim()) return <span>{text}</span>;
    
    const escapedSearch = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"); // Escape regex characters
    const regex = new RegExp(`(${escapedSearch})`, "gi");
    const parts = text.split(regex);

    return (
      <span>
        {parts.map((part, index) =>
          regex.test(part) ? (
            <mark 
              key={index} 
              className="bg-emerald-500/35 text-inherit font-semibold py-0.5 px-1 rounded-sm border-b border-emerald-500/50"
            >
              {part}
            </mark>
          ) : (
            <span key={index}>{part}</span>
          )
        )}
      </span>
    );
  };

  return (
    <div
      className={`rounded-xl border transition-all duration-300 overflow-hidden flex flex-col ${
        isDarkMode
          ? "bg-[#0b1329] border-slate-800 text-slate-100 shadow-xl"
          : "bg-white border-slate-100 text-slate-800 shadow-sm"
      }`}
    >
      {/* Header control */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border-b gap-3 ${
        isDarkMode ? "border-slate-800/80" : "border-slate-100"
      }`}>
        <div className="flex items-center gap-2">
          <Newspaper className={`h-4 w-4 ${isDarkMode ? "text-emerald-400" : "text-[#003366]"}`} />
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-wider ${
              isDarkMode ? "text-slate-100" : "text-blue-900"
            }`}>
              รายการประชาสัมพันธ์ (Publications Grid)
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              แสดงข้อมูลล่าสุดและผลลัพธ์จัดเรียงตามลำดับวันที่ล่าสุด
            </p>
          </div>
        </div>
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
          isDarkMode ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800/20" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
        }`}>
          สอดคล้อง {publications.length} รายการ
        </span>
      </div>

      {/* Main Table Content */}
      <div className="flex-1 overflow-x-auto min-h-[300px]">
        {publications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center text-slate-400 space-y-2">
            <CornerDownRight className="h-8 w-8 text-slate-300 stroke-[1.5]" />
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">ไม่พบผลลัพธ์ที่ตรงตามระบบคัดกรอง</p>
            <p className="text-[10px] text-slate-400">โปรดลองล้างหรือปรับแต่งชุดประจุตัวกรองด้านซ้ายมือ</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className={`border-b text-[10px] font-bold uppercase tracking-widest text-slate-400 select-none ${
                isDarkMode ? "bg-[#080d1d] border-slate-800/80" : "bg-slate-50/70 border-slate-100"
              }`}>
                <th className="py-3 px-4 w-[11%]">วันที่ (Date)</th>
                <th className="py-3 px-4 w-[49%]">เนื้อหา / หัวข้อประชาสัมพันธ์ (Content Details)</th>
                <th className="py-3 px-4 w-[20%]">ช่องทางเผยแพร่ (Channel)</th>
                <th className="py-3 px-4 w-[20%]">ผู้รับผิดชอบ (Responsible)</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? "divide-slate-800/40" : "divide-slate-100"}`}>
              {paginatedData.map((pub, idx) => {
                const hasLink = !!pub.link && pub.link.startsWith("http");
                
                return (
                  <tr
                    key={`${pub.id}-${idx}`}
                    className={`text-xs transition-colors ${
                      isDarkMode 
                        ? "hover:bg-[#121c38]/40" 
                        : "hover:bg-slate-50/40"
                    }`}
                  >
                    {/* Date */}
                    <td className="py-3 px-4 align-top whitespace-nowrap text-[11px] font-mono font-medium text-slate-400">
                      {pub.dateStr || "ไม่มีวันที่"}
                    </td>

                    {/* Content / Headline */}
                    <td className="py-3 px-4 align-top">
                      {hasLink ? (
                        <a
                          href={pub.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-1.5 text-sky-600 hover:text-sky-500 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold leading-relaxed"
                          title="เปิดลิงก์ประชาสัมพันธ์ต้นฉบับในแท็บใหม่"
                        >
                          <span className="group-hover:underline">
                            {highlightText(pub.content, searchQuery)}
                          </span>
                          <ExternalLink className="h-3 w-3 flex-shrink-0 mt-0.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                        </a>
                      ) : (
                        <span className="leading-relaxed font-normal text-slate-700 dark:text-slate-300">
                          {highlightText(pub.content, searchQuery)}
                        </span>
                      )}
                      
                      {/* Supplemental tags: Department and Type */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${
                          isDarkMode 
                            ? "bg-[#14203e]/80 text-[#8ba5e3] border-[#1f2e54]/50" 
                            : "bg-slate-50 text-slate-500 border-slate-200"
                        }`}>
                          {pub.department}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${
                          isDarkMode 
                            ? "bg-slate-900/50 text-[#10b981] border-slate-800" 
                            : "bg-emerald-50 text-emerald-600 border-emerald-100"
                        }`}>
                          {pub.type}
                        </span>
                        {pub.version && pub.version !== "TH" && (
                          <span className="text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-amber-500/5 text-amber-600 border border-amber-500/10">
                            {pub.version} (Version)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Channel */}
                    <td className="py-3 px-4 align-top">
                      <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                        pub.channel?.toLowerCase().includes("face")
                          ? "bg-blue-500/10 text-blue-600"
                          : pub.channel?.toLowerCase().includes("you")
                          ? "bg-red-500/10 text-red-650"
                          : pub.channel?.toLowerCase().includes("line")
                          ? "bg-green-500/10 text-green-650"
                          : isDarkMode
                          ? "bg-[#14203e] text-slate-350"
                          : "bg-slate-50 text-slate-650 border border-slate-200"
                      }`}>
                        {pub.channel || "ไม่ระบุ"}
                      </span>
                    </td>

                    {/* Responsible */}
                    <td className="py-3 px-4 align-top">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{pub.responsible || "หน่วยงานหลัก"}</span>
                        <span className="text-[9px] text-slate-400 mt-0.5">กองงานประชาสัมพันธ์</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Controls */}
      {publications.length > 0 && (
        <div className={`flex flex-col sm:flex-row items-center justify-between p-3 border-t gap-3 text-[11px] ${
          isDarkMode ? "bg-[#080d1d] border-slate-800" : "bg-slate-50/50 border-slate-100"
        }`}>
          <div className="text-slate-400 font-semibold tracking-wide uppercase text-[10px]">
            แถวที่ <span className="font-mono text-slate-700 dark:text-slate-200">{(currentPage - 1) * itemsPerPage + 1}</span> ถึง{" "}
            <span className="font-mono text-slate-700 dark:text-slate-200">
              {Math.min(currentPage * itemsPerPage, publications.length)}
            </span>{" "}
            ของทั้งหมด <span className="font-mono text-emerald-600 font-bold">{publications.length}</span> แถว
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className={`p-1.5 rounded border transition-all ${
                currentPage === 1
                  ? "opacity-30 cursor-not-allowed border-transparent text-slate-400"
                  : isDarkMode
                  ? "border-[#1f2e54] text-slate-200 hover:bg-[#14203e]"
                  : "border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = i + 1;
                if (currentPage > 3 && totalPages > 5) {
                  pageNum = currentPage - 3 + i;
                  if (pageNum + (4 - i) > totalPages) {
                    pageNum = totalPages - 4 + i;
                  }
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`h-7 w-7 rounded text-[10px] font-mono font-bold transition-all ${
                      currentPage === pageNum
                        ? "bg-[#10b981] text-white shadow-sm"
                        : isDarkMode
                        ? "text-slate-450 hover:text-slate-100 hover:bg-[#14203e]"
                        : "text-slate-650 hover:text-slate-900 hover:bg-slate-100 border border-slate-200"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`p-1.5 rounded border transition-all ${
                currentPage === totalPages
                  ? "opacity-30 cursor-not-allowed border-transparent text-slate-400"
                  : isDarkMode
                  ? "border-[#1f2e54] text-slate-200 hover:bg-[#14203e]"
                  : "border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
