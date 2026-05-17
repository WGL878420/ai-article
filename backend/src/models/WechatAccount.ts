import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class WechatAccount extends Model {
  declare id: number
  declare name: string
  declare appid: string
  declare secret: string
  declare author: string
  declare status: 'enabled' | 'disabled'
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

WechatAccount.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  appid: { type: DataTypes.STRING(50), allowNull: false },
  secret: { type: DataTypes.TEXT, allowNull: false },
  author: { type: DataTypes.STRING(50), allowNull: true },
  status: { type: DataTypes.ENUM('enabled', 'disabled'), defaultValue: 'enabled' },
}, { sequelize, tableName: 'wechat_accounts', timestamps: true })
