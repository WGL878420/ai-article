import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class CollaborativeDocument extends Model {
  declare id: number
  declare title: string
  declare yjs_state: Buffer | null
  declare html_blocks: object | null
  declare created_by: number | null
  declare status: 'active' | 'archived'
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

CollaborativeDocument.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(500), allowNull: false },
  yjs_state: { type: DataTypes.BLOB('long'), allowNull: true },
  html_blocks: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: CollaborativeDocument) {
      const raw = this.getDataValue('html_blocks') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: CollaborativeDocument, value: object | null) {
      this.setDataValue('html_blocks' as any, value ? JSON.stringify(value) : null)
    },
  },
  created_by: { type: DataTypes.INTEGER, allowNull: true },
  status: { type: DataTypes.ENUM('active', 'archived'), defaultValue: 'active' },
}, { sequelize, tableName: 'collaborative_documents', timestamps: true })
