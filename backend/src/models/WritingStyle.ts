import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class WritingStyle extends Model {
  declare id: number
  declare name: string
  declare description: string
  declare prompt_template: string
  declare is_default: boolean
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

WritingStyle.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  prompt_template: { type: DataTypes.TEXT, allowNull: true },
  is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, tableName: 'writing_styles', timestamps: true })
