import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class PublishLog extends Model {
  declare id: number
  declare article_id: number
  declare platform_id: number
  declare account_id: number | null
  declare status: 'pending' | 'publishing' | 'success' | 'failed'
  declare platform_url: string | null
  declare external_id: string | null
  declare error_message: string | null
  declare retry_count: number
  declare published_at: Date | null
  declare readonly created_at: Date
}

PublishLog.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  article_id: { type: DataTypes.INTEGER, allowNull: false },
  platform_id: { type: DataTypes.INTEGER, allowNull: false },
  account_id: { type: DataTypes.INTEGER, allowNull: true },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'pending',
  },
  platform_url: { type: DataTypes.STRING(500), allowNull: true },
  external_id: { type: DataTypes.STRING(200), allowNull: true },
  error_message: { type: DataTypes.TEXT, allowNull: true },
  retry_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  published_at: { type: DataTypes.DATE, allowNull: true },
}, { sequelize, tableName: 'publish_logs', timestamps: true, updatedAt: false })
