import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class HtmlTemplate extends Model {
  declare id: number
  declare name: string
  declare category: string
  declare description: string | null
  declare html_content: string
  declare thumbnail: string | null
  declare is_default: boolean
  declare sort_order: number
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

HtmlTemplate.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  category: { type: DataTypes.STRING(50), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  html_content: { type: DataTypes.TEXT, allowNull: false },
  thumbnail: { type: DataTypes.TEXT, allowNull: true },
  is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { sequelize, tableName: 'html_templates', timestamps: true })
