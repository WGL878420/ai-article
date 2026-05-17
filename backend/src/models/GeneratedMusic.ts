import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class GeneratedMusic extends Model {
  declare id: number
  declare prompt: string
  declare lyrics: string | null
  declare audio_url: string | null
  declare provider: string
  declare model_name: string
  declare article_id: number | null
  declare audio_sample_rate: number
  declare audio_bitrate: number
  declare audio_format: string
  declare duration: number | null
  declare status: 'pending' | 'completed' | 'failed'
  declare error_message: string | null
  declare readonly createdAt: Date
}

GeneratedMusic.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  prompt: { type: DataTypes.TEXT, allowNull: false },
  lyrics: { type: DataTypes.TEXT, allowNull: true },
  audio_url: { type: DataTypes.TEXT, allowNull: true },
  provider: { type: DataTypes.STRING(50), allowNull: false },
  model_name: { type: DataTypes.STRING(100), allowNull: false },
  article_id: { type: DataTypes.INTEGER, allowNull: true },
  audio_sample_rate: { type: DataTypes.INTEGER, defaultValue: 44100 },
  audio_bitrate: { type: DataTypes.INTEGER, defaultValue: 256000 },
  audio_format: { type: DataTypes.STRING(10), defaultValue: 'mp3' },
  duration: { type: DataTypes.FLOAT, allowNull: true },
  status: { type: DataTypes.ENUM('pending', 'completed', 'failed'), defaultValue: 'pending' },
  error_message: { type: DataTypes.TEXT, allowNull: true },
}, { sequelize, tableName: 'generated_music', timestamps: true, updatedAt: false })
