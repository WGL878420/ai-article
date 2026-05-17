import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class TokenLog extends Model {
  declare id: number
  declare article_id: number | null
  declare model_id: number
  declare step: string
  declare prompt_tokens: number
  declare completion_tokens: number
  declare total_tokens: number
  declare cost: number
  declare readonly created_at: Date
}

TokenLog.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  article_id: { type: DataTypes.INTEGER, allowNull: true },
  model_id: { type: DataTypes.INTEGER, allowNull: false },
  step: { type: DataTypes.STRING(50), allowNull: false },
  prompt_tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
  completion_tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
  cost: { type: DataTypes.DECIMAL(10, 6), defaultValue: 0 },
}, { sequelize, tableName: 'token_logs', timestamps: true, updatedAt: false })
