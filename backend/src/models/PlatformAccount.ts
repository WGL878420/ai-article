import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class PlatformAccount extends Model {
  declare id: number
  declare platform_id: number
  declare label: string
  declare account_name: string | null
  declare session_key: string
  declare auth_type: 'api_credentials' | 'browser_session' | 'none'
  declare credentials: string | null
  declare platform_config: object | null
  declare auth_status: 'unauthenticated' | 'authenticated' | 'expired'
  declare status: 'enabled' | 'disabled'
  declare last_auth_at: Date | null
  declare readonly created_at: Date
}

PlatformAccount.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  platform_id: { type: DataTypes.INTEGER, allowNull: false },
  label: { type: DataTypes.STRING(100), allowNull: false },
  account_name: { type: DataTypes.STRING(100), allowNull: true },
  session_key: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
  auth_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'browser_session',
  },
  credentials: { type: DataTypes.TEXT, allowNull: true },
  platform_config: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: PlatformAccount) {
      const raw = this.getDataValue('platform_config') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: PlatformAccount, value: object | null) {
      this.setDataValue('platform_config' as any, value ? JSON.stringify(value) : null)
    },
  },
  auth_status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'unauthenticated',
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'enabled',
  },
  last_auth_at: { type: DataTypes.DATE, allowNull: true },
}, { sequelize, tableName: 'platform_accounts', timestamps: true, updatedAt: false })
