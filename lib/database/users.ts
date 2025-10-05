import { getDatabase } from "../mongodb"
import { type User, UserCollectionName } from "../models/User"
import { ObjectId } from "mongodb"
import { hashPassword } from "../auth"

export async function createUser(
  userData: Omit<User, "_id" | "createdAt" | "updatedAt" | "password"> & { password: string },
): Promise<User> {
  const db = await getDatabase()
  const users = db.collection<User>(UserCollectionName)

  // Check if user already exists
  const existingUser = await users.findOne({
    $or: [{ username: userData.username }, { email: userData.email }],
  })

  if (existingUser) {
    throw new Error("User with this username or email already exists")
  }

  const hashedPassword = await hashPassword(userData.password)

  const newUser: User = {
    ...userData,
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true,
  }

  const result = await users.insertOne(newUser)
  return { ...newUser, _id: result.insertedId }
}

export async function getUserByUsername(username: string): Promise<User | null> {
  const db = await getDatabase()
  const users = db.collection<User>(UserCollectionName)

  return users.findOne({ username, isActive: true })
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const db = await getDatabase()
  const users = db.collection<User>(UserCollectionName)

  return users.findOne({ email, isActive: true })
}

export async function getUserById(id: string): Promise<User | null> {
  const db = await getDatabase()
  const users = db.collection<User>(UserCollectionName)

  return users.findOne({ _id: new ObjectId(id), isActive: true })
}

export async function updateUser(id: string, updateData: Partial<User>): Promise<User | null> {
  const db = await getDatabase()
  const users = db.collection<User>(UserCollectionName)

  const result = await users.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...updateData,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  )

  return result
}

export async function initializeDefaultAdmin(): Promise<void> {
  const db = await getDatabase()
  const users = db.collection<User>(UserCollectionName)

  // Check if admin already exists
  const existingAdmin = await users.findOne({ role: "admin" })

  if (!existingAdmin) {
    await createUser({
      username: "admin",
      email: "admin@school.id",
      password: "admin123", // This should be changed in production
      role: "admin",
      fullName: "Administrator OSIS",
    })
    console.log("Default admin user created: admin/admin123")
  }
}
