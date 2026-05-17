import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class CodePipeline extends Model {
  declare id: number
  declare name: string
  declare description: string | null
  declare steps: string // JSON array of { module_id, params, order }
  declare is_active: boolean
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

CodePipeline.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  steps: { type: DataTypes.TEXT, allowNull: false, defaultValue: '[]' },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { sequelize, tableName: 'code_pipelines', timestamps: true })
