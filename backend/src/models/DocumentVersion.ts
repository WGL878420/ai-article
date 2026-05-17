import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class DocumentVersion extends Model {
  declare id: number
  declare doc_id: number
  declare version: number
  declare snapshot: object | null
  declare created_by: number | null
  declare readonly created_at: Date
}

DocumentVersion.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  doc_id: { type: DataTypes.INTEGER, allowNull: false },
  version: { type: DataTypes.INTEGER, allowNull: false },
  snapshot: {
    type: DataTypes.TEXT,
    allowNull: true,
    get(this: DocumentVersion) {
      const raw = this.getDataValue('snapshot') as string | null
      return raw ? JSON.parse(raw) : null
    },
    set(this: DocumentVersion, value: object | null) {
      this.setDataValue('snapshot' as any, value ? JSON.stringify(value) : null)
    },
  },
  created_by: { type: DataTypes.INTEGER, allowNull: true },
}, { sequelize, tableName: 'document_versions', timestamps: true })
