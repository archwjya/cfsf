"use client"

import type React from "react"

import { useState } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Search, Calendar, MapPin, Clock, AlertCircle, CheckCircle } from "lucide-react"
import { isValidReportId } from "@/lib/validation"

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

const urgencyLabels = {
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
  darurat: "Darurat",
}

export default function LaporanPage() {
  const [reportCode, setReportCode] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [reportData, setReportData] = useState<any>(null)
  const [error, setError] = useState("")

  const handleSearch = async () => {
    if (!reportCode.trim()) {
      setError("Masukkan kode laporan")
      return
    }

    if (!isValidReportId(reportCode.toUpperCase())) {
      setError("Format kode laporan tidak valid. Contoh: LPR-ABC123")
      return
    }

    setIsSearching(true)
    setError("")

    try {
      const response = await fetch(`/api/reports?id=${encodeURIComponent(reportCode.toUpperCase())}`)

      if (response.ok) {
        const data = await response.json()
        setReportData(data)
        setError("")
        console.log("[v0] Report found via API")
      } else if (response.status === 404) {
        setReportData(null)
        setError("Kode laporan tidak ditemukan. Pastikan kode yang Anda masukkan benar.")
      } else {
        throw new Error("API error")
      }
    } catch (apiError) {
      console.log("[v0] API not available, using mock data fallback")

      // Fallback to mock data
      const mockReportData = {
        "LPR-ABC123": {
          id: "LPR-ABC123",
          title: "Keran Air Rusak di Toilet Lantai 2",
          category: "Fasilitas Sekolah",
          status: "Dalam Proses",
          urgency: "sedang",
          location: "Toilet Lantai 2",
          date: "2024-01-15",
          description:
            "Keran air di toilet lantai 2 sudah rusak sejak seminggu yang lalu. Air tidak bisa keluar sama sekali.",
          reporter: "Anonim",
          updates: [
            { date: "2024-01-15", message: "Laporan diterima dan sedang ditinjau" },
            { date: "2024-01-16", message: "Tim maintenance telah dihubungi" },
            { date: "2024-01-17", message: "Sedang menunggu spare part keran" },
          ],
        },
        "LPR-DEF456": {
          id: "LPR-DEF456",
          title: "Bullying di Kelas X-B",
          category: "Bullying/Perundungan",
          status: "Selesai",
          urgency: "tinggi",
          location: "Kelas X-B",
          date: "2024-01-14",
          description: "Ada siswa yang sering di-bully oleh teman sekelasnya. Perlu tindakan segera.",
          reporter: "Ahmad S. (X-A)",
          updates: [
            { date: "2024-01-14", message: "Laporan diterima dengan prioritas tinggi" },
            { date: "2024-01-14", message: "Konseling dengan pihak terkait telah dilakukan" },
            { date: "2024-01-15", message: "Masalah telah diselesaikan, monitoring berlanjut" },
          ],
        },
      }

      const foundReport = mockReportData[reportCode.toUpperCase() as keyof typeof mockReportData]

      if (foundReport) {
        setReportData(foundReport)
        setError("Menggunakan data offline - API tidak tersedia")
      } else {
        setReportData(null)
        setError("Kode laporan tidak ditemukan. Pastikan kode yang Anda masukkan benar.")
      }
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
      {/* Top-left dots */}
      <div className="absolute top-0 left-0 w-64 h-64 opacity-10 pointer-events-none">
        <div className="absolute top-8 left-8 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute top-16 left-20 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-24 left-12 w-4 h-4 bg-white rounded-full"></div>
        <div className="absolute top-32 left-32 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-40 left-16 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute top-48 left-28 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-56 left-8 w-3 h-3 bg-white rounded-full"></div>
      </div>

      {/* Top-right dots */}
      <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none">
        <div className="absolute top-12 right-12 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-20 right-24 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute top-28 right-8 w-4 h-4 bg-white rounded-full"></div>
        <div className="absolute top-36 right-20 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-44 right-32 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute top-52 right-16 w-2 h-2 bg-white rounded-full"></div>
      </div>

      {/* Bottom-left dots */}
      <div className="absolute bottom-0 left-0 w-64 h-64 opacity-10 pointer-events-none">
        <div className="absolute bottom-8 left-8 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute bottom-16 left-20 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute bottom-24 left-12 w-4 h-4 bg-white rounded-full"></div>
        <div className="absolute bottom-32 left-32 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute bottom-40 left-16 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute bottom-48 left-28 w-2 h-2 bg-white rounded-full"></div>
      </div>

      {/* Bottom-right dots */}
      <div className="absolute bottom-0 right-0 w-64 h-64 opacity-10 pointer-events-none">
        <div className="absolute bottom-12 right-12 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute bottom-20 right-24 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute bottom-28 right-8 w-4 h-4 bg-white rounded-full"></div>
        <div className="absolute bottom-36 right-20 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute bottom-44 right-32 w-3 h-3 bg-white rounded-full"></div>
      </div>

      <Header />

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-4 text-white">Lacak Status Laporan</h1>
            <p className="text-white/80">
              Masukkan kode laporan yang Anda terima untuk melihat status dan perkembangan laporan Anda
            </p>
          </div>

          {/* Search Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Cari Laporan Anda
              </CardTitle>
              <CardDescription>Masukkan kode laporan yang diberikan setelah Anda mengirim laporan</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="reportCode" className="sr-only">
                    Kode Laporan
                  </Label>
                  <Input
                    id="reportCode"
                    placeholder="Contoh: LPR-ABC123"
                    value={reportCode}
                    onChange={(e) => setReportCode(e.target.value.toUpperCase())}
                    onKeyPress={handleKeyPress}
                    className="text-lg"
                  />
                </div>
                <Button onClick={handleSearch} disabled={isSearching} className="px-8">
                  {isSearching ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Mencari...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Cari
                    </>
                  )}
                </Button>
              </div>

              {error && (
                <Alert className="mt-4" variant={error.includes("offline") ? "default" : "destructive"}>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Report Details */}
          {reportData && (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Main Report Info */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {reportData.id}
                          </Badge>
                          <Badge className={statusColors[reportData.status as keyof typeof statusColors]}>
                            {reportData.status}
                          </Badge>
                          <Badge className={urgencyColors[reportData.urgency as keyof typeof urgencyColors]}>
                            {urgencyLabels[reportData.urgency as keyof typeof urgencyLabels]}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl">{reportData.title}</CardTitle>
                        <CardDescription className="mt-1">{reportData.category}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Deskripsi Masalah</h4>
                      <p className="text-gray-700">{reportData.description}</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {reportData.location && (
                        <div>
                          <h5 className="font-medium mb-1">Lokasi</h5>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <MapPin className="w-3 h-3" />
                            {reportData.location}
                          </div>
                        </div>
                      )}

                      <div>
                        <h5 className="font-medium mb-1">Tanggal Laporan</h5>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-3 h-3" />
                          {new Date(reportData.date).toLocaleDateString("id-ID")}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-medium mb-1">Pelapor</h5>
                      <p className="text-sm text-gray-600">{reportData.reporter}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Status Updates */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Riwayat Status
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {reportData.updates.map((update: any, index: number) => (
                        <div key={index} className="flex gap-3">
                          <div className="flex-shrink-0">
                            <div
                              className={`w-3 h-3 rounded-full mt-1 ${
                                index === 0 ? "bg-primary" : "bg-muted-foreground"
                              }`}
                            />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{update.message}</p>
                            <p className="text-xs text-gray-500">{new Date(update.date).toLocaleDateString("id-ID")}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {reportData.status === "Dalam Proses" && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center gap-2 text-blue-800">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm font-medium">Sedang Ditangani</span>
                        </div>
                        <p className="text-xs text-blue-600 mt-1">
                          Tim OSIS sedang menangani laporan ini. Estimasi selesai: 3-5 hari kerja.
                        </p>
                      </div>
                    )}

                    {reportData.status === "Selesai" && (
                      <div className="mt-4 p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-2 text-green-800">
                          <CheckCircle className="w-4 h-4" />
                          <span className="text-sm font-medium">Laporan Selesai</span>
                        </div>
                        <p className="text-xs text-green-600 mt-1">
                          Masalah telah diselesaikan. Terima kasih atas laporan Anda.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Help Section */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Bantuan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Tidak menemukan kode laporan?</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    Kode laporan diberikan setelah Anda berhasil mengirim laporan. Periksa kembali konfirmasi yang Anda
                    terima.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Butuh bantuan lain?</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    Hubungi OSIS melalui kontak yang tersedia atau datang langsung ke ruang OSIS.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
