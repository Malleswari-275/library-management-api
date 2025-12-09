import express from "express";
import "./config/db.js"; // your database connection
import bookRoutes from "./routes/bookRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import fineRoutes from "./routes/fineRoutes.js";

const app = express();
app.use(express.json());

// Root endpoint
app.get("/", (req, res) => {
  res.send("Library Management API is running...");
});

// Use routes
app.use("/books", bookRoutes);
app.use("/members", memberRoutes);
app.use("/transactions", transactionRoutes);
app.use("/fines", fineRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
