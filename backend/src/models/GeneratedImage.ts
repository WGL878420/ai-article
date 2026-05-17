import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class GeneratedImage extends Model {
  declare id: number
  declare prompt: string
  declare image_url: string
  declare provider: string
  declare model_name: string
  declare article_id: number | null
  declare size: string
  declare readonly createdAt: Date
}

GeneratedImage.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  prompt: { type: DataTypes.TEXT, allowNull: false },
  image_url: { type: DataTypes.TEXT, allowNull: false },
  provider: { type: DataTypes.STRING(50), allowNull: false },
  model_name: { type: DataTypes.STRING(100), allowNull: false },
  article_id: { type: DataTypes.INTEGER, allowNull: true },
  size: { type: DataTypes.STRING(20), defaultValue: '1024x1024' },
}, { sequelize, tableName: 'generated_images', timestamps: true, updatedAt: false })
