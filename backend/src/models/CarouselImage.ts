import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class CarouselImage extends Model {
  declare id: number
  declare slide_index: number
  declare title: string
  declare image_url: string
  declare prompt: string
  declare size: string
  declare readonly createdAt: Date
  declare readonly updatedAt: Date
}

CarouselImage.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  slide_index: { type: DataTypes.INTEGER, allowNull: false, unique: true },
  title: { type: DataTypes.STRING(100), allowNull: false },
  image_url: { type: DataTypes.TEXT, allowNull: false },
  prompt: { type: DataTypes.TEXT, allowNull: false },
  size: { type: DataTypes.STRING(20), defaultValue: '1792x1024' },
}, { sequelize, tableName: 'carousel_images', timestamps: true })
