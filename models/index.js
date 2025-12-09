import Book from "./book.js";
import Member from "./member.js";
import Transaction from "./transaction.js";
import Fine from "./fine.js";

// Setup associations
Book.hasMany(Transaction, { foreignKey: "book_id" });
Transaction.belongsTo(Book, { foreignKey: "book_id" });

Member.hasMany(Transaction, { foreignKey: "member_id" });
Transaction.belongsTo(Member, { foreignKey: "member_id" });

Member.hasMany(Fine, { foreignKey: "member_id" });
Fine.belongsTo(Member, { foreignKey: "member_id" });

Transaction.hasOne(Fine, { foreignKey: "transaction_id" });
Fine.belongsTo(Transaction, { foreignKey: "transaction_id" });

export { Book, Member, Transaction, Fine };
