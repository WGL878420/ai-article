import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class Article extends Model {
  declare id: number
  declare title: string
  declare content: string
  declare summary: string | null
  declare tags: string | null
  declare status: 'draft' | 'published' | 'failed'
  declare model_id: number | null
  declare style_id: number | null
  declare article_type: string | null
  declare prompt: string | null
  declare seo_title: string | null
  declare cover_image: string | null
  declare total_tokens: number
  declare total_cost: number
  declare read_time: number | null
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

Article.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  content: { type: DataTypes.TEXT('long'), allowNull: true },
  summary: { type: DataTypes.STRING(1000), allowNull: true },
  tags: { type: DataTypes.STRING(500), allowNull: true },
  status: { type: DataTypes.ENUM('draft', 'published', 'failed'), defaultValue: 'draft' },
  model_id: { type: DataTypes.INTEGER, allowNull: true },
  style_id: { type: DataTypes.INTEGER, allowNull: true },
  article_type: { type: DataTypes.STRING(50), allowNull: true },
  prompt: { type: DataTypes.TEXT, allowNull: true },
  seo_title: { type: DataTypes.STRING(500), allowNull: true },
  cover_image: { type: DataTypes.STRING(500), allowNull: true },
  total_tokens: { type: DataTypes.INTEGER, defaultValue: 0 },
  total_cost: { type: DataTypes.DECIMAL(10, 6), defaultValue: 0 },
  read_time: { type: DataTypes.INTEGER, allowNull: true },
}, { sequelize, tableName: 'articles', timestamps: true })
