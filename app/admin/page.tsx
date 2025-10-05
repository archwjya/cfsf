"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PieLabelRenderProps } from "recharts"; 
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { AlertCircle, CheckCircle, Clock, FileText, Edit, Eye, Trash2, RefreshCw, LogOut } from "lucide-react"
import { ReportCard } from "@/components/report-card"
import { ReportDetailModal } from "@/components/report-detail-modal"
import { AdminReportActions } from "@/components/admin-report-actions"
import { useAdminReports } from "@/hooks/use-admin-reports"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"

const statsData = [
  { name: "Jan", reports: 12, resolved: 8 },
  { name: "Feb", reports: 19, resolved: 15 },
  { name: "Mar", reports: 15, resolved: 12 },
  { name: "Apr", reports: 22, resolved: 18 },
  { name: "Mei", reports: 18, resolved: 16 },
  { name: "Jun", reports: 25, resolved: 20 },
]

const categoryData = [
  { name: "Fasilitas", value: 35, color: "#3B82F6" },
  { name: "Kebersihan", value: 25, color: "#10B981" },
  { name: "Bullying", value: 20, color: "#EF4444" },
  { name: "Pembelajaran", value: 15, color: "#F59E0B" },
  { name: "Lainnya", value: 5, color: "#8B5CF6" },
]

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

export default function AdminPage() {
  const [selectedReport, setSelectedReport] = useState<string | null>(null)
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [updateForm, setUpdateForm] = useState({
    status: "",
    response: "",
  })

  const { reports, loading, error, createReport, updateReport, deleteReport, refreshReports } = useAdminReports()
  const { user, logout, loading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
    }
  }, [user, authLoading, router])

  const handleLogout = async () => {
    await logout()
    router.push("/login")
  }

  if (authLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
        <Header />
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center space-x-2 text-white">
            <RefreshCw className="w-6 h-6 animate-spin" />
            <span>Memuat...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const totalReports = reports.length
  const pendingReports = reports.filter((r) => r.status === "Menunggu").length
  const inProgressReports = reports.filter((r) => r.status === "Dalam Proses").length
  const resolvedReports = reports.filter((r) => r.status === "Selesai").length

  const selectedReportData = selectedReport ? reports.find((r) => r.id === selectedReport) : null

  const handleDetailClick = (reportId: string) => {
    setSelectedReport(reportId)
    setIsDetailDialogOpen(true)
  }

  const handleUpdateReport = async () => {
    if (selectedReport) {
      const success = await updateReport(selectedReport, updateForm)
      if (success) {
        setIsUpdateDialogOpen(false)
        setUpdateForm({ status: "", response: "" })
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
        <Header />
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center space-x-2 text-white">
            <RefreshCw className="w-6 h-6 animate-spin" />
            <span>Memuat data laporan...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
      <Header />

      <div className="container mx-auto px-4 py-8 text-slate-400 shadow">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white">Dashboard Admin OSIS</h1>
              <p className="text-white/80">Selamat datang, {user.fullName} | Kelola laporan masalah dari siswa</p>
              {error && <p className="text-yellow-400 text-sm mt-1">{error}</p>}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={refreshReports}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <AdminReportActions
                mode="create"
                onCreate={createReport}
                onUpdate={updateReport}
                onDelete={deleteReport}
              />
              {/*
              <Button>
                <FileText className="w-4 h-4 mr-2" />
                Export Laporan
              </Button>\
              */}
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="reports">Kelola Laporan</TabsTrigger>
              <TabsTrigger value="analytics">Analitik</TabsTrigger>
              <TabsTrigger value="settings">Pengaturan</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Laporan</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalReports}</div>
                    <p className="text-xs text-gray-500">Bulan ini</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Menunggu</CardTitle>
                    <Clock className="h-4 w-4 text-yellow-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-yellow-600">{pendingReports}</div>
                    <p className="text-xs text-gray-500">Perlu ditindaklanjuti</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Dalam Proses</CardTitle>
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{inProgressReports}</div>
                    <p className="text-xs text-gray-500">Sedang ditangani</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{resolvedReports}</div>
                    <p className="text-xs text-gray-500">Berhasil diselesaikan</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Laporan Terbaru</CardTitle>
                  <CardDescription>Laporan yang baru masuk dan memerlukan perhatian</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reports.slice(0, 3).map((report) => (
                      <ReportCard key={report.id} report={report} onDetailClick={handleDetailClick} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Semua Laporan</CardTitle>
                      <CardDescription>Kelola dan tanggapi laporan dari siswa</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {reports.map((report) => (
                          <div
                            key={report.id}
                            className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                              selectedReport === report.id ? "ring-2 ring-primary rounded-lg" : ""
                            }`}
                            onClick={() => setSelectedReport(report.id)}
                          >
                            <ReportCard report={report} onDetailClick={handleDetailClick} showFullDetails={true} />
                            {selectedReport === report.id && (
                              <div className="px-4 pb-4">
                                <div className="flex gap-2 mt-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDetailClick(report.id)
                                    }}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <AdminReportActions
                                    mode="edit"
                                    report={report}
                                    onUpdate={updateReport}
                                    onCreate={createReport}
                                    onDelete={deleteReport}
                                    trigger={
                                      <Button variant="ghost" size="sm">
                                        <Edit className="w-4 h-4" />
                                      </Button>
                                    }
                                  />
                                  <AdminReportActions
                                    mode="delete"
                                    report={report}
                                    onUpdate={updateReport}
                                    onCreate={createReport}
                                    onDelete={deleteReport}
                                    trigger={
                                      <Button variant="ghost" size="sm">
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    }
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-1">
                  {selectedReportData ? (
                    <Card className="sticky top-4">
                      <CardHeader>
                        <CardTitle className="text-lg">Detail Laporan</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">{selectedReportData.title}</h4>
                          <div className="flex flex-wrap gap-2 mb-3">
                            <Badge variant="outline" className="text-xs">
                              {selectedReportData.id}
                            </Badge>
                            <Badge className={statusColors[selectedReportData.status as keyof typeof statusColors]}>
                              {selectedReportData.status}
                            </Badge>
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium mb-1">Deskripsi</h5>
                          <p className="text-sm text-gray-600">{selectedReportData.description}</p>
                        </div>

                        {selectedReportData.response && (
                          <div>
                            <h5 className="font-medium mb-1">Tanggapan</h5>
                            <p className="text-sm text-gray-600">{selectedReportData.response}</p>
                          </div>
                        )}

                        <AdminReportActions
                          mode="edit"
                          report={selectedReportData}
                          onUpdate={updateReport}
                          onCreate={createReport}
                          onDelete={deleteReport}
                          trigger={
                            <Button className="w-full">
                              <Edit className="w-4 h-4 mr-2" />
                              Update Laporan
                            </Button>
                          }
                        />
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="sticky top-4">
                      <CardContent className="text-center py-8">
                        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">Pilih laporan untuk melihat detail</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Tren Laporan Bulanan</CardTitle>
                    <CardDescription>Jumlah laporan masuk dan yang diselesaikan per bulan</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={statsData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="reports" fill="#3B82F6" name="Laporan Masuk" />
                        <Bar dataKey="resolved" fill="#10B981" name="Diselesaikan" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Kategori Laporan</CardTitle>
                    <CardDescription>Distribusi laporan berdasarkan kategori</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }: PieLabelRenderProps) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pengaturan Sistem</CardTitle>
                  <CardDescription>Konfigurasi sistem pelaporan</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="notifications">Notifikasi Email</Label>
                    <p className="text-sm text-gray-600 mb-2">
                      Kirim notifikasi email untuk laporan baru dan update status
                    </p>
                    <Button variant="outline">Pengaturan Email</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Update Laporan</DialogTitle>
            <DialogDescription>Perbarui status dan tanggapan untuk laporan ini.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={updateForm.status}
                onValueChange={(value) => setUpdateForm({ ...updateForm, status: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Menunggu">Menunggu</SelectItem>
                  <SelectItem value="Dalam Proses">Dalam Proses</SelectItem>
                  <SelectItem value="Selesai">Selesai</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="response">Tanggapan</Label>
              <Textarea
                id="response"
                value={updateForm.response}
                onChange={(e) => setUpdateForm({ ...updateForm, response: e.target.value })}
                placeholder="Berikan tanggapan atau update progress..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleUpdateReport}>
              Simpan Perubahan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReportDetailModal
        isOpen={isDetailDialogOpen}
        onClose={() => setIsDetailDialogOpen(false)}
        report={selectedReportData}
        onUpdateClick={() => {
          setIsDetailDialogOpen(false)
          setUpdateForm({
            status: selectedReportData?.status || "",
            response: selectedReportData?.response || "",
          })
          setIsUpdateDialogOpen(true)
        }}
      />
    </div>
  )
}
