import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export class CodeSymbol extends Model {
  declare id: number
  declare project_id: number
  declare file_path: string
  declare name: string
  declare kind: 'function' | 'class' | 'method' | 'interface' | 'type' | 'variable' | 'import' | 'export'
  declare line: number
  declare signature: string | null
  declare doc_comment: string | null
  declare readonly created_at: Date
}

CodeSymbol.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  project_id: { type: DataTypes.INTEGER, allowNull: false },
  file_path: { type: DataTypes.STRING(500), allowNull: false },
  name: { type: DataTypes.STRING(200), allowNull: false },
  kind: { type: DataTypes.ENUM('function', 'class', 'method', 'interface', 'type', 'variable', 'import', 'export'), allowNull: false },
  line: { type: DataTypes.INTEGER, allowNull: false },
  signature: { type: DataTypes.TEXT, allowNull: true },
  doc_comment: { type: DataTypes.TEXT, allowNull: true },
}, {
  sequelize,
  tableName: 'code_symbols',
  timestamps: true,
  updatedAt: false,
  indexes: [
    { fields: ['project_id'] },
    { fields: ['project_id', 'name'] },
    { fields: ['project_id', 'kind'] },
  ],
})
