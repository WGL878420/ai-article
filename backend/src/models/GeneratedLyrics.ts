import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class GeneratedLyrics extends Model {
  declare id: number
  declare prompt: string
  declare lyrics_content: string
  declare mode: string
  declare provider: string
  declare model_name: string
  declare article_id: number | null
  declare readonly createdAt: Date
}

GeneratedLyrics.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  prompt: { type: DataTypes.TEXT, allowNull: false },
  lyrics_content: { type: DataTypes.TEXT, allowNull: false },
  mode: { type: DataTypes.STRING(50), defaultValue: 'write_full_song' },
  provider: { type: DataTypes.STRING(50), allowNull: false },
  model_name: { type: DataTypes.STRING(100), allowNull: false },
  article_id: { type: DataTypes.INTEGER, allowNull: true },
}, { sequelize, tableName: 'generated_lyrics', timestamps: true, updatedAt: false })
