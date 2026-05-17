import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class DocumentComment extends Model {
  declare id: number
  declare doc_id: number
  declare user_id: number | null
  declare content: string
  declare selection: object | null
  declare parent_id: number | null
  declare resolved: boolean
  declare readonly created_at: Date
  declare readonly updated_at: Date
}

DocumentComment.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doc_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  content: { type: DataTypes.TEXT, allowNull: false },
  selection: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: DocumentComment) {
      const raw = this.getDataValue('selection') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: DocumentComment, value: object | null) {
      this.setDataValue('selection' as any, value ? JSON.stringify(value) : null)
    },
  },
  parent_id: { type: DataTypes.INTEGER, allowNull: true },
  resolved: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, tableName: 'document_comments', timestamps: true })
