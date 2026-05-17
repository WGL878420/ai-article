import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class CodeInjection extends Model {
  declare id: number
  declare name: string
  declare description: string | null
  declare injection_type: 'content' | 'page_script' | 'page_style' | 'prompt' | 'platform'
  declare code: string
  declare language: string | null
  declare platform: string | null
  declare hook_point: string | null
  declare placement: 'replace_marker' | 'before' | 'after' | null
  declare marker: string | null
  declare params_schema: string | null
  declare output_key: string | null
  declare category: string | null
  declare is_active: boolean
  declare sort_order: number
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

CodeInjection.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  injection_type: { type: DataTypes.ENUM('content', 'page_script', 'page_style', 'prompt', 'platform'), allowNull: false },
  code: { type: DataTypes.TEXT('long'), allowNull: false },
  language: { type: DataTypes.STRING(20), allowNull: true },
  platform: { type: DataTypes.STRING(50), allowNull: true },
  hook_point: { type: DataTypes.STRING(50), allowNull: true },
  placement: { type: DataTypes.ENUM('replace_marker', 'before', 'after'), allowNull: true },
  marker: { type: DataTypes.STRING(100), allowNull: true },
  params_schema: { type: DataTypes.TEXT, allowNull: true },
  output_key: { type: DataTypes.STRING(50), allowNull: true },
  category: { type: DataTypes.STRING(50), allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { sequelize, tableName: 'code_injections', timestamps: true })
