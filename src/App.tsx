/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from "react";
import { fetchPublicationsCSV, calculateMetrics } from "./utils";
import { Publication } from "./types";
import { SidebarFilters } from "./components/SidebarFilters";
import { KPICards } from "./components/KPICards";
import { ResponsibleBarChart } from "./components/ResponsibleBarChart";
import { ChannelDonutChart } from "./components/ChannelDonutChart";
import { TimelineLineChart } from "./components/TimelineLineChart";
import { TypePieChart } from "./components/TypePieChart";
import { DataTable } from "./components/DataTable";
import { 
  Sun, 
  Moon, 
  RefreshCw, 
  AlertCircle, 
  Database, 
  BookOpen, 
  Sparkles, 
  Clock, 
  Info
} from "lucide-react";

export default function App() {
  // Core application lists
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Refresh meta and interface settings
  const [lastRefreshed, setLastRefreshed] = useState<string>("");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Active filters configuration state
  const [selectedChannel, setSelectedChannel] = useState<string>("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedResponsible, setSelectedResponsible] = useState<string>("");
  const [startDateStr, setStartDateStr] = useState<string>("");
  const [endDateStr, setEndDateStr] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Target Google Sheet link requested
  const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/1gkNfgjyItfyTjHPPOnLeLozP2PGDzywyDrg_n6JlT1Q/export?format=csv&gid=0";

  // Data fetching loop
  const handleLoadData = async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data = await fetchPublicationsCSV(SHEET_CSV_URL);
      setPublications(data);
      
      // Update dynamic timestamp
      const now = new Date();
      const formattedTime = now.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
      const formattedDate = now.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
      setLastRefreshed(`${formattedDate} วลา ${formattedTime} น.`);
    } catch (err: any) {
      console.error("Error fetching KKU Sheets CSV data:", err);
      setError(err.message || "เกิดข้อผิดพลาดในการโหลดระบบสารสนเทศจากเซิร์ฟเวอร์ชีต");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // Run initial fetch on component mounting
  useEffect(() => {
    handleLoadData();
  }, []);

  // Flush all interactive filters back to default values
  const handleClearFilters = () => {
    setSelectedChannel("");
    setSelectedDepartment("");
    setSelectedType("");
    setSelectedResponsible("");
    setStartDateStr("");
    setEndDateStr("");
    setSearchQuery("");
  };

  // Perform reactive multi-constraint synchronous filtering
  const filteredPublications = useMemo(() => {
    return publications.filter((pub) => {
      // 1. Text Search filtering (Content + Author + Dept)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const contentMatch = pub.content?.toLowerCase().includes(query);
        const responsibleMatch = pub.responsible?.toLowerCase().includes(query);
        const departmentMatch = pub.department?.toLowerCase().includes(query);
        if (!contentMatch && !responsibleMatch && !departmentMatch) {
          return false;
        }
      }

      // 2. Exact match selection filters (Dropdowns)
      if (selectedChannel && pub.channel !== selectedChannel) return false;
      if (selectedDepartment && pub.department !== selectedDepartment) return false;
      if (selectedType && pub.type !== selectedType) return false;
      if (selectedResponsible && pub.responsible !== selectedResponsible) return false;

      // 3. Date Range boundaries comparison
      if (startDateStr || endDateStr) {
        if (!pub.parsedDate) return false; // Exclude if date is unparsed or empty when range is requested

        if (startDateStr) {
          const startLimit = new Date(startDateStr);
          startLimit.setHours(0, 0, 0, 0);
          if (pub.parsedDate.getTime() < startLimit.getTime()) return false;
        }

        if (endDateStr) {
          const endLimit = new Date(endDateStr);
          endLimit.setHours(23, 59, 59, 999);
          if (pub.parsedDate.getTime() > endLimit.getTime()) return false;
        }
      }

      return true;
    });
  }, [
    publications,
    selectedChannel,
    selectedDepartment,
    selectedType,
    selectedResponsible,
    startDateStr,
    endDateStr,
    searchQuery,
  ]);

  // Compute calculated statistics summary for active list
  const metrics = useMemo(() => {
    return calculateMetrics(filteredPublications);
  }, [filteredPublications]);

  return (
    <div 
      className={`min-h-screen transition-all duration-300 flex flex-col font-sans ${
        isDarkMode 
          ? "bg-[#060a13] text-slate-100" 
          : "bg-slate-50 text-slate-800"
      }`}
    >
      {/* GLOBAL MASTER HEADER BAR */}
      <header 
        className={`transition-colors duration-300 z-10 sticky top-0 shadow-md ${
          isDarkMode 
            ? "bg-[#0b1329] border-b border-slate-800/80 text-white" 
            : "bg-[#003366] text-white border-b border-blue-900"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo & University branding details */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
              O
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-semibold tracking-tight uppercase select-none">
                OAS KKU Public Relations Dashboard
              </h1>
              <p className="text-[10px] opacity-75 font-medium -mt-0.5 hidden sm:block">
                สำนักบริการวิชาการ มหาวิทยาลัยขอนแก่น
              </p>
            </div>
          </div>

          {/* Action buttons & mode toggle */}
          <div className="flex items-center gap-3 text-xs">
            {/* Last refreshed state */}
            {lastRefreshed && (
              <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium ${
                isDarkMode 
                  ? "bg-slate-900/50 border-slate-800 text-slate-350"
                  : "bg-blue-800/50 border-blue-400/30 text-white"
              }`}>
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                <span className="opacity-90">อัปเดตล่าสุด:</span>
                <span>{lastRefreshed}</span>
              </div>
            )}

            {/* Refresh database button */}
            <button
              onClick={() => handleLoadData(true)}
              disabled={isRefreshing || loading}
              className={`flex items-center gap-1.5 px-4 py-2 rounded text-xs font-bold transition-colors shadow-sm ${
                isRefreshing || loading 
                  ? "opacity-50 cursor-not-allowed bg-slate-800" 
                  : "bg-[#10b981] hover:bg-emerald-600 text-white active:scale-98"
              }`}
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>REFRESH DATA</span>
            </button>

            {/* Light/Dark mode switcher toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded border transition-all ${
                isDarkMode 
                  ? "border-slate-800 text-amber-400 bg-slate-900 hover:bg-slate-800" 
                  : "border-blue-400/30 text-white bg-blue-800/50 hover:bg-blue-700/50"
              }`}
              title={isDarkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            >
              {isDarkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE PORTAL */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {loading ? (
          /* FULL LOADING BLOCK ON STARTUP */
          <div className="flex flex-col items-center justify-center py-28 text-center space-y-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
              <Database className="h-6 w-6 text-emerald-500 absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 animate-bounce" />
            </div>
            <div>
              <p className="text-sm font-medium">กำลังสตรีมข้อมูลประชาสัมพันธ์สาธารณะ...</p>
              <p className="text-xs text-slate-400 mt-1">Downloading and Clean-Parsing Google Sheet CSV dataset...</p>
            </div>
          </div>
        ) : error ? (
          /* USER-FRIENDLY ERROR BANNER */
          <div className="rounded-xl border border-red-500/25 bg-red-555/5 p-5 max-w-xl mx-auto text-center space-y-4 my-10">
            <div className="mx-auto h-10 w-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
              <AlertCircle className="h-5 w-5 stroke-[2]" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-600">การเชื่อมต่อฐานข้อมูลล้มเหลว</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {error}
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={() => handleLoadData()}
                className="px-4 py-2 rounded text-xs font-bold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                พยายามเชื่อมต่ออีกครั้ง (Retry Fetch)
              </button>
            </div>
          </div>
        ) : (
          /* WORKSPACE INTERFACES GRID */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* COLUMN 1: SIDEBAR CONTROLS */}
            <div className="lg:col-span-1 space-y-5">
              <SidebarFilters
                publications={publications}
                selectedChannel={selectedChannel}
                setSelectedChannel={setSelectedChannel}
                selectedDepartment={selectedDepartment}
                setSelectedDepartment={setSelectedDepartment}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                selectedResponsible={selectedResponsible}
                setSelectedResponsible={setSelectedResponsible}
                startDateStr={startDateStr}
                setStartDateStr={setStartDateStr}
                endDateStr={endDateStr}
                setEndDateStr={setEndDateStr}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onClearFilters={handleClearFilters}
                isDarkMode={isDarkMode}
              />
              
              {/* Optional info rail item */}
              <div className={`p-4 rounded-xl border text-[11px] leading-relaxed ${
                isDarkMode ? "bg-slate-900/30 border-slate-800 text-slate-400" : "bg-white border-slate-100 text-slate-500 shadow-sm"
              }`}>
                <div className="flex items-center gap-1.5 font-bold mb-1.5 text-emerald-500">
                  <Info className="h-3.5 w-3.5" />
                  <span className="uppercase tracking-wider">เกี่ยวกับระบบวิเคราะห์</span>
                </div>
                <span>แดชบอร์ดประชาสัมพันธ์เชื่อมโยงกับฐานข้อมูลชีตภายนอกแบบ Live-Sync ประมวลและสังเคราะห์สถิติวิเคราะห์ทันทีตามตัวคัดกรองอย่างปลอดภัย</span>
              </div>
            </div>

            {/* COLUMN 2/3/4: MAIN ANALYTICS CENTER */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* KPI metrics scorecards */}
              <KPICards metrics={metrics} isDarkMode={isDarkMode} />

              {/* Grid block for analytical charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <TimelineLineChart publications={filteredPublications} isDarkMode={isDarkMode} />
                <ResponsibleBarChart publications={filteredPublications} isDarkMode={isDarkMode} />
                <ChannelDonutChart publications={filteredPublications} isDarkMode={isDarkMode} />
                <TypePieChart publications={filteredPublications} isDarkMode={isDarkMode} />
              </div>

              {/* Publications Data Table Component */}
              <DataTable 
                publications={filteredPublications} 
                searchQuery={searchQuery}
                isDarkMode={isDarkMode} 
              />
            </div>
          </div>
        )}
      </main>

      {/* FOOTER BAR */}
      <footer 
        className={`border-t py-6 mt-16 transition-colors duration-300 text-center text-xs select-none ${
          isDarkMode 
            ? "bg-[#03060c] border-slate-850 text-slate-500" 
            : "bg-white border-slate-100 text-slate-500 shadow-sm"
        }`}
      >
        <p className="flex items-center justify-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
          <span>OAS KKU Public Relations Dashboard</span>
        </p>
        <p className="text-[10px] text-slate-400 mt-1">
          สำนักบริการวิชาการ มหาวิทยาลัยขอนแก่น © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
