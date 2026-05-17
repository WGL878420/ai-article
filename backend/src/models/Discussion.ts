import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class Discussion extends Model {
  declare id: number
  declare user_id: number
  declare parent_discussion_id: number | null
  declare fork_at_message_id: number | null
  declare fork_label: string | null
  declare template_id: number | null
  declare title: string
  declare topic: string
  declare constraints: string | null
  declare status: 'running' | 'completed' | 'stopped'
  declare total_rounds: number
  declare max_rounds: number
  declare stop_condition: 'rounds' | 'consensus' | 'token_budget' | 'manual'
  declare stop_by_consensus: boolean
  declare stop_consensus_threshold: number
  declare token_budget: number | null
  declare total_tokens: number
  declare summary: string | null
  declare readonly createdAt: Date
  declare readonly updatedAt: Date
}

Discussion.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  parent_discussion_id: { type: DataTypes.INTEGER, allowNull: true },
  fork_at_message_id: { type: DataTypes.INTEGER, allowNull: true },
  fork_label: { type: DataTypes.TEXT, allowNull: true },
  template_id: { type: DataTypes.INTEGER, allowNull: true },
  title: { type: DataTypes.STRING(200), allowNull: false },
  topic: { type: DataTypes.TEXT, allowNull: false },
  constraints: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'running' },
  total_rounds: { type: DataTypes.INTEGER, defaultValue: 0 },
  max_rounds: { type: DataTypes.INTEGER, defaultValue: 3 },
  stop_condition: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'rounds' },
  stop_by_consensus: { type: DataTypes.BOOLEAN, defaultValue: false },
  stop_consensus_threshold: { type: DataTypes.FLOAT, defaultValue: 0.8 },
  token_budget: { type: DataTypes.INTEGER, allowNull: true },
  total_tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
  summary: { type: DataTypes.TEXT, allowNull: true },
}, { sequelize, tableName: 'discussions', timestamps: true })
