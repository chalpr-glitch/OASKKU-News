/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Publication {
  id: string;          // ลำดับที่
  dateStr: string;     // วันที่ (DD/MM/YYYY)
  content: string;     // เนื้อหา
  link: string;        // link
  channel: string;     // ช่องทางการเผยแพร่
  department: string;  // หน่วยงาน
  type: string;        // ประเภท
  version: string;     // เวอร์ชั่น
  responsible: string; // ผู้รับผิดชอบ
  
  // Cleaned and parsed helpers
  parsedDate: Date | null;
  yearNum: number | null;
  monthNum: number | null; // 0-based
  monthYearStr: string;     // e.g. "06/2026"
  isThai: boolean;
  isEnglish: boolean;
}

export interface DashboardMetrics {
  totalPublications: number;
  totalThai: number;
  totalEnglish: number;
  totalOtherOrBilingual: number;
  activeChannelsCount: number;
}
