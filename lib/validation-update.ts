// Validation utilities specifically for updating reports (PUT requests)
// This allows for partial validation - only validates fields that are being updated

export interface UpdateValidationResult {
  isValid: boolean
  errors: Record<string, string>
}

export interface ReportUpdateData {
  status?: string
  response?: string
  title?: string
  description?: string
  category?: string
  urgency?: string
  location?: string
  name?: string
  class?: string
  contact?: string
  anonymous?: boolean
  // Bullying specific fields
  hasInjuries?: string
  injuryDescription?: string
  bullyingType?: string
  frequency?: string
  witnesses?: string
  previousReports?: string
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
const VALID_BULLYING_TYPES = ["fisik", "verbal", "sosial", "cyber"]
const VALID_FREQUENCY_OPTIONS = ["once", "weekly", "daily", "ongoing"]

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

export function validateReportUpdate(data: Partial<ReportUpdateData>): UpdateValidationResult {
  const errors: Record<string, string> = {}

  // Status validation (most common for admin updates)
  if (data.status !== undefined && !VALID_STATUS_OPTIONS.includes(data.status)) {
    errors.status = "Status tidak valid"
  }

  // Response validation (most common for admin updates)
  if (data.response !== undefined) {
    if (data.response.length > 1000) {
      errors.response = "Tanggapan maksimal 1000 karakter"
    } else if (hasRepeatedPattern(data.response)) {
      errors.response = "Tanggapan mengandung karakter yang diulang berlebihan"
    }
  }

  // Optional field validations - only validate if field is being updated
  if (data.title !== undefined) {
    if (!data.title?.trim()) {
      errors.title = "Judul laporan harus diisi"
    } else if (data.title.length < 5) {
      errors.title = "Judul laporan minimal 5 karakter"
    } else if (data.title.length > 200) {
      errors.title = "Judul laporan maksimal 200 karakter"
    } else if (hasRepeatedPattern(data.title)) {
      errors.title = "Judul laporan mengandung karakter yang diulang berlebihan"
    }
  }

  if (data.description !== undefined) {
    if (!data.description?.trim()) {
      errors.description = "Deskripsi masalah harus diisi"
    } else if (data.description.length < 10) {
      errors.description = "Deskripsi minimal 10 karakter"
    } else if (data.description.length > 2000) {
      errors.description = "Deskripsi maksimal 2000 karakter"
    } else if (hasRepeatedPattern(data.description)) {
      errors.description = "Deskripsi mengandung karakter yang diulang berlebihan"
    }
  }

  if (data.category !== undefined) {
    if (!data.category?.trim()) {
      errors.category = "Kategori harus dipilih"
    } else if (!VALID_CATEGORIES.includes(data.category)) {
      errors.category = "Kategori tidak valid"
    }
  }

  if (data.urgency !== undefined) {
    if (!data.urgency) {
      errors.urgency = "Tingkat urgensi harus dipilih"
    } else if (!VALID_URGENCY_LEVELS.includes(data.urgency)) {
      errors.urgency = "Tingkat urgensi tidak valid"
    }
  }

  if (data.location !== undefined && data.location) {
    if (data.location.length > 100) {
      errors.location = "Lokasi maksimal 100 karakter"
    } else if (hasRepeatedPattern(data.location)) {
      errors.location = "Lokasi mengandung karakter yang diulang berlebihan"
    }
  }

  // Only validate name/class if they're being updated and report is not anonymous
  if (data.anonymous === false) {
    if (data.name !== undefined) {
      if (!data.name?.trim()) {
        errors.name = "Nama harus diisi jika tidak anonim"
      } else if (data.name.length < 2) {
        errors.name = "Nama minimal 2 karakter"
      } else if (data.name.length > 100) {
        errors.name = "Nama maksimal 100 karakter"
      } else if (hasRepeatedPattern(data.name)) {
        errors.name = "Nama mengandung karakter yang diulang berlebihan"
      }
    }

    if (data.class !== undefined) {
      if (!data.class?.trim()) {
        errors.class = "Kelas harus diisi jika tidak anonim"
      } else if (data.class.length > 20) {
        errors.class = "Kelas maksimal 20 karakter"
      } else if (hasRepeatedPattern(data.class)) {
        errors.class = "Kelas mengandung karakter yang diulang berlebihan"
      }
    }
  }

  if (data.contact !== undefined && data.contact) {
    if (data.contact.length > 100) {
      errors.contact = "Kontak maksimal 100 karakter"
    } else if (hasRepeatedPattern(data.contact)) {
      errors.contact = "Kontak mengandung karakter yang diulang berlebihan"
    }
  }

  // Bullying specific validations
  if (data.hasInjuries !== undefined && !["ya", "tidak"].includes(data.hasInjuries)) {
    errors.hasInjuries = "Pilihan luka tidak valid"
  }

  if (data.injuryDescription !== undefined) {
    if (data.hasInjuries === "ya" && !data.injuryDescription?.trim()) {
      errors.injuryDescription = "Jelaskan kondisi luka yang dialami"
    } else if (data.injuryDescription && hasRepeatedPattern(data.injuryDescription)) {
      errors.injuryDescription = "Deskripsi luka mengandung karakter yang diulang berlebihan"
    } else if (data.injuryDescription && data.injuryDescription.length > 500) {
      errors.injuryDescription = "Deskripsi luka maksimal 500 karakter"
    }
  }

  if (data.bullyingType !== undefined && !VALID_BULLYING_TYPES.includes(data.bullyingType)) {
    errors.bullyingType = "Tipe bullying tidak valid"
  }

  if (data.frequency !== undefined && !VALID_FREQUENCY_OPTIONS.includes(data.frequency)) {
    errors.frequency = "Frekuensi tidak valid"
  }

  if (data.witnesses !== undefined && data.witnesses && data.witnesses.length > 500) {
    errors.witnesses = "Informasi saksi maksimal 500 karakter"
  }

  if (data.previousReports !== undefined && data.previousReports && data.previousReports.length > 500) {
    errors.previousReports = "Laporan sebelumnya maksimal 500 karakter"
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function sanitizeUpdateInput(input: string): string {
  // Remove potentially harmful characters and trim whitespace
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove HTML tags
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, "") // Remove event handlers
}