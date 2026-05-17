import { DataTypes, Model as SeqModel } from 'sequelize'
import { sequelize } from '../config/database'

export class TextModel extends SeqModel {
  declare id: number
  declare name: string
  declare provider: string
  declare model_name: string
  declare base_url: string
  declare api_key: string
  declare price_per_1m_input: number
  declare price_per_1m_output: number
  declare status: 'enabled' | 'disabled'
  declare temperature: number
  declare max_tokens: number
  declare top_p: number
  declare top_k: number | null
  declare presence_penalty: number
  declare frequency_penalty: number
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

TextModel.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  provider: { type: DataTypes.STRING(50), allowNull: false },
  model_name: { type: DataTypes.STRING(100), allowNull: false },
  base_url: { type: DataTypes.STRING(500), allowNull: true },
  api_key: { type: DataTypes.TEXT, allowNull: true },
  price_per_1m_input: { type: DataTypes.DECIMAL(10, 4), defaultValue: 0 },
  price_per_1m_output: { type: DataTypes.DECIMAL(10, 4), defaultValue: 0 },
  status: { type: DataTypes.ENUM('enabled', 'disabled'), defaultValue: 'enabled' },
  temperature: { type: DataTypes.FLOAT, defaultValue: 0.4 },
  max_tokens: { type: DataTypes.INTEGER, defaultValue: 4096 },
  top_p: { type: DataTypes.FLOAT, defaultValue: 1.0 },
  top_k: { type: DataTypes.INTEGER, allowNull: true, defaultValue: null },
  presence_penalty: { type: DataTypes.FLOAT, defaultValue: 0 },
  frequency_penalty: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { sequelize, tableName: 'models', timestamps: true })
