import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class InviteCode extends Model {
  declare id: number
  declare code: string
  declare used_by: number | null
  declare used_at: Date | null
  declare max_uses: number
  declare readonly created_at: Date
}

InviteCode.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING(32), allowNull: false, unique: true },
  used_by: { type: DataTypes.INTEGER, allowNull: true },
  used_at: { type: DataTypes.DATE, allowNull: true },
  max_uses: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
}, { sequelize, tableName: 'invite_codes', timestamps: true, updatedAt: false })
