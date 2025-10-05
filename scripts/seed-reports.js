const { MongoClient } = require("mongodb")

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const DB_NAME = "lapor_osis"

const sampleReports = [
  {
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
    response: "Sedang menunggu tukang untuk perbaikan keran.",
    anonymous: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-16"),
  },
  {
    id: "LPR-XYZ789GHI",
    title: "Bullying verbal di kelas",
    category: "Bullying/Perundungan",
    status: "Dalam Proses",
    urgency: "tinggi",
    location: "Ruang kelas XI IPS 1",
    date: "2024-01-14",
    description: "Saya sering diejek dan dihina oleh teman sekelas",
    reporter: "Anonim",
    response: "Sedang dalam proses investigasi dan konseling.",
    anonymous: true,
    hasInjuries: "tidak",
    bullyingType: "verbal",
    frequency: "daily",
    witnesses: "Beberapa teman sekelas melihat kejadian ini",
    previousReports: "Sudah lapor ke wali kelas tapi tidak ada tindakan",
    evidenceCount: 2,
    evidenceFiles: [
      {
        name: "bukti_chat.jpg",
        size: 2048576,
        type: "image/jpeg",
        url: "/placeholder-m0ik0.png",
        uploadedAt: new Date("2024-01-14"),
      },
      {
        name: "video_kejadian.mp4",
        size: 15728640,
        type: "video/mp4",
        url: "/placeholder-dir3s.png",
        uploadedAt: new Date("2024-01-14"),
      },
    ],
    createdAt: new Date("2024-01-14"),
    updatedAt: new Date("2024-01-16"),
  },
  {
    id: "LPR-GHI789",
    title: "Kantin Kurang Bersih",
    category: "Kebersihan",
    status: "Menunggu",
    urgency: "rendah",
    location: "Kantin",
    date: "2024-01-13",
    description: "Meja dan kursi di kantin sering kotor dan tidak dibersihkan secara rutin.",
    reporter: "Sari P. (XI IPA 1)",
    response: "",
    anonymous: false,
    name: "Sari Permata",
    class: "XI IPA 1",
    contact: "081987654321",
    contactInfo: {
      name: "Sari Permata",
      class: "XI IPA 1",
      phone: "081987654321",
      email: "sari.permata@student.school.id",
    },
    createdAt: new Date("2024-01-13"),
    updatedAt: new Date("2024-01-13"),
  },
]

async function seedReports() {
  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db(DB_NAME)
    const reports = db.collection("reports")

    // Clear existing reports
    await reports.deleteMany({})
    console.log("Cleared existing reports")

    // Insert sample reports
    await reports.insertMany(sampleReports)
    console.log(`Inserted ${sampleReports.length} sample reports`)

    console.log("Report seeding completed successfully!")
  } catch (error) {
    console.error("Report seeding failed:", error)
    process.exit(1)
  } finally {
    await client.close()
  }
}

seedReports()
