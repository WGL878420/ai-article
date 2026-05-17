import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class DocumentOperation extends Model {
  declare id: number
  declare doc_id: number
  declare user_id: number | null
  declare op_type: 'edit' | 'comment_add' | 'comment_reply' | 'comment_resolve' | 'version_save' | 'version_restore' | 'html_block_edit' | 'create'
  declare summary: string
  declare content_diff: string | null
  declare yjs_update: Buffer | null
  declare selection: object | null
  declare comment_id: number | null
  declare readonly created_at: Date
}

DocumentOperation.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doc_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: true },
  op_type: { type: DataTypes.ENUM('edit', 'comment_add', 'comment_reply', 'comment_resolve', 'version_save', 'version_restore', 'html_block_edit', 'create'), allowNull: false },
  summary: { type: DataTypes.STRING(500), allowNull: false },
  content_diff: { type: DataTypes.TEXT, allowNull: true },
  yjs_update: { type: DataTypes.BLOB('long'), allowNull: true },
  selection: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: DocumentOperation) {
      const raw = this.getDataValue('selection') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: DocumentOperation, value: object | null) {
      this.setDataValue('selection' as any, value ? JSON.stringify(value) : null)
    },
  },
  comment_id: { type: DataTypes.INTEGER, allowNull: true },
}, { sequelize, tableName: 'document_operations', timestamps: true, updatedAt: false })
