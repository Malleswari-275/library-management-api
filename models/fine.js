import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Member from "./member.js";
import Transaction from "./transaction.js";

const Fine = sequelize.define("Fine", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  member_id: { type: DataTypes.INTEGER, allowNull: false },
  transaction_id: { type: DataTypes.INTEGER, allowNull: false },
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  paid_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: "fines",
  timestamps: false,
});

// Associations
Member.hasMany(Fine, { foreignKey: "member_id" });
Fine.belongsTo(Member, { foreignKey: "member_id" });

Transaction.hasOne(Fine, { foreignKey: "transaction_id" });
Fine.belongsTo(Transaction, { foreignKey: "transaction_id" });

export default Fine;
