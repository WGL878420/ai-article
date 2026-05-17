import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class DiscussionParticipant extends Model {
  declare id: number
  declare discussion_id: number
  declare model_id: number
  declare role_type: string
  declare role_label: string
  declare system_prompt: string | null
  declare sort_order: number
  declare is_synthesizer: boolean
  declare total_tokens: number
}

DiscussionParticipant.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  discussion_id: { type: DataTypes.INTEGER, allowNull: false },
  model_id: { type: DataTypes.INTEGER, allowNull: false },
  role_type: { type: DataTypes.STRING(50), allowNull: false },
  role_label: { type: DataTypes.STRING(50), allowNull: false },
  system_prompt: { type: DataTypes.TEXT, allowNull: true },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  is_synthesizer: { type: DataTypes.BOOLEAN, defaultValue: false },
  total_tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { sequelize, tableName: 'discussion_participants', timestamps: true, updatedAt: false })
