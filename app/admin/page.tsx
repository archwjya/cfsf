"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PieLabelRenderProps } from "recharts"; 
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { AlertCircle, CheckCircle, Clock, FileText, Edit, Eye, Trash2, RefreshCw, LogOut, Settings, User, Key, AlertTriangle } from "lucide-react"
import { ReportCard } from "@/components/report-card"
import { ReportDetailModal } from "@/components/report-detail-modal"
import { AdminReportActions } from "@/components/admin-report-actions"
import { useAdminReports } from "@/hooks/use-admin-reports"
import { useOverviewData } from "@/hooks/use-overview-data"
import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"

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

// Color palette for charts
const CHART_COLORS = ["#3B82F6", "#10B981", "#EF4444", "#F59E0B", "#8B5CF6", "#06B6D4", "#84CC16", "#F97316"]

export default function AdminPage() {
  const [selectedReport, setSelectedReport] = useState<string | null>(null)
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [updateForm, setUpdateForm] = useState({
    status: "",
    response: "",
  })

  // Settings state
  const [isChangeUsernameOpen, setIsChangeUsernameOpen] = useState(false)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [isDeleteDataOpen, setIsDeleteDataOpen] = useState(false)
  const [usernameForm, setUsernameForm] = useState({
    newUsername: "",
    currentPassword: "",
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [deleteForm, setDeleteForm] = useState({
    password: "",
    confirmText: "",
  })
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null)

  const { reports, loading, error, createReport, updateReport, deleteReport, refreshReports } = useAdminReports()
  const { data: overviewData, loading: overviewLoading, error: overviewError, refreshData: refreshOverview } = useOverviewData()
  const { user, logout, loading: authLoading, refreshAuth } = useAuth()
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

  // Use real data from overview API or fallback to reports data
  const totalReports = overviewData?.statistics.total || reports.length
  const pendingReports = overviewData?.statistics.pending || reports.filter((r) => r.status === "Menunggu").length
  const inProgressReports = overviewData?.statistics.inProgress || reports.filter((r) => r.status === "Dalam Proses").length
  const resolvedReports = overviewData?.statistics.resolved || reports.filter((r) => r.status === "Selesai").length

  // Process category data for charts
  const categoryData = overviewData?.categoryDistribution 
    ? Object.entries(overviewData.categoryDistribution).map(([name, value], index) => ({
        name,
        value,
        color: CHART_COLORS[index % CHART_COLORS.length]
      }))
    : []

  // Process urgency data for charts
  const urgencyData = overviewData?.urgencyDistribution
    ? Object.entries(overviewData.urgencyDistribution).map(([name, value], index) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: CHART_COLORS[index % CHART_COLORS.length]
      }))
    : []

  // Use monthly trends from API
  const monthlyTrends = overviewData?.monthlyTrends || []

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
        // Refresh overview data when a report is updated
        refreshOverview()
      }
    }
  }

  const handleRefresh = async () => {
    await refreshReports()
    await refreshOverview()
  }

  // Settings handlers
  const handleUsernameChange = async () => {
    setSettingsLoading(true)
    setSettingsError(null)
    setSettingsSuccess(null)
    
    try {
      const response = await fetch('/api/auth/change-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newUsername: usernameForm.newUsername,
          currentPassword: usernameForm.currentPassword,
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengubah username')
      }
      
      setSettingsSuccess('Username berhasil diubah!')
      setIsChangeUsernameOpen(false)
      setUsernameForm({ newUsername: "", currentPassword: "" })
      // Refresh user data
      await refreshAuth()
    } catch (error) {
      setSettingsError(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setSettingsLoading(false)
    }
  }

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSettingsError('Password baru tidak cocok')
      return
    }
    
    setSettingsLoading(true)
    setSettingsError(null)
    setSettingsSuccess(null)
    
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengubah password')
      }
      
      setSettingsSuccess('Password berhasil diubah!')
      setIsChangePasswordOpen(false)
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } catch (error) {
      setSettingsError(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setSettingsLoading(false)
    }
  }

  const handleDeleteAllData = async () => {
    if (deleteForm.confirmText !== 'DELETE ALL DATA') {
      setSettingsError('Teks konfirmasi tidak sesuai. Ketik "DELETE ALL DATA"')
      return
    }
    
    setSettingsLoading(true)
    setSettingsError(null)
    
    try {
      const response = await fetch('/api/admin/delete-all-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: deleteForm.password,
        }),
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Gagal menghapus data')
      }
      
      // Logout user after successful deletion
      await logout()
      router.push('/login')
    } catch (error) {
      setSettingsError(error instanceof Error ? error.message : 'Terjadi kesalahan')
    } finally {
      setSettingsLoading(false)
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard Admin OSIS</h1>
              <p className="text-white/80 text-sm sm:text-base">Selamat datang, {user.fullName} | Kelola laporan masalah dari siswa</p>
              {error && <p className="text-yellow-400 text-sm mt-1">{error}</p>}
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={handleRefresh} className="w-full sm:w-auto">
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
              <Button className="w-full sm:w-auto">
                <FileText className="w-4 h-4 mr-2" />
                Export Laporan
              </Button>\
              */}
              <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
              <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
              <TabsTrigger value="reports" className="text-xs sm:text-sm">Kelola Laporan</TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs sm:text-sm">Analitik</TabsTrigger>
              <TabsTrigger value="settings" className="text-xs sm:text-sm">Pengaturan</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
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
                    {overviewLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                        <span>Memuat laporan terbaru...</span>
                      </div>
                    ) : (overviewData?.recentReports && overviewData.recentReports.length > 0) ? (
                      overviewData.recentReports.slice(0, 3).map((report) => (
                        <ReportCard key={report.id} report={report} onDetailClick={handleDetailClick} />
                      ))
                    ) : reports.length > 0 ? (
                      reports.slice(0, 3).map((report) => (
                        <ReportCard key={report.id} report={report} onDetailClick={handleDetailClick} />
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Belum ada laporan</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                                <div className="flex flex-wrap gap-2 mt-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDetailClick(report.id)
                                    }}
                                    className="flex-1 sm:flex-none"
                                  >
                                    <Eye className="w-4 h-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Lihat</span>
                                  </Button>
                                  <AdminReportActions
                                    mode="edit"
                                    report={report}
                                    onUpdate={updateReport}
                                    onCreate={createReport}
                                    onDelete={deleteReport}
                                    trigger={
                                      <Button variant="ghost" size="sm" className="flex-1 sm:flex-none">
                                        <Edit className="w-4 h-4 sm:mr-2" />
                                        <span className="hidden sm:inline">Edit</span>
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
                                      <Button variant="ghost" size="sm" className="flex-1 sm:flex-none">
                                        <Trash2 className="w-4 h-4 sm:mr-2" />
                                        <span className="hidden sm:inline">Hapus</span>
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
                          <h4 className="font-semibold mb-2 text-sm sm:text-base break-words">{selectedReportData.title}</h4>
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
                          <h5 className="font-medium mb-1 text-sm">Deskripsi</h5>
                          <p className="text-xs sm:text-sm text-gray-600 break-words">{selectedReportData.description}</p>
                        </div>

                        {selectedReportData.response && (
                          <div>
                            <h5 className="font-medium mb-1 text-sm">Tanggapan</h5>
                            <p className="text-xs sm:text-sm text-gray-600 break-words">{selectedReportData.response}</p>
                          </div>
                        )}

                        <AdminReportActions
                          mode="edit"
                          report={selectedReportData}
                          onUpdate={updateReport}
                          onCreate={createReport}
                          onDelete={deleteReport}
                          trigger={
                            <Button className="w-full text-sm">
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
                        <p className="text-gray-600 text-sm">Pilih laporan untuk melihat detail</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold">Analitik Data Laporan</h3>
                  <p className="text-sm text-gray-600">Data real-time dari sistem laporan</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    refreshOverview()
                    refreshReports()
                  }}
                  disabled={overviewLoading}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${overviewLoading ? 'animate-spin' : ''}`} />
                  Refresh Data
                </Button>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Tren Laporan Bulanan</CardTitle>
                    <CardDescription className="text-sm">Jumlah laporan masuk dan yang diselesaikan per bulan</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {overviewLoading ? (
                      <div className="flex items-center justify-center h-[250px]">
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        <span className="ml-2">Memuat data...</span>
                      </div>
                    ) : overviewError ? (
                      <div className="flex items-center justify-center h-[250px] text-red-500">
                        <span>Gagal memuat data: {overviewError}</span>
                      </div>
                    ) : (
                      <div className="w-full overflow-x-auto">
                        <ResponsiveContainer width="100%" height={250} minWidth={300}>
                          <BarChart data={monthlyTrends}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip />
                            <Bar dataKey="reports" fill="#3B82F6" name="Laporan Masuk" />
                            <Bar dataKey="resolved" fill="#10B981" name="Diselesaikan" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Kategori Laporan</CardTitle>
                    <CardDescription className="text-sm">Distribusi laporan berdasarkan kategori</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {overviewLoading ? (
                      <div className="flex items-center justify-center h-[250px]">
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        <span className="ml-2">Memuat data...</span>
                      </div>
                    ) : overviewError ? (
                      <div className="flex items-center justify-center h-[250px] text-red-500">
                        <span>Gagal memuat data: {overviewError}</span>
                      </div>
                    ) : categoryData.length > 0 ? (
                      <div className="w-full overflow-x-auto">
                        <ResponsiveContainer width="100%" height={250} minWidth={300}>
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
                              {categoryData.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[250px] text-gray-500">
                        <span>Tidak ada data kategori</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Additional Analytics Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Tingkat Urgensi</CardTitle>
                    <CardDescription className="text-sm">Distribusi laporan berdasarkan tingkat urgensi</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {overviewLoading ? (
                      <div className="flex items-center justify-center h-[250px]">
                        <RefreshCw className="w-6 h-6 animate-spin" />
                        <span className="ml-2">Memuat data...</span>
                      </div>
                    ) : overviewError ? (
                      <div className="flex items-center justify-center h-[250px] text-red-500">
                        <span>Gagal memuat data: {overviewError}</span>
                      </div>
                    ) : urgencyData.length > 0 ? (
                      <div className="w-full overflow-x-auto">
                        <ResponsiveContainer width="100%" height={250} minWidth={300}>
                          <PieChart>
                            <Pie
                              data={urgencyData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }: PieLabelRenderProps) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {urgencyData.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[250px] text-gray-500">
                        <span>Tidak ada data urgensi</span>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Ringkasan Statistik</CardTitle>
                    <CardDescription className="text-sm">Informasi umum tentang laporan</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600">{totalReports}</div>
                          <div className="text-sm text-gray-600">Total Laporan</div>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                          <div className="text-2xl font-bold text-green-600">
                            {totalReports > 0 ? Math.round((resolvedReports / totalReports) * 100) : 0}%
                          </div>
                          <div className="text-sm text-gray-600">Tingkat Penyelesaian</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-4 bg-yellow-50 rounded-lg">
                          <div className="text-2xl font-bold text-yellow-600">{pendingReports}</div>
                          <div className="text-sm text-gray-600">Menunggu</div>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                          <div className="text-2xl font-bold text-purple-600">{inProgressReports}</div>
                          <div className="text-sm text-gray-600">Dalam Proses</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              {settingsSuccess && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{settingsSuccess}</AlertDescription>
                </Alert>
              )}
              
              {settingsError && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{settingsError}</AlertDescription>
                </Alert>
              )}

              {/* Account Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Pengaturan Akun
                  </CardTitle>
                  <CardDescription>Kelola informasi akun admin Anda</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Username Saat Ini</Label>
                      <div className="p-3 bg-gray-50 rounded-md text-sm font-medium">
                        {user?.username}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <div className="p-3 bg-gray-50 rounded-md text-sm">
                        {user?.email}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSettingsError(null)
                        setSettingsSuccess(null)
                        setIsChangeUsernameOpen(true)
                      }}
                      className="flex items-center gap-2"
                    >
                      <User className="h-4 w-4" />
                      Ubah Username
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSettingsError(null)
                        setSettingsSuccess(null)
                        setIsChangePasswordOpen(true)
                      }}
                      className="flex items-center gap-2"
                    >
                      <Key className="h-4 w-4" />
                      Ubah Password
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    Zona Berbahaya
                  </CardTitle>
                  <CardDescription>
                    Tindakan berikut bersifat permanen dan tidak dapat dibatalkan
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <h4 className="font-semibold text-red-800 mb-2">Hapus Semua Data</h4>
                    <p className="text-sm text-red-700 mb-4">
                      Ini akan menghapus SEMUA laporan, file bukti, dan data sistem. 
                      Tindakan ini tidak dapat dibatalkan dan akan menghapus seluruh database.
                    </p>
                    <Button 
                      variant="destructive" 
                      onClick={() => {
                        setSettingsError(null)
                        setSettingsSuccess(null)
                        setIsDeleteDataOpen(true)
                      }}
                      className="flex items-center gap-2"
                    >
                      <Trash2 className="h-4 w-4" />
                      Hapus Semua Data
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* System Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Informasi Sistem
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <Label className="text-gray-600">Total Laporan</Label>
                      <div className="font-semibold">{totalReports}</div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Total Bukti</Label>
                      <div className="font-semibold">
                        {reports.reduce((acc, report) => acc + (report.evidenceFiles?.length || 0), 0)}
                      </div>
                    </div>
                    <div>
                      <Label className="text-gray-600">Admin Aktif</Label>
                      <div className="font-semibold">{user?.fullName}</div>
                    </div>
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

      {/* Change Username Dialog */}
      <Dialog open={isChangeUsernameOpen} onOpenChange={setIsChangeUsernameOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Ubah Username</DialogTitle>
            <DialogDescription>
              Masukkan username baru dan password saat ini untuk konfirmasi
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newUsername">Username Baru</Label>
              <Input
                id="newUsername"
                value={usernameForm.newUsername}
                onChange={(e) => setUsernameForm({ ...usernameForm, newUsername: e.target.value })}
                placeholder="Masukkan username baru"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentPasswordUsername">Password Saat Ini</Label>
              <Input
                id="currentPasswordUsername"
                type="password"
                value={usernameForm.currentPassword}
                onChange={(e) => setUsernameForm({ ...usernameForm, currentPassword: e.target.value })}
                placeholder="Masukkan password saat ini"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsChangeUsernameOpen(false)}>
              Batal
            </Button>
            <Button 
              onClick={handleUsernameChange} 
              disabled={settingsLoading || !usernameForm.newUsername || !usernameForm.currentPassword}
            >
              {settingsLoading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : null}
              Ubah Username
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Ubah Password</DialogTitle>
            <DialogDescription>
              Masukkan password saat ini dan password baru
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="currentPasswordChange">Password Saat Ini</Label>
              <Input
                id="currentPasswordChange"
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                placeholder="Masukkan password saat ini"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">Password Baru</Label>
              <Input
                id="newPassword"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="Masukkan password baru"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                placeholder="Konfirmasi password baru"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsChangePasswordOpen(false)}>
              Batal
            </Button>
            <Button 
              onClick={handlePasswordChange} 
              disabled={settingsLoading || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
            >
              {settingsLoading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : null}
              Ubah Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete All Data Dialog */}
      <AlertDialog open={isDeleteDataOpen} onOpenChange={setIsDeleteDataOpen}>
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Hapus Semua Data - PERINGATAN!
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="font-semibold text-red-800 mb-2">Tindakan ini akan:</p>
                <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
                  <li>Menghapus SEMUA laporan dan data terkait</li>
                  <li>Menghapus SEMUA file bukti yang diupload</li>
                  <li>Menghapus SEMUA data pengguna</li>
                  <li>Mereset sistem ke kondisi awal</li>
                </ul>
              </div>
              <p className="text-sm">
                <strong>Tindakan ini TIDAK DAPAT DIBATALKAN!</strong> Pastikan Anda benar-benar yakin sebelum melanjutkan.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="deletePassword">Password Admin</Label>
              <Input
                id="deletePassword"
                type="password"
                value={deleteForm.password}
                onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
                placeholder="Masukkan password admin"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmDelete">
                Ketik <code className="bg-gray-100 px-1 rounded">DELETE ALL DATA</code> untuk konfirmasi
              </Label>
              <Input
                id="confirmDelete"
                value={deleteForm.confirmText}
                onChange={(e) => setDeleteForm({ ...deleteForm, confirmText: e.target.value })}
                placeholder="DELETE ALL DATA"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteDataOpen(false)}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAllData}
              disabled={settingsLoading || !deleteForm.password || deleteForm.confirmText !== 'DELETE ALL DATA'}
              className="bg-red-600 hover:bg-red-700"
            >
              {settingsLoading ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : null}
              Hapus Semua Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
