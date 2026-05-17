import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class Project extends Model {
  declare id: number
  declare name: string
  declare description: string | null
  declare git_url: string | null
  declare branch: string
  declare local_path: string
  declare status: 'cloning' | 'ready' | 'error'
  declare error_message: string | null
  declare indexed: boolean
  declare symbol_count: number
  declare last_indexed_at: Date | null
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

Project.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  git_url: { type: DataTypes.STRING(500), allowNull: true },
  branch: { type: DataTypes.STRING(100), defaultValue: 'main' },
  local_path: { type: DataTypes.STRING(500), allowNull: false },
  status: { type: DataTypes.ENUM('cloning', 'ready', 'error'), defaultValue: 'cloning' },
  error_message: { type: DataTypes.TEXT, allowNull: true },
  indexed: { type: DataTypes.BOOLEAN, defaultValue: false },
  symbol_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  last_indexed_at: { type: DataTypes.DATE, allowNull: true },
}, { sequelize, tableName: 'projects', timestamps: true })
