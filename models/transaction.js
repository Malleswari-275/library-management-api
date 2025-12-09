import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Book from "./book.js";     // ✅ Works with default export
import Member from "./member.js"; // ✅ Works with default export

const Transaction = sequelize.define("Transaction", {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  book_id: { type: DataTypes.INTEGER, allowNull: false },
  member_id: { type: DataTypes.INTEGER, allowNull: false },
  borrowed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  due_date: { type: DataTypes.DATE, allowNull: false },
  returned_at: { type: DataTypes.DATE, allowNull: true },
  status: { type: DataTypes.ENUM("active","returned","overdue"), defaultValue: "active" },
}, { tableName: "transactions", timestamps: false });

// Associations
Book.hasMany(Transaction, { foreignKey: "book_id" });
Transaction.belongsTo(Book, { foreignKey: "book_id" });

Member.hasMany(Transaction, { foreignKey: "member_id" });
Transaction.belongsTo(Member, { foreignKey: "member_id" });

export default Transaction;
