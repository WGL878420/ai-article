import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class DiscussionMessage extends Model {
  declare id: number
  declare discussion_id: number
  declare participant_id: number | null
  declare round: number
  declare role_type: string | null
  declare role_label: string | null
  declare model_name: string | null
  declare content: string
  declare is_user_message: boolean
  declare tokens: number
  declare readonly createdAt: Date
}

DiscussionMessage.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  discussion_id: { type: DataTypes.INTEGER, allowNull: false },
  participant_id: { type: DataTypes.INTEGER, allowNull: true },
  round: { type: DataTypes.INTEGER, defaultValue: 0 },
  role_type: { type: DataTypes.STRING(50), allowNull: true },
  role_label: { type: DataTypes.STRING(50), allowNull: true },
  model_name: { type: DataTypes.STRING(100), allowNull: true },
  content: { type: DataTypes.TEXT, allowNull: false },
  is_user_message: { type: DataTypes.BOOLEAN, defaultValue: false },
  tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { sequelize, tableName: 'discussion_messages', timestamps: true, updatedAt: false })
