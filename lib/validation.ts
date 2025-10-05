// Data validation schemas and utilities for the reporting system

export interface ReportValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

export interface ReportData {
  id?: string
  category: string
  title: string
  description: string
  location?: string
  urgency: string
  anonymous: boolean
  name?: string
  class?: string
  contact?: string
  status?: string
  date?: string
  // Bullying specific fields
  hasInjuries?: string
  injuryDescription?: string
  bullyingType?: string
  frequency?: string
  witnesses?: string
  previousReports?: string
  evidenceCount?: number
  response?: string
  reporter?: string
  updates?: { message: string; date: string }[]
}

const VALID_CATEGORIES = [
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

const VALID_URGENCY_LEVELS = ["rendah", "sedang", "tinggi", "darurat"]
const VALID_STATUS_OPTIONS = ["Menunggu", "Dalam Proses", "Selesai"]


function hasRepeatedPattern(str: string, minPatternLength = 3, repeatCount = 3): boolean {
  const normalized = str.toLowerCase().replace(/\s+/g, ''); // remove spaces
  for (let len = minPatternLength; len <= Math.floor(normalized.length / repeatCount); len++) {
    const pattern = normalized.slice(0, len);
    let repeated = pattern.repeat(repeatCount);
    if (normalized.includes(repeated)) {
      return true;
    }
  }
  return false;
}

export function validateReportData(data: Partial<ReportData>): ReportValidationResult {
  const errors: Record<string, string> = {}

  // Required fields validation
  if (!data.category?.trim()) {
    errors.category = "Kategori harus dipilih"
  } else if (!VALID_CATEGORIES.includes(data.category)) {
    errors.category = "Kategori tidak valid"
  }

  if (!data.title?.trim()) {
    errors.title = "Judul laporan harus diisi"
  } else if (data.title.length < 5) {
    errors.title = "Judul laporan minimal 5 karakter"
  } else if (data.title.length > 200) {
    errors.title = "Judul laporan maksimal 200 karakter"
  } else if (hasRepeatedPattern(data.title)) {
    errors.title = "Judul laporan mengandung karakter yang diulang berlebihan"
  }

  if (!data.description?.trim()) {
    errors.description = "Deskripsi masalah harus diisi"
  } else if (data.description.length < 10) {
    errors.description = "Deskripsi minimal 10 karakter"
  } else if (data.description.length > 2000) {
    errors.description = "Deskripsi maksimal 2000 karakter"
  } else if (hasRepeatedPattern(data.description)) {
    errors.description = "Deskripsi mengandung karakter yang diulang berlebihan"
  }

  if (!data.urgency) {
    errors.urgency = "Tingkat urgensi harus dipilih"
  } else if (!VALID_URGENCY_LEVELS.includes(data.urgency)) {
    errors.urgency = "Tingkat urgensi tidak valid"
  }

  // Location validation (optional but if provided, should be valid)
  if (data.location && data.location.length > 100) {
    errors.location = "Lokasi maksimal 100 karakter"
  } else if (hasRepeatedPattern(data.location || "")) {
    errors.location = "Lokasi mengandung karakter yang diulang berlebihan"
  }

  // Non-anonymous report validation
  if (!data.anonymous) {
    if (!data.name?.trim()) {
      errors.name = "Nama harus diisi jika tidak anonim"
    } else if (data.name.length < 2) {
      errors.name = "Nama minimal 2 karakter"
    } else if (data.name.length > 100) {
      errors.name = "Nama maksimal 100 karakter"
    } else if (hasRepeatedPattern(data.name)) {
      errors.name = "Nama mengandung karakter yang diulang berlebihan"
    }

    if (!data.class?.trim()) {
      errors.class = "Kelas harus diisi jika tidak anonim"
    } else if (data.class.length > 20) {
      errors.class = "Kelas maksimal 20 karakter"
    } else if (hasRepeatedPattern(data.class)) {
      errors.class = "Kelas mengandung karakter yang diulang berlebihan"
    }

    // Contact validation (optional)
    if (data.contact && data.contact.length > 100) {
      errors.contact = "Kontak maksimal 100 karakter"
    } else if (hasRepeatedPattern(data.contact || "")) {
      errors.contact = "Kontak mengandung karakter yang diulang berlebihan"
    }
  }

  // Status validation (for admin updates)
  if (data.status && !VALID_STATUS_OPTIONS.includes(data.status)) {
    errors.status = "Status tidak valid"
  }

  // Response validation (for admin updates)
  if (data.response && data.response.length > 1000) {
    errors.response = "Tanggapan maksimal 1000 karakter"
  } else if (hasRepeatedPattern(data.response || "")) {
    errors.response = "Tanggapan mengandung karakter yang diulang berlebihan"
  }

  // Bullying specific validation
  if (data.category === "Bullying/Perundungan") {
    if (data.hasInjuries && !["ya", "tidak"].includes(data.hasInjuries)) {
      errors.hasInjuries = "Pilihan luka tidak valid"
    }

    if (data.hasInjuries === "ya" && !data.injuryDescription?.trim()) {
      errors.injuryDescription = "Jelaskan kondisi luka yang dialami"
    } else if (hasRepeatedPattern(data.injuryDescription || "")) {
      errors.injuryDescription = "Deskripsi luka mengandung karakter yang diulang berlebihan"
    }

    if (data.injuryDescription && data.injuryDescription.length > 500) {
      errors.injuryDescription = "Deskripsi luka maksimal 500 karakter"
    }

    if (data.witnesses && data.witnesses.length > 500) {
      errors.witnesses = "Informasi saksi maksimal 500 karakter"
    }

    if (data.previousReports && data.previousReports.length > 500) {
      errors.previousReports = "Informasi laporan sebelumnya maksimal 500 karakter"
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateFileUpload(file: File): { isValid: boolean; error?: string } {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "video/mp4", "video/mov", "video/avi"]
  const maxSize = 50 * 1024 * 1024 // 50MB

  if (!allowedTypes.includes(file.type)) {
    return {
      isValid: false,
      error: "Tipe file tidak didukung. Gunakan format JPG, PNG, GIF, MP4, MOV, atau AVI",
    }
  }

  if (file.size > maxSize) {
    return {
      isValid: false,
      error: "Ukuran file terlalu besar. Maksimal 50MB per file",
    }
  }

  if (file.name.length > 255) {
    return {
      isValid: false,
      error: "Nama file terlalu panjang",
    }
  }

  return { isValid: true }
}

export function sanitizeInput(input: string): string {
  // Remove potentially harmful characters and trim whitespace
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove HTML tags
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, "") // Remove event handlers
}

export function generateReportId(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substr(2, 5)
  return `LPR-${(timestamp + random).toUpperCase()}`
}

export function isValidReportId(id: string): boolean {
  const pattern = /^LPR-[A-Z0-9]{8,15}$/
  return pattern.test(id)
}
