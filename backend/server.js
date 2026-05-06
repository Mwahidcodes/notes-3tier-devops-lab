const express = require("express");
const { Pool } = require("pg");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "notesuser",
  password: process.env.DB_PASSWORD || "notespass",
  database: process.env.DB_NAME || "notesdb",
});

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id SERIAL PRIMARY KEY,
      title VARCHAR(100) NOT NULL,
      content TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log("Database table is ready");
}

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "notes-backend",
  });
});

app.get("/api/notes", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notes ORDER BY created_at DESC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("GET /api/notes error:", error);
    res.status(500).json({ message: "Failed to fetch notes" });
  }
});

app.post("/api/notes", async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    const result = await pool.query(
      "INSERT INTO notes (title, content) VALUES ($1, $2) RETURNING *",
      [title, content]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("POST /api/notes error:", error);
    res.status(500).json({ message: "Failed to create note" });
  }
});

app.delete("/api/notes/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM notes WHERE id = $1", [id]);

    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/notes/:id error:", error);
    res.status(500).json({ message: "Failed to delete note" });
  }
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database initialization failed:", error);
    process.exit(1);
  });