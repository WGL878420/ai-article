import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class CreativeModel extends Model {
  declare id: number
  declare name: string
  declare provider: string
  declare model_type: 'lyrics' | 'music'
  declare model_name: string
  declare base_url: string | null
  declare api_key: string | null
  declare lyrics_mode: string | null
  declare audio_sample_rate: number | null
  declare audio_bitrate: number | null
  declare audio_format: string | null
  declare status: 'enabled' | 'disabled'
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

CreativeModel.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  provider: { type: DataTypes.STRING(50), defaultValue: 'minimax' },
  model_type: { type: DataTypes.ENUM('lyrics', 'music'), allowNull: false },
  model_name: { type: DataTypes.STRING(100), allowNull: false, defaultValue: '' },
  base_url: { type: DataTypes.STRING(500), allowNull: true },
  api_key: { type: DataTypes.TEXT, allowNull: true },
  lyrics_mode: { type: DataTypes.STRING(50), allowNull: true },
  audio_sample_rate: { type: DataTypes.INTEGER, allowNull: true },
  audio_bitrate: { type: DataTypes.INTEGER, allowNull: true },
  audio_format: { type: DataTypes.STRING(10), allowNull: true, defaultValue: 'mp3' },
  status: { type: DataTypes.ENUM('enabled', 'disabled'), defaultValue: 'enabled' },
}, { sequelize, tableName: 'creative_models', timestamps: true })
