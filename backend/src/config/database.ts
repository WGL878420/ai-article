import { Sequelize } from 'sequelize'
import path from 'path'
import os from 'os'
import dotenv from 'dotenv'
dotenv.config()

const dbPath = process.env.DB_STORAGE || path.join(os.homedir(), '.aiarticle', 'data.db')

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false,
  define: {
    timestamps: true,
    underscored: false,
  },
})

export { sequelize }

export async function testConnection(): Promise<boolean> {
  try {
    await sequelize.authenticate()
    console.log('[DB] SQLite connected —', dbPath)
    return true
  } catch (error) {
    console.error('[DB] SQLite connection failed:', error)
    return false
  }
}
