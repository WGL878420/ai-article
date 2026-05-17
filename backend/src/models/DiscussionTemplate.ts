import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class DiscussionTemplate extends Model {
  declare id: number
  declare user_id: number
  declare name: string
  declare is_default: boolean
  declare readonly createdAt: Date
}

DiscussionTemplate.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, tableName: 'discussion_templates', timestamps: true, updatedAt: false })
