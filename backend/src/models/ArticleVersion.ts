import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class ArticleVersion extends Model {
  declare id: number
  declare article_id: number
  declare version: number
  declare title: string
  declare content: string
  declare summary: string | null
  declare readonly created_at: Date
}

ArticleVersion.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  article_id: { type: DataTypes.INTEGER, allowNull: false },
  version: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(500), allowNull: false },
  content: { type: DataTypes.TEXT('long'), allowNull: false },
  summary: { type: DataTypes.STRING(1000), allowNull: true },
}, { sequelize, tableName: 'article_versions', timestamps: true, updatedAt: false })
