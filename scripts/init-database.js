const { MongoClient } = require("mongodb")

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017"
const DB_NAME = "lapor_osis"

async function initializeDatabase() {
  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db(DB_NAME)

    // Create collections with indexes
    console.log("Creating collections and indexes...")

    // Users collection
    const users = db.collection("users")
    await users.createIndex({ username: 1 }, { unique: true })
    await users.createIndex({ email: 1 }, { unique: true })
    await users.createIndex({ role: 1 })
    await users.createIndex({ isActive: 1 })

    // Reports collection
    const reports = db.collection("reports")
    await reports.createIndex({ id: 1 }, { unique: true })
    await reports.createIndex({ status: 1 })
    await reports.createIndex({ category: 1 })
    await reports.createIndex({ urgency: 1 })
    await reports.createIndex({ createdAt: -1 })
    await reports.createIndex({ anonymous: 1 })

    // User sessions collection
    const sessions = db.collection("user_sessions")
    await sessions.createIndex({ userId: 1 })
    await sessions.createIndex({ refreshToken: 1 }, { unique: true })
    await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })

    console.log("Database initialization completed successfully!")

    // Create default admin user
    const bcrypt = require("bcryptjs")
    const existingAdmin = await users.findOne({ role: "admin" })

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("admin123", 12)
      await users.insertOne({
        username: "admin",
        email: "admin@school.id",
        password: hashedPassword,
        role: "admin",
        fullName: "Administrator OSIS",
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
      })
      console.log("Default admin user created: admin/admin123")
      console.log("⚠️  Please change the default password in production!")
    }
  } catch (error) {
    console.error("Database initialization failed:", error)
    process.exit(1)
  } finally {
    await client.close()
  }
}

initializeDatabase()
