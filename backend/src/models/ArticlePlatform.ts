import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class ArticlePlatform extends Model {
  declare id: number
  declare article_id: number
  declare platform_id: number
}

ArticlePlatform.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  article_id: { type: DataTypes.INTEGER, allowNull: false },
  platform_id: { type: DataTypes.INTEGER, allowNull: false },
}, {
  sequelize,
  tableName: 'article_platforms',
  timestamps: false,
})
