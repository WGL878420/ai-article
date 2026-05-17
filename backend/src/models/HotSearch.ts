import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class HotSearch extends Model {
  declare id: number
  declare source: string
  declare title: string
  declare heat: number
  declare url: string | null
  declare rank: number
  declare cached_at: Date
}

HotSearch.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  source: { type: DataTypes.STRING(50), allowNull: false },
  title: { type: DataTypes.STRING(500), allowNull: false },
  heat: { type: DataTypes.INTEGER, defaultValue: 0 },
  url: { type: DataTypes.STRING(500), allowNull: true },
  rank: { type: DataTypes.INTEGER, defaultValue: 0 },
  cached_at: { type: DataTypes.DATE, allowNull: false },
}, { sequelize, tableName: 'hot_searches', timestamps: false })
