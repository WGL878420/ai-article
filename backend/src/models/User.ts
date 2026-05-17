import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class User extends Model {
  declare id: number
  declare email: string
  declare password_hash: string
  declare username: string
  declare nickname: string
  declare avatar_url: string | null
  declare avatar_color: string
  declare bio: string | null
  declare status: 'active' | 'disabled'
  declare last_login_at: Date | null
  declare license_id: string | null
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

User.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  username: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  nickname: { type: DataTypes.STRING(100), allowNull: false },
  avatar_url: { type: DataTypes.STRING(500), allowNull: true },
  avatar_color: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '#4F46E5' },
  bio: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'active' },
  last_login_at: { type: DataTypes.DATE, allowNull: true },
  license_id: { type: DataTypes.STRING(100), allowNull: true },
}, { sequelize, tableName: 'users', timestamps: true })
