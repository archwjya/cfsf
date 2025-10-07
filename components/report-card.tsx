"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface ReportCardProps {
  report: {
    id: string
    title: string
    category: string
    status: string
    urgency?: string
    location?: string
    date: string
    description: string
    reporter: string
    response: string
    anonymous: boolean
    [key: string]: any // Allow for additional fields
  }
  onDetailClick: (reportId: string) => void
  showFullDetails?: boolean
}

const statusColors = {
  Menunggu: "bg-yellow-100 text-yellow-800",
  "Dalam Proses": "bg-blue-100 text-blue-800",
  Selesai: "bg-green-100 text-green-800",
}

const urgencyColors = {
  rendah: "bg-gray-100 text-gray-800",
  sedang: "bg-orange-100 text-orange-800",
  tinggi: "bg-red-100 text-red-800",
  darurat: "bg-red-200 text-red-900",
}

export function ReportCard({ report, onDetailClick, showFullDetails = false }: ReportCardProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg gap-3 sm:gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge variant="outline" className="text-xs shrink-0">
            {report.id}
          </Badge>
          <Badge className={`${statusColors[report.status as keyof typeof statusColors]} text-xs shrink-0`}>
            {report.status}
          </Badge>
          {report.urgency && (
            <Badge className={`${urgencyColors[report.urgency as keyof typeof urgencyColors]} text-xs shrink-0`}>
              {report.urgency}
            </Badge>
          )}
        </div>
        <h4 className="font-medium text-sm sm:text-base break-words">{report.title}</h4>
        <p className="text-xs sm:text-sm text-gray-600">{report.category}</p>
        {report.description && (
          <p className="text-xs sm:text-sm text-gray-500 mt-1 break-words line-clamp-2">
            {report.description}
          </p>
        )}
        {showFullDetails && (
          <p className="text-xs text-gray-500 mt-1 break-words">
            Pelapor: {report.reporter} • {new Date(report.date).toLocaleDateString("id-ID")}
          </p>
        )}
      </div>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => onDetailClick(report.id)}
        className="w-full sm:w-auto shrink-0 text-xs sm:text-sm"
      >
        Lihat Detail
      </Button>
    </div>
  )
}
