/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Papa from "papaparse";
import { Publication, DashboardMetrics } from "./types";

/**
 * Parses "DD/MM/YYYY" date string into a Date object.
 * Accounts for potential differences in formats.
 */
export function parseThaiDate(dateStr: string): Date | null {
  if (!dateStr || typeof dateStr !== "string") return null;
  const cleaned = dateStr.trim();
  if (!cleaned) return null;

  // Split by slashes
  const parts = cleaned.split("/");
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // 0-based month
    let year = parseInt(parts[2], 10);

    // Some Thai documents use Buddhist Era (B.E.) which is Gregorian + 543
    // E.g. 2026 GC is 2569 B.E.
    // If the year is > 2400, it's highly likely Buddhist Era
    if (year > 2400) {
      year = year - 543;
    }

    const d = new Date(year, month, day);
    if (!isNaN(d.getTime())) {
      return d;
    }
  }
  
  // Backup parser
  const fallbackDate = new Date(cleaned);
  return isNaN(fallbackDate.getTime()) ? null : fallbackDate;
}

/**
 * Formats a Date object back to legible DD/MM/YYYY
 */
export function formatDateStr(date: Date | null): string {
  if (!date) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Fetches and parses the CSV from the public Google Sheet export link.
 */
export async function fetchPublicationsCSV(url: string): Promise<Publication[]> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch sheet data. System returned status: ${response.status}`);
    }
    
    const csvText = await response.text();
    
    return new Promise((resolve, reject) => {
      Papa.parse<any>(csvText, {
        header: true,
        skipEmptyLines: "greedy",
        complete: (results) => {
          if (results.errors && results.errors.length > 0 && results.data.length === 0) {
            reject(new Error("Unable to parse CSV structure. Check file column delimiters."));
            return;
          }

          const rawRows = results.data;
          const parsedPublications: Publication[] = [];

          rawRows.forEach((row, index) => {
            // Find key columns based on supported names
            // columns: ลำดับที่, วันที่, เนื้อหา, link, ช่องทางการเผยแพร่, หน่วยงาน, ประเภท, เวอร์ชั่น, ผู้รับผิดชอบ
            const id = (row["ลำดับที่"] || row["ลำดับ"] || String(index + 1)).trim();
            const dateStr = (row["วันที่"] || "").trim();
            const content = (row["เนื้อหา"] || row["ข้อความ"] || "").trim();
            const link = (row["link"] || row["Link"] || row["ลิงก์"] || row["url"] || "").trim();
            const channel = (row["ช่องทางการเผยแพร่"] || row["ช่องทาง"] || "ไม่ระบุ").trim();
            const department = (row["หน่วยงาน"] || "ไม่ระบุ").trim();
            const type = (row["ประเภท"] || "ไม่ระบุ").trim();
            const version = (row["เวอร์ชั่น"] || row["ภาษา"] || "").trim();
            const responsible = (row["ผู้รับผิดชอบ"] || "ไม่ระบุ").trim();

            // Skip if key fields (content & dateStr) are completely empty
            if (!content && !dateStr) {
              return;
            }

            const parsedDate = parseThaiDate(dateStr);
            let yearNum: number | null = null;
            let monthNum: number | null = null;
            let monthYearStr = "ไม่ระบุ";

            if (parsedDate) {
              yearNum = parsedDate.getFullYear();
              monthNum = parsedDate.getMonth();
              // Format Month/Year like 'MM/YYYY' for easy analytics bucket
              const monthPadded = String(monthNum + 1).padStart(2, "0");
              monthYearStr = `${monthPadded}/${yearNum}`;
            }

            // Version normalization (Analyze Thai or English)
            const verLower = version.toLowerCase();
            const isThai = verLower.includes("th") || verLower.includes("ไทย") || verLower === "" || version === "-";
            const isEnglish = verLower.includes("en") || verLower.includes("eng") || verLower.includes("อังกฤษ");

            parsedPublications.push({
              id,
              dateStr,
              content,
              link,
              channel,
              department,
              type,
              version: version || "TH", // Default to TH if empty
              responsible,
              parsedDate,
              yearNum,
              monthNum,
              monthYearStr,
              isThai,
              isEnglish,
            });
          });

          // Sort publications by date descending by default
          parsedPublications.sort((a, b) => {
            if (!a.parsedDate) return 1;
            if (!b.parsedDate) return -1;
            return b.parsedDate.getTime() - a.parsedDate.getTime();
          });

          resolve(parsedPublications);
        },
        error: (err) => {
          reject(err);
        }
      });
    });
  } catch (error: any) {
    throw new Error(error.message || "An unresolved networking error occurred while downloading KKU Sheets data.");
  }
}

/**
 * Calculates current KPI metric scorecard data from a list of filtered publications.
 */
export function calculateMetrics(publications: Publication[]): DashboardMetrics {
  const totalPublications = publications.length;

  let totalThai = 0;
  let totalEnglish = 0;
  let totalOtherOrBilingual = 0;
  const activeChannels = new Set<string>();

  publications.forEach((pub) => {
    // Version count
    if (pub.isThai && !pub.isEnglish) {
      totalThai++;
    } else if (pub.isEnglish && !pub.isThai) {
      totalEnglish++;
    } else if (pub.isThai && pub.isEnglish) {
      // Both (Bilingual)
      totalOtherOrBilingual++;
    } else {
      // Unspecified versions usually count as Thai or general
      totalThai++;
    }

    // Active channels list tracking
    if (pub.channel && pub.channel !== "ไม่ระบุ") {
      activeChannels.add(pub.channel);
    }
  });

  return {
    totalPublications,
    totalThai,
    totalEnglish,
    totalOtherOrBilingual,
    activeChannelsCount: activeChannels.size === 0 ? 1 : activeChannels.size,
  };
}
