/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Publication } from "../types";
import { 
  Filter, 
  Calendar, 
  Search, 
  User, 
  Layers, 
  Network, 
  Activity, 
  XCircle,
  ChevronDown
} from "lucide-react";

interface SidebarFiltersProps {
  publications: Publication[];
  selectedChannel: string;
  setSelectedChannel: (val: string) => void;
  selectedDepartment: string;
  setSelectedDepartment: (val: string) => void;
  selectedType: string;
  setSelectedType: (val: string) => void;
  selectedResponsible: string;
  setSelectedResponsible: (val: string) => void;
  startDateStr: string;
  setStartDateStr: (val: string) => void;
  endDateStr: string;
  setEndDateStr: (val: string) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  onClearFilters: () => void;
  isDarkMode: boolean;
}

export const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  publications,
  selectedChannel,
  setSelectedChannel,
  selectedDepartment,
  setSelectedDepartment,
  selectedType,
  setSelectedType,
  selectedResponsible,
  setSelectedResponsible,
  startDateStr,
  setStartDateStr,
  endDateStr,
  setEndDateStr,
  searchQuery,
  setSearchQuery,
  onClearFilters,
  isDarkMode,
}) => {
  // Compute unique values dynamically from current data
  const uniqueChannels = useMemo(() => {
    const set = new Set<string>();
    publications.forEach((p) => {
      if (p.channel) set.add(p.channel);
    });
    return Array.from(set).sort();
  }, [publications]);

  const uniqueDepartments = useMemo(() => {
    const set = new Set<string>();
    publications.forEach((p) => {
      if (p.department) set.add(p.department);
    });
    return Array.from(set).sort();
  }, [publications]);

  const uniqueTypes = useMemo(() => {
    const set = new Set<string>();
    publications.forEach((p) => {
      if (p.type) set.add(p.type);
    });
    return Array.from(set).sort();
  }, [publications]);

  const uniqueResponsibles = useMemo(() => {
    const set = new Set<string>();
    publications.forEach((p) => {
      if (p.responsible) set.add(p.responsible);
    });
    return Array.from(set).sort();
  }, [publications]);

  const hasAnyFilterActive = useMemo(() => {
    return (
      selectedChannel !== "" ||
      selectedDepartment !== "" ||
      selectedType !== "" ||
      selectedResponsible !== "" ||
      startDateStr !== "" ||
      endDateStr !== "" ||
      searchQuery !== ""
    );
  }, [
    selectedChannel,
    selectedDepartment,
    selectedType,
    selectedResponsible,
    startDateStr,
    endDateStr,
    searchQuery,
  ]);

  return (
    <div 
      className={`rounded-xl border p-5 transition-all duration-300 ${
        isDarkMode 
          ? "bg-[#0b1329] border-slate-800 text-slate-100 placeholder-slate-500 shadow-xl shadow-slate-950/20" 
          : "bg-white border-slate-100 text-slate-800 shadow-sm"
      }`}
    >
      <div className={`flex items-center justify-between border-b pb-3 mb-5 border-dashed ${
        isDarkMode ? "border-slate-800" : "border-slate-100"
      }`}>
        <div className="flex items-center gap-2">
          <Filter className={`h-4 w-4 ${isDarkMode ? "text-emerald-400" : "text-[#003366]"}`} />
          <h2 className={`text-xs font-bold uppercase tracking-wider ${
            isDarkMode ? "text-slate-100" : "text-blue-900"
          }`}>
            ตัวกรองด้านเทคนิค (Filters)
          </h2>
        </div>
        {hasAnyFilterActive && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1 text-[10px] text-rose-500 hover:text-rose-600 transition-colors py-0.5 px-2 rounded border border-rose-500/10 hover:bg-rose-500/10"
          >
            <XCircle className="h-3 w-3" />
            ล้างตัวกรอง
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Search Input */}
        <div>
          <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-550"
          }`}>
            <Search className="h-3 w-3 text-slate-400" /> ค้นหาเนื้อหา (Search Keyword)
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ผู้รับผิดชอบ, ประเด็น, หัวข่าว..."
              className={`w-full text-xs pl-3 pr-8 py-2 rounded-md border transition-all outline-none focus:ring-1 ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] focus:border-emerald-500/50 focus:ring-emerald-500/20"
                  : "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-900/50 focus:ring-blue-950/10 placeholder-slate-400"
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <XCircle className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Date Inputs */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
              isDarkMode ? "text-slate-400" : "text-slate-550"
            }`}>
              <Calendar className="h-3 w-3" /> เริ่มต้นวันที่
            </label>
            <input
              type="date"
              value={startDateStr}
              onChange={(e) => setStartDateStr(e.target.value)}
              className={`w-full text-[11px] p-2 rounded-md border transition-all outline-none ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] text-slate-100"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>
          <div>
            <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
              isDarkMode ? "text-slate-400" : "text-slate-550"
            }`}>
              <Calendar className="h-3 w-3" /> สิ้นสุดวันที่
            </label>
            <input
              type="date"
              value={endDateStr}
              onChange={(e) => setEndDateStr(e.target.value)}
              className={`w-full text-[11px] p-2 rounded-md border transition-all outline-none ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] text-slate-100"
                  : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>
        </div>

        {/* Channel Dropdown */}
        <div>
          <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-550"
          }`}>
            <Network className="h-3 w-3 text-slate-400" /> ช่องทางการเผยแพร่
          </label>
          <div className="relative">
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className={`w-full text-xs pl-3 pr-8 py-2 rounded-md border appearance-none outline-none cursor-pointer transition-all ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] text-slate-100 focus:border-emerald-500/50"
                  : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-900/50"
              }`}
            >
              <option value="">ทั้งหมด (All Channels)</option>
              {uniqueChannels.map((channel) => (
                <option key={channel} value={channel}>
                  {channel}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Type Dropdown */}
        <div>
          <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-550"
          }`}>
            <Layers className="h-3 w-3 text-slate-400" /> ประเภทประชาสัมพันธ์
          </label>
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className={`w-full text-xs pl-3 pr-8 py-2 rounded-md border appearance-none outline-none cursor-pointer transition-all ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] text-slate-100 focus:border-emerald-500/50"
                  : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-900/50"
              }`}
            >
              <option value="">ทั้งหมด (All Types)</option>
              {uniqueTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Responsible Dropdown */}
        <div>
          <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-550"
          }`}>
            <User className="h-3 w-3 text-slate-400" /> ผู้รับผิดชอบ (Responsible)
          </label>
          <div className="relative">
            <select
              value={selectedResponsible}
              onChange={(e) => setSelectedResponsible(e.target.value)}
              className={`w-full text-xs pl-3 pr-8 py-2 rounded-md border appearance-none outline-none cursor-pointer transition-all ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] text-slate-100 focus:border-emerald-500/50"
                  : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-900/50"
              }`}
            >
              <option value="">ทั้งหมด (All Staff)</option>
              {uniqueResponsibles.map((resp) => (
                <option key={resp} value={resp}>
                  {resp}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Department Dropdown */}
        <div>
          <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-550"
          }`}>
            <Activity className="h-3 w-3 text-slate-400" /> หน่วยงานต้นสังกัด
          </label>
          <div className="relative">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className={`w-full text-xs pl-3 pr-8 py-2 rounded-md border appearance-none outline-none cursor-pointer transition-all ${
                isDarkMode
                  ? "bg-[#14203e] border-[#1f2e54] text-slate-100 focus:border-emerald-500/50"
                  : "bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-900/50"
              }`}
            >
              <option value="">ทั้งหมด (All Departments)</option>
              {uniqueDepartments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>
      
      <div className={`mt-5 text-[10px] leading-relaxed ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
        * ระบบจะรีเฟรชประมวลสถิติตามตัวกรองทันทีโดยอัตโนมัติ
      </div>
    </div>
  );
};
