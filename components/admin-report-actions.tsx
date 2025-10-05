"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { Edit, Trash2, Plus } from "lucide-react"

interface Report {
  id: string
  title: string
  category: string
  status: string
  urgency: string
  location?: string
  date: string
  description: string
  reporter: string
  response: string
  anonymous: boolean
  [key: string]: any
}

interface AdminReportActionsProps {
  report?: Report
  onUpdate: (id: string, data: Partial<Report>) => Promise<boolean>
  onCreate: (data: Partial<Report>) => Promise<boolean>
  onDelete: (id: string) => Promise<boolean>
  trigger?: React.ReactNode
  mode: "create" | "edit" | "delete"
}

const categories = [
  "Fasilitas Sekolah",
  "Kebersihan",
  "Keamanan",
  "Bullying/Perundungan",
  "Pembelajaran",
  "Ekstrakurikuler",
  "Kantin",
  "Perpustakaan",
  "Lainnya",
]

const statusOptions = ["Menunggu", "Dalam Proses", "Selesai"]
const urgencyOptions = [
  { value: "rendah", label: "Rendah" },
  { value: "sedang", label: "Sedang" },
  { value: "tinggi", label: "Tinggi" },
  { value: "darurat", label: "Darurat" },
]

export function AdminReportActions({ report, onUpdate, onCreate, onDelete, trigger, mode }: AdminReportActionsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: report?.title || "",
    category: report?.category || "",
    status: report?.status || "Menunggu",
    urgency: report?.urgency || "rendah",
    location: report?.location || "",
    description: report?.description || "",
    response: report?.response || "",
  })

  const handleSubmit = async () => {
    setIsLoading(true)
    let success = false

    try {
      if (mode === "create") {
        const newReport = {
          ...formData,
          id: `LPR-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          date: new Date().toISOString(),
          reporter: "Admin",
          anonymous: false,
        }
        success = await onCreate(newReport)
      } else if (mode === "edit" && report) {
        success = await onUpdate(report.id, formData)
      } else if (mode === "delete" && report) {
        success = await onDelete(report.id)
      }

      if (success) {
        setIsOpen(false)
        // Reset form for create mode
        if (mode === "create") {
          setFormData({
            title: "",
            category: "",
            status: "Menunggu",
            urgency: "rendah",
            location: "",
            description: "",
            response: "",
          })
        }
      }
    } catch (error) {
      console.error("[v0] Error in admin action:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  if (mode === "delete") {
    return (
      <>
        {trigger ? (
          <div onClick={() => setIsOpen(true)}>{trigger}</div>
        ) : (
          <Button variant="destructive" size="sm" onClick={() => setIsOpen(true)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        )}

        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Laporan</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus laporan "{report?.title}"? Tindakan ini tidak dapat dibatalkan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction onClick={handleSubmit} disabled={isLoading}>
                {isLoading ? "Menghapus..." : "Hapus"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
  }

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)}>{trigger}</div>
      ) : (
        <Button variant={mode === "create" ? "default" : "outline"} size="sm" onClick={() => setIsOpen(true)}>
          {mode === "create" ? <Plus className="w-4 h-4 mr-2" /> : <Edit className="w-4 h-4" />}
          {mode === "create" ? "Buat Laporan" : ""}
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{mode === "create" ? "Buat Laporan Baru" : "Edit Laporan"}</DialogTitle>
            <DialogDescription>
              {mode === "create"
                ? "Buat laporan baru untuk sistem"
                : "Perbarui informasi laporan dan status penanganan"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Kategori</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Judul Laporan</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Masukkan judul laporan"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="urgency">Tingkat Urgensi</Label>
                <Select value={formData.urgency} onValueChange={(value) => handleInputChange("urgency", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih urgensi" />
                  </SelectTrigger>
                  <SelectContent>
                    {urgencyOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Lokasi</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  placeholder="Lokasi kejadian"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Deskripsi detail masalah"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="response">Tanggapan/Update</Label>
              <Textarea
                id="response"
                value={formData.response}
                onChange={(e) => handleInputChange("response", e.target.value)}
                placeholder="Tanggapan atau update progress"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading
                ? mode === "create"
                  ? "Membuat..."
                  : "Menyimpan..."
                : mode === "create"
                  ? "Buat Laporan"
                  : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
