
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Create or open the database
const db = new Database(path.join(__dirname, "voxkhata.db"));

db.pragma("journal_mode = WAL");

// Create transactions table
db.exec(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

// Check whether the database is empty
const count = db.prepare("SELECT COUNT(*) AS total FROM transactions").get();

if (count.total === 0) {
  const insert = db.prepare(
    "INSERT INTO transactions (title, type, amount) VALUES (?, ?, ?)"
  );

  insert.run("Vegetable Sales", "Sale", 2500);
  insert.run("Fresh Stock Purchase", "Expense", 800);
  insert.run("Tea Sales", "Sale", 1200);
  insert.run("Shop Electricity", "Expense", 300);
}

// Test endpoint
app.get("/", (req, res) => {
  res.json({ message: "VoxKhata backend is running!" });
});

// Get all transactions
app.get("/api/transactions", (req, res) => {
  const transactions = db.prepare(
    "SELECT * FROM transactions ORDER BY id DESC"
  ).all();

  res.json(transactions);
});

// Add a transaction
app.post("/api/transactions", (req, res) => {
  const { title, type, amount } = req.body;

  const validTypes = ["Sale", "Expense", "Credit"];

  if (
    typeof title !== "string" ||
    !title.trim() ||
    !validTypes.includes(type) ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      error: "Please provide a valid title, type and positive amount."
    });
  }

  const result = db.prepare(
    "INSERT INTO transactions (title, type, amount) VALUES (?, ?, ?)"
  ).run(title.trim(), type, amount);

  const transaction = db.prepare(
    "SELECT * FROM transactions WHERE id = ?"
  ).get(result.lastInsertRowid);

  res.status(201).json(transaction);
});


// Update a transaction
app.put("/api/transactions/:id", (req, res) => {
    
  const { title, type, amount } = req.body;
  const id = Number(req.params.id);

  const validTypes = ["Sale", "Expense", "Credit"];

  if (
    !Number.isInteger(id) ||
    typeof title !== "string" ||
    !title.trim() ||
    !validTypes.includes(type) ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({ error: "Invalid transaction details." });
  }

  const result = db.prepare(`
    UPDATE transactions
    SET title = ?, type = ?, amount = ?
    WHERE id = ?
  `).run(title.trim(), type, amount, id);
console.log("EDIT DEBUG:", {
  id,
  changes: result.changes,
  database: db.name
});
  if (result.changes === 0) {
    return res.status(404).json({ error: "Transaction not found." });
  }

  const updated = db.prepare(
    "SELECT * FROM transactions WHERE id = ?"
  ).get(id);

  res.json(updated);
});

// Delete a transaction
app.delete("/api/transactions/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid transaction ID." });
  }

  const result = db.prepare(
    "DELETE FROM transactions WHERE id = ?"
  ).run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Transaction not found." });
  }

  res.json({ message: "Transaction deleted successfully." });
});

// Dashboard summary
app.get("/api/summary", (req, res) => {
  const overall = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'Sale' THEN amount ELSE 0 END), 0) AS sales,
      COALESCE(SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END), 0) AS expenses,
      COALESCE(SUM(CASE WHEN type = 'Credit' THEN amount ELSE 0 END), 0) AS pending
    FROM transactions
  `).get();

  const today = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'Sale' THEN amount ELSE 0 END), 0) AS sales,
      COALESCE(SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END), 0) AS expenses
    FROM transactions
    WHERE date(created_at) = date('now', 'localtime')
  `).get();

  const week = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'Sale' THEN amount ELSE 0 END), 0) AS sales,
      COALESCE(SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END), 0) AS expenses
    FROM transactions
    WHERE date(created_at) >= date('now', 'localtime', '-6 days')
  `).get();

  res.json({
    ...overall,
    profit: overall.sales - overall.expenses,
    today: {
      ...today,
      profit: today.sales - today.expenses
    },
    week: {
      ...week,
      profit: week.sales - week.expenses
    }
  });
});

app.listen(PORT, () => {
  console.log(`VoxKhata backend running at http://localhost:${PORT}`);
});
