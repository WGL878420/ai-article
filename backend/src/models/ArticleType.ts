import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class ArticleType extends Model {
  declare id: number
  declare name: string
  declare description: string | null
  declare structure_template: string | null
  declare writing_prompt: string | null
  declare seo_prompt: string | null
  declare icon: string | null
  declare sort_order: number
  declare is_default: boolean
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

ArticleType.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(50), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  structure_template: { type: DataTypes.TEXT, allowNull: true },
  writing_prompt: { type: DataTypes.TEXT, allowNull: true },
  seo_prompt: { type: DataTypes.TEXT, allowNull: true },
  icon: { type: DataTypes.STRING(50), allowNull: true },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, tableName: 'article_types', timestamps: true })
