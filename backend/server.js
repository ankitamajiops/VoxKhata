
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Connect to Supabase PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Test endpoint
app.get("/", (req, res) => {
  res.json({ message: "VoxKhata backend is running!" });
});

// Get all transactions
app.get("/api/transactions", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, title, type, amount::float8 AS amount, created_at
      FROM transactions
      ORDER BY id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("GET transactions error:", error);
    res.status(500).json({ error: "Could not fetch transactions." });
  }
});

// Add a transaction
app.post("/api/transactions", async (req, res) => {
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
      error: "Please provide a valid title, type and positive amount.",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO transactions (title, type, amount)
       VALUES ($1, $2, $3)
       RETURNING id, title, type, amount::float8 AS amount, created_at`,
      [title.trim(), type, amount]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("POST transaction error:", error);
    res.status(500).json({ error: "Could not add transaction." });
  }
});

// Update a transaction
app.put("/api/transactions/:id", async (req, res) => {
  const { title, type, amount } = req.body;
  const id = Number(req.params.id);
  const validTypes = ["Sale", "Expense", "Credit"];

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    typeof title !== "string" ||
    !title.trim() ||
    !validTypes.includes(type) ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      error: "Invalid transaction details.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE transactions
       SET title = $1, type = $2, amount = $3
       WHERE id = $4
       RETURNING id, title, type, amount::float8 AS amount, created_at`,
      [title.trim(), type, amount, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Transaction not found.",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("PUT transaction error:", error);
    res.status(500).json({ error: "Could not update transaction." });
  }
});

// Delete a transaction
app.delete("/api/transactions/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid transaction ID.",
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM transactions WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Transaction not found.",
      });
    }

    res.json({ message: "Transaction deleted successfully." });
  } catch (error) {
    console.error("DELETE transaction error:", error);
    res.status(500).json({ error: "Could not delete transaction." });
  }
});

// Dashboard summary
app.get("/api/summary", async (req, res) => {
  try {
    const overallResult = await pool.query(`
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE type = 'Sale'), 0)::float8 AS sales,
        COALESCE(SUM(amount) FILTER (WHERE type = 'Expense'), 0)::float8 AS expenses,
        COALESCE(SUM(amount) FILTER (WHERE type = 'Credit'), 0)::float8 AS pending
      FROM transactions
    `);

    const todayResult = await pool.query(`
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE type = 'Sale'), 0)::float8 AS sales,
        COALESCE(SUM(amount) FILTER (WHERE type = 'Expense'), 0)::float8 AS expenses
      FROM transactions
      WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date =
            (NOW() AT TIME ZONE 'Asia/Kolkata')::date
    `);

    const weekResult = await pool.query(`
      SELECT
        COALESCE(SUM(amount) FILTER (WHERE type = 'Sale'), 0)::float8 AS sales,
        COALESCE(SUM(amount) FILTER (WHERE type = 'Expense'), 0)::float8 AS expenses
      FROM transactions
      WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date >=
            (NOW() AT TIME ZONE 'Asia/Kolkata')::date - 6
    `);

    const overall = overallResult.rows[0];
    const today = todayResult.rows[0];
    const week = weekResult.rows[0];

    res.json({
      ...overall,
      profit: overall.sales - overall.expenses,
      today: {
        ...today,
        profit: today.sales - today.expenses,
      },
      week: {
        ...week,
        profit: week.sales - week.expenses,
      },
    });
  } catch (error) {
    console.error("Summary error:", error);
    res.status(500).json({ error: "Could not fetch dashboard summary." });
  }
});

// Start server after checking database connection
async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("Connected to Supabase PostgreSQL!");

    app.listen(PORT, () => {
      console.log(`VoxKhata backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
