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
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="outline" className="text-xs">
            {report.id}
          </Badge>
          <Badge className={statusColors[report.status as keyof typeof statusColors]}>{report.status}</Badge>
          {report.urgency && (
            <Badge className={urgencyColors[report.urgency as keyof typeof urgencyColors]}>{report.urgency}</Badge>
          )}
        </div>
        <h4 className="font-medium">{report.title}</h4>
        <p className="text-sm text-gray-600">{report.category}</p>
        {showFullDetails && (
          <p className="text-xs text-gray-500 mt-1">
            Pelapor: {report.reporter} • {new Date(report.date).toLocaleDateString("id-ID")}
          </p>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={() => onDetailClick(report.id)}>
        Lihat Detail
      </Button>
    </div>
  )
}
