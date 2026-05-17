import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class ImageModel extends Model {
  declare id: number
  declare name: string
  declare provider: 'openai' | 'stability' | 'minimax' | 'custom'
  declare model_name: string
  declare base_url: string | null
  declare api_key: string | null
  declare default_size: string
  declare default_style: string | null
  declare price_per_image: number
  declare status: 'enabled' | 'disabled'
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

ImageModel.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  provider: { type: DataTypes.ENUM('openai', 'stability', 'minimax', 'custom'), allowNull: false },
  model_name: { type: DataTypes.STRING(100), allowNull: false },
  base_url: { type: DataTypes.STRING(500), allowNull: true },
  api_key: { type: DataTypes.TEXT, allowNull: true },
  default_size: { type: DataTypes.STRING(20), defaultValue: '1024x1024' },
  default_style: { type: DataTypes.STRING(50), allowNull: true },
  price_per_image: { type: DataTypes.DECIMAL(10, 4), defaultValue: 0 },
  status: { type: DataTypes.ENUM('enabled', 'disabled'), defaultValue: 'enabled' },
}, { sequelize, tableName: 'image_models', timestamps: true })
