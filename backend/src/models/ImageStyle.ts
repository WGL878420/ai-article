import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class ImageStyle extends Model {
  declare id: number
  declare name: string
  declare prompt_template: string | null
  declare preview_url: string | null
  declare is_default: boolean
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

ImageStyle.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(50), allowNull: false },
  prompt_template: { type: DataTypes.TEXT, allowNull: true },
  preview_url: { type: DataTypes.STRING(500), allowNull: true },
  is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, tableName: 'image_styles', timestamps: true })
