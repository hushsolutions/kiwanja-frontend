"use client";

import { useState } from "react";
import { ReportsHeader } from "@/components/features/reports/reports-header";
import { ReportsStats } from "@/components/features/reports/reports-stats";
import { ReportsContent } from "@/components/features/reports/reports-content";

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("week");
  const [reportType, setReportType] = useState("all");

  return (
    <div className="space-y-6">
      <ReportsHeader
        dateRange={dateRange}
        reportType={reportType}
        onDateRangeChange={setDateRange}
        onReportTypeChange={setReportType}
      />
      <ReportsStats />
      <ReportsContent />
    </div>
  );
}
