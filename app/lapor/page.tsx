"use client"

import type React from "react"

import { useState } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { CheckCircle, Send, Eye, Upload, ArrowLeft, ArrowRight } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { validateReportData, validateFileUpload, generateReportId } from "@/lib/validation"

export default function LaporPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    category: "",
    title: "",
    description: "",
    location: "",
    urgency: "",
    anonymous: false,
    name: "",
    class: "",
    contact: "",
    hasEvidence: false,
    // Bullying specific fields
    hasInjuries: "",
    injuryDescription: "",
    bullyingType: "",
    frequency: "",
    witnesses: "",
    previousReports: "",
    evidenceFiles: [] as File[],
  })
  const [generatedId, setGeneratedId] = useState("")

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string>("")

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

  const urgencyLevels = [
    { value: "rendah", label: "Rendah - Tidak mendesak" },
    { value: "sedang", label: "Sedang - Perlu perhatian" },
    { value: "tinggi", label: "Tinggi - Segera ditangani" },
    { value: "darurat", label: "Darurat - Butuh tindakan cepat" },
  ]

  const bullyingTypes = [
    "Bullying Fisik (memukul, mendorong, merusak barang)",
    "Bullying Verbal (mengejek, menghina, mengancam)",
    "Bullying Sosial (mengucilkan, menyebarkan rumor)",
    "Cyberbullying (media sosial, pesan online)",
    "Kombinasi dari beberapa jenis di atas",
  ]

  const frequencyOptions = [
    "Sekali saja",
    "Beberapa kali dalam seminggu",
    "Setiap hari",
    "Sudah berlangsung lama (lebih dari sebulan)",
  ]

  const validateStep1 = () => {
    const reportData = {
      category: formData.category,
      title: formData.title,
      description: formData.description,
      urgency: formData.urgency,
      anonymous: formData.anonymous,
      name: formData.anonymous ? "Anonim" : formData.name,
      class: formData.anonymous ? "" : formData.class,
      contact: formData.anonymous ? "" : formData.contact,
      location: formData.location,
    }

    const validation = validateReportData(reportData)
    setErrors(validation.errors)
    return validation.isValid
  }

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.hasInjuries) newErrors.hasInjuries = "Pilih apakah ada luka atau tidak"
    if (formData.hasInjuries === "ya" && !formData.injuryDescription.trim()) {
      newErrors.injuryDescription = "Jelaskan kondisi luka yang dialami"
    }
    if (!formData.bullyingType) newErrors.bullyingType = "Pilih jenis bullying yang dialami"
    if (!formData.frequency) newErrors.frequency = "Pilih seberapa sering kejadian ini terjadi"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const validFiles: File[] = []
    const fileErrors: string[] = []

    files.forEach((file) => {
      const validation = validateFileUpload(file)
      if (validation.isValid) {
        validFiles.push(file)
      } else {
        fileErrors.push(`${file.name}: ${validation.error}`)
      }
    })

    if (fileErrors.length > 0) {
      setErrors((prev) => ({
        ...prev,
        evidenceFiles: fileErrors.join("; "),
      }))
    } else {
      setErrors((prev) => ({ ...prev, evidenceFiles: "" }))
    }

    setFormData((prev) => ({
      ...prev,
      evidenceFiles: [...prev.evidenceFiles, ...validFiles],
    }))
  }

  const removeFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      evidenceFiles: prev.evidenceFiles.filter((_, i) => i !== index),
    }))
  }

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      if (formData.category === "Bullying/Perundungan") {
        setCurrentStep(2) // Go to bullying details
      } else if (formData.hasEvidence) {
        setCurrentStep(3) // Go to evidence upload for non-bullying
      } else {
        handleSubmit() // Submit directly if no evidence
      }
    } else if (currentStep === 2 && validateStep2()) {
      handleSubmit() // Submit after bullying details
    } else if (currentStep === 3) {
      handleSubmit() // Submit after evidence upload
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setSubmitError("")

    try {
      const trackingId = generateReportId()

      const reportData = {
        id: trackingId,
        category: formData.category,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        urgency: formData.urgency,
        anonymous: formData.anonymous,
        name: formData.anonymous ? "Anonim" : formData.name,
        class: formData.anonymous ? "" : formData.class,
        contact: formData.anonymous ? "" : formData.contact,
        status: "Menunggu",
        date: new Date().toISOString(),
        // Bullying specific fields
        hasInjuries: formData.hasInjuries,
        injuryDescription: formData.injuryDescription,
        bullyingType: formData.bullyingType,
        frequency: formData.frequency,
        witnesses: formData.witnesses,
        previousReports: formData.previousReports,
        evidenceCount: formData.evidenceFiles.length,
        evidenceFiles: [], // will be populated after evidence upload
        updates: [{ message: "Laporan masuk ke sistem", date: new Date().toISOString() }],
      }

      const reportResponse = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      })

      try {
      const webhookUrl = `https://api.laporosis.xyz/api/whatsapp/?id=${encodeURIComponent(reportData.id)}`
      // Fire-and-forget with a timeout so webhook issues won't block the API
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 1000)

      fetch(webhookUrl, { method: "GET", signal: controller.signal, cache: "no-store" })
        .then((res) => {
          clearTimeout(timeout)
          console.log(`[WEBHOOK] Notified ${webhookUrl} status=${res.status}`)
        })
        .catch((err) => {
          clearTimeout(timeout)
          console.error(`[WEBHOOK] Failed to notify ${webhookUrl}:`, err)
        })
    } catch (err) {
      // Defensive: any unexpected error should be logged but not break report creation
      console.error("[WEBHOOK] Unexpected error while notifying webhook:", err)
    }

      if (!reportResponse.ok) {
        const errorData = await reportResponse.json()
        if (errorData.errors) {
          setErrors(errorData.errors)
          setSubmitError("Terdapat kesalahan dalam form. Silakan periksa kembali.")
        } else {
          setSubmitError(errorData.error || "Gagal mengirim laporan. Silakan coba lagi.")
        }
        return
      }

      console.log("[v0] Report submitted successfully to API")

      if (formData.evidenceFiles.length > 0) {
        const uploadPromises = formData.evidenceFiles.map(async (file) => {
          const formDataUpload = new FormData()
          formDataUpload.append("file", file)

          try {
            const evidenceResponse = await fetch(
              `/api/evidence/upload?filename=${encodeURIComponent(file.name)}&Id=${trackingId}`,
              {
                method: "POST",
                body: formDataUpload,
              },
            )

            if (!evidenceResponse.ok) {
              console.log(`[v0] Evidence upload failed for file: ${file.name}`)
              return false
            } else {
              console.log(`[v0] Evidence uploaded successfully: ${file.name}`)
              return true
            }
          } catch (error) {
            console.log(`[v0] Evidence upload error for ${file.name}:`, error)
            return false
          }
        })

        await Promise.all(uploadPromises)
      }

      setGeneratedId(trackingId)

      setIsSubmitted(true)

      setFormData({
        category: "",
        title: "",
        description: "",
        location: "",
        urgency: "",
        anonymous: false,
        name: "",
        class: "",
        contact: "",
        hasEvidence: false,
        hasInjuries: "",
        injuryDescription: "",
        bullyingType: "",
        frequency: "",
        witnesses: "",
        previousReports: "",
        evidenceFiles: [],
      })
      setCurrentStep(1)
      setErrors({})
    } catch (error) {
      console.log("[v0] General submit error:", error)
      setSubmitError("Terjadi kesalahan sistem. Silakan coba lagi.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean | File[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  if (isSubmitted) {
    const reportId = generatedId //|| generateReportId()
    console.log("[v0] Displaying submission success for report ID:", reportId)

    return (
      <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
        <div className="absolute top-0 left-0 w-64 h-64 opacity-10 pointer-events-none">
          <div className="absolute top-8 left-8 w-3 h-3 bg-white rounded-full"></div>
          <div className="absolute top-16 left-20 w-2 h-2 bg-white rounded-full"></div>
          <div className="absolute top-24 left-12 w-4 h-4 bg-white rounded-full"></div>
          <div className="absolute top-32 left-32 w-2 h-2 bg-white rounded-full"></div>
          <div className="absolute top-40 left-16 w-3 h-3 bg-white rounded-full"></div>
        </div>

        <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none">
          <div className="absolute top-12 right-12 w-2 h-2 bg-white rounded-full"></div>
          <div className="absolute top-20 right-24 w-3 h-3 bg-white rounded-full"></div>
          <div className="absolute top-28 right-8 w-4 h-4 bg-white rounded-full"></div>
          <div className="absolute top-36 right-20 w-2 h-2 bg-white rounded-full"></div>
        </div>

        <Header />
        <div className="container mx-auto px-4 py-16 relative z-10">
          <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl">Laporan Berhasil Dikirim!</CardTitle>
              <CardDescription>
                Terima kasih telah melaporkan masalah ini. Tim OSIS akan segera meninjau laporan Anda.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-6 bg-blue-50 rounded-lg border-2 border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Kode Laporan Anda</h3>
                <div className="text-3xl font-mono font-bold text-blue-700 mb-3 tracking-wider">{reportId}</div>
                <p className="text-sm text-blue-600">
                  <strong>PENTING:</strong> Simpan kode ini untuk melacak status laporan Anda
                </p>
              </div>

              <Alert>
                <Eye className="h-4 w-4" />
                <AlertDescription>
                  Gunakan kode di atas pada halaman <strong>"Lihat Laporan"</strong> untuk memantau perkembangan laporan
                  Anda.
                </AlertDescription>
              </Alert>

              <div className="flex gap-4 justify-center">
                <Button onClick={() => setIsSubmitted(false)}>Buat Laporan Lain</Button>
                <Button variant="outline" onClick={() => (window.location.href = "/laporan")}>
                  Lacak Status Laporan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#013773" }}>
      <div className="absolute top-0 left-0 w-64 h-64 opacity-10 pointer-events-none">
        <div className="absolute top-8 left-8 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute top-16 left-20 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-24 left-12 w-4 h-4 bg-white rounded-full"></div>
        <div className="absolute top-32 left-32 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-40 left-16 w-3 h-3 bg-white rounded-full"></div>
      </div>

      <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none">
        <div className="absolute top-12 right-12 w-2 h-2 bg-white rounded-full"></div>
        <div className="absolute top-20 right-24 w-3 h-3 bg-white rounded-full"></div>
        <div className="absolute top-28 right-8 w-4 h-4 bg-white rounded-full"></div>
        <div className="absolute top-36 right-20 w-2 h-2 bg-white rounded-full"></div>
      </div>

      <Header />

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-4 text-white">
              {currentStep === 1 ? "Buat Laporan Baru" : currentStep === 2 ? "Detail Laporan Bullying" : "Upload Bukti"}
            </h1>
            <p className="text-white/80">
              {currentStep === 1
                ? "Sampaikan masalah atau saran Anda untuk membantu meningkatkan kualitas sekolah"
                : currentStep === 2
                  ? "Berikan informasi detail tentang kejadian bullying untuk penanganan yang tepat"
                  : "Upload file bukti untuk mendukung laporan Anda"}
            </p>
            {(formData.category === "Bullying/Perundungan" ||
              (formData.hasEvidence && formData.category !== "Bullying/Perundungan")) && (
              <div className="flex justify-center mt-4">
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      currentStep >= 1 ? "bg-white text-blue-600" : "bg-white/20 text-white/60"
                    }`}
                  >
                    1
                  </div>
                  <div className={`w-8 h-1 ${currentStep >= 2 ? "bg-white" : "bg-white/20"}`}></div>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      currentStep >= 2 ? "bg-white text-blue-600" : "bg-white/20 text-white/60"
                    }`}
                  >
                    2
                  </div>
                  {formData.category === "Bullying/Perundungan" && (
                    <>
                      <div className={`w-8 h-1 ${currentStep >= 3 ? "bg-white" : "bg-white/20"}`}></div>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          currentStep >= 3 ? "bg-white text-blue-600" : "bg-white/20 text-white/60"
                        }`}
                      >
                        3
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 ? "Form Laporan" : currentStep === 2 ? "Informasi Detail Bullying" : "Upload Bukti"}
              </CardTitle>
              <CardDescription>
                {currentStep === 1
                  ? "Isi form di bawah ini dengan lengkap dan jelas. Semua informasi akan ditangani dengan kerahasiaan tinggi."
                  : currentStep === 2
                    ? "Informasi detail ini akan membantu tim investigasi menangani kasus dengan tepat."
                    : "Upload file foto atau video sebagai bukti pendukung laporan Anda."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submitError && (
                <Alert className="mb-4" variant="destructive">
                  <AlertDescription>{submitError}</AlertDescription>
                </Alert>
              )}

              {currentStep === 1 ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="category">Kategori Masalah *</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kategori masalah" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="title">Judul Laporan *</Label>
                    <Input
                      id="title"
                      placeholder="Berikan judul singkat untuk laporan Anda"
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                    />
                    {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Deskripsi Masalah *</Label>
                    <Textarea
                      id="description"
                      placeholder="Jelaskan masalah secara detail. Semakin lengkap informasi yang Anda berikan, semakin mudah bagi kami untuk menanganinya."
                      rows={5}
                      value={formData.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                    />
                    {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Lokasi Kejadian</Label>
                    <Input
                      id="location"
                      placeholder="Contoh: Kelas X-A, Kantin, Lapangan, dll."
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="urgency">Tingkat Urgensi *</Label>
                    <Select value={formData.urgency} onValueChange={(value) => handleInputChange("urgency", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tingkat urgensi" />
                      </SelectTrigger>
                      <SelectContent>
                        {urgencyLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.urgency && <p className="text-sm text-destructive">{errors.urgency}</p>}
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="anonymous"
                      checked={formData.anonymous}
                      onCheckedChange={(checked) => handleInputChange("anonymous", checked as boolean)}
                    />
                    <Label htmlFor="anonymous" className="text-sm">
                      Kirim laporan secara anonim (identitas tidak akan ditampilkan)
                    </Label>
                  </div>

                  {formData.category && formData.category !== "Bullying/Perundungan" && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="hasEvidence"
                        checked={formData.hasEvidence}
                        onCheckedChange={(checked) => handleInputChange("hasEvidence", checked as boolean)}
                      />
                      <Label htmlFor="hasEvidence" className="text-sm">
                        Saya memiliki bukti (foto/video) untuk laporan ini
                      </Label>
                    </div>
                  )}

                  {!formData.anonymous && (
                    <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                      <h3 className="font-semibold">Informasi Pelapor</h3>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Nama Lengkap *</Label>
                          <Input
                            id="name"
                            placeholder="Nama lengkap Anda"
                            value={formData.name}
                            onChange={(e) => handleInputChange("name", e.target.value)}
                          />
                          {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="class">Kelas *</Label>
                          <Input
                            id="class"
                            placeholder="Contoh: X-A, XI IPA 2, XII IPS 1"
                            value={formData.class}
                            onChange={(e) => handleInputChange("class", e.target.value)}
                          />
                          {errors.class && <p className="text-sm text-destructive">{errors.class}</p>}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="contact">Kontak (Opsional)</Label>
                        <Input
                          id="contact"
                          placeholder="Nomor WhatsApp atau email untuk follow-up"
                          value={formData.contact}
                          onChange={(e) => handleInputChange("contact", e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : currentStep === 2 ? (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label>Apakah ada luka fisik yang dialami? *</Label>
                    <RadioGroup
                      value={formData.hasInjuries}
                      onValueChange={(value) => handleInputChange("hasInjuries", value)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="ya" id="injuries-yes" />
                        <Label htmlFor="injuries-yes">Ya, ada luka fisik</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="tidak" id="injuries-no" />
                        <Label htmlFor="injuries-no">Tidak ada luka fisik</Label>
                      </div>
                    </RadioGroup>
                    {errors.hasInjuries && <p className="text-sm text-destructive">{errors.hasInjuries}</p>}
                  </div>

                  {formData.hasInjuries === "ya" && (
                    <div className="space-y-2">
                      <Label htmlFor="injuryDescription">Jelaskan kondisi luka yang dialami *</Label>
                      <Textarea
                        id="injuryDescription"
                        placeholder="Deskripsikan jenis luka, lokasi di tubuh, dan tingkat keparahan"
                        rows={3}
                        value={formData.injuryDescription}
                        onChange={(e) => handleInputChange("injuryDescription", e.target.value)}
                      />
                      {errors.injuryDescription && (
                        <p className="text-sm text-destructive">{errors.injuryDescription}</p>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Jenis bullying yang dialami *</Label>
                    <RadioGroup
                      value={formData.bullyingType}
                      onValueChange={(value) => handleInputChange("bullyingType", value)}
                    >
                      {bullyingTypes.map((type, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <RadioGroupItem value={type} id={`bullying-${index}`} />
                          <Label htmlFor={`bullying-${index}`}>{type}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                    {errors.bullyingType && <p className="text-sm text-destructive">{errors.bullyingType}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>Seberapa sering kejadian ini terjadi? *</Label>
                    <RadioGroup
                      value={formData.frequency}
                      onValueChange={(value) => handleInputChange("frequency", value)}
                    >
                      {frequencyOptions.map((freq, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <RadioGroupItem value={freq} id={`freq-${index}`} />
                          <Label htmlFor={`freq-${index}`}>{freq}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                    {errors.frequency && <p className="text-sm text-destructive">{errors.frequency}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="witnesses">Apakah ada saksi? (Opsional)</Label>
                    <Textarea
                      id="witnesses"
                      placeholder="Sebutkan nama saksi atau jumlah orang yang melihat kejadian"
                      rows={2}
                      value={formData.witnesses}
                      onChange={(e) => handleInputChange("witnesses", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="previousReports">Apakah pernah melaporkan sebelumnya? (Opsional)</Label>
                    <Textarea
                      id="previousReports"
                      placeholder="Jelaskan jika pernah melaporkan ke guru, orang tua, atau pihak lain"
                      rows={2}
                      value={formData.previousReports}
                      onChange={(e) => handleInputChange("previousReports", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Upload Bukti (Opsional)</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                      <div className="text-center">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="mt-4">
                          <Label htmlFor="evidence-upload" className="cursor-pointer">
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                              Pilih file foto atau video
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                              Format: JPG, PNG, MP4, MOV (Maksimal 50MB per file)
                            </span>
                          </Label>
                          <Input
                            id="evidence-upload"
                            type="file"
                            multiple
                            accept="image/*,video/*"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </div>
                      </div>
                    </div>
                    {errors.evidenceFiles && <p className="text-sm text-destructive">{errors.evidenceFiles}</p>}

                    {formData.evidenceFiles.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <Label>File yang dipilih:</Label>
                        {formData.evidenceFiles.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm truncate">{file.name}</span>
                            <Button type="button" variant="ghost" size="sm" onClick={() => removeFile(index)}>
                              Hapus
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label>Upload Bukti</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                      <div className="text-center">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="mt-4">
                          <Label htmlFor="evidence-upload" className="cursor-pointer">
                            <span className="mt-2 block text-sm font-medium text-gray-900">
                              Pilih file foto atau video
                            </span>
                            <span className="mt-1 block text-xs text-gray-500">
                              Format: JPG, PNG, MP4, MOV (Maksimal 50MB per file)
                            </span>
                          </Label>
                          <Input
                            id="evidence-upload"
                            type="file"
                            multiple
                            accept="image/*,video/*"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </div>
                      </div>
                    </div>
                    {errors.evidenceFiles && <p className="text-sm text-destructive">{errors.evidenceFiles}</p>}

                    {formData.evidenceFiles.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <Label>File yang dipilih:</Label>
                        {formData.evidenceFiles.map((file, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <span className="text-sm truncate">{file.name}</span>
                            <Button type="button" variant="ghost" size="sm" onClick={() => removeFile(index)}>
                              Hapus
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Alert>
                    <Eye className="h-4 w-4" />
                    <AlertDescription>
                      File bukti bersifat opsional. Anda dapat melanjutkan tanpa mengupload file jika tidak memiliki
                      bukti.
                    </AlertDescription>
                  </Alert>
                </div>
              )}

              <div className="flex gap-4 pt-6">
                {(currentStep === 2 || currentStep === 3) && (
                  <Button type="button" variant="outline" onClick={() => setCurrentStep(currentStep - 1)}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Kembali
                  </Button>
                )}

                <Button type="button" onClick={handleNext} disabled={isSubmitting} className="flex-1">
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Mengirim Laporan...
                    </>
                  ) : (currentStep === 1 && formData.category === "Bullying/Perundungan") ||
                    (currentStep === 1 && formData.hasEvidence && formData.category !== "Bullying/Perundungan") ? (
                    <>
                      Lanjutkan
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Kirim Laporan
                    </>
                  )}
                </Button>

                <Button type="button" variant="outline" onClick={() => window.history.back()}>
                  Batal
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
