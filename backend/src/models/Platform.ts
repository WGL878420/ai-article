import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class Platform extends Model {
  declare id: number
  declare name: string
  declare type: string
  declare auth_status: 'unauthorized' | 'authorized' | 'expired'
  declare auth_info: string | null
  declare status: 'enabled' | 'disabled'
  declare last_auth_at: Date | null
  declare constraints: object | null
  declare publish_method: 'server-api' | 'browser-extension' | 'local'
  declare api_config: object | null
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

Platform.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  type: { type: DataTypes.STRING(50), allowNull: false },
  auth_status: { type: DataTypes.ENUM('unauthorized', 'authorized', 'expired'), defaultValue: 'unauthorized' },
  auth_info: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.ENUM('enabled', 'disabled'), defaultValue: 'enabled' },
  last_auth_at: { type: DataTypes.DATE, allowNull: true },
  constraints: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: Platform) {
      const raw = this.getDataValue('constraints') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: Platform, value: object | null) {
      this.setDataValue('constraints' as any, value ? JSON.stringify(value) : null)
    },
  },
  publish_method: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'browser-extension',
  },
  api_config: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: Platform) {
      const raw = this.getDataValue('api_config') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: Platform, value: object | null) {
      this.setDataValue('api_config' as any, value ? JSON.stringify(value) : null)
    },
  },
}, { sequelize, tableName: 'platforms', timestamps: true })
