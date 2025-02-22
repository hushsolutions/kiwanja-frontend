import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Calendar, BarChart3 } from "lucide-react";

interface ReportsHeaderProps {
  dateRange: string;
  reportType: string;
  onDateRangeChange: (value: string) => void;
  onReportTypeChange: (value: string) => void;
}

export function ReportsHeader({
  dateRange,
  reportType,
  onDateRangeChange,
  onReportTypeChange,
}: ReportsHeaderProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-muted-foreground">
            Analytics and performance insights
          </p>
        </div>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          Export Reports
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Select value={dateRange} onValueChange={onDateRangeChange}>
          <SelectTrigger className="w-[180px]">
            <Calendar className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
          </SelectContent>
        </Select>

        <Select value={reportType} onValueChange={onReportTypeChange}>
          <SelectTrigger className="w-[180px]">
            <BarChart3 className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Report type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reports</SelectItem>
            <SelectItem value="staff">Staff Reports</SelectItem>
            <SelectItem value="projects">Project Reports</SelectItem>
            <SelectItem value="locations">Location Reports</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
