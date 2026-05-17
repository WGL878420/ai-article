import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class Skill extends Model {
  declare id: number
  declare name: string
  declare description: string
  declare category: string
  declare prompt_augment: string
  declare icon: string
  declare source_url: string | null
  declare is_active: boolean
  declare readonly createdAt: Date
  declare readonly updatedAt: Date
}

Skill.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  description: { type: DataTypes.STRING(500), allowNull: true },
  category: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '通用' },
  prompt_augment: { type: DataTypes.TEXT, allowNull: false },
  icon: { type: DataTypes.STRING(10), allowNull: false, defaultValue: '🛠️' },
  source_url: { type: DataTypes.STRING(500), allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { sequelize, tableName: 'skills', timestamps: true })
