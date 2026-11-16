import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

export async function initDatabase() {
  // Aguarda a base de dados durante o arranque.
  for (let attempt = 1; attempt <= 20; attempt++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS tasks (
          id SERIAL PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          status VARCHAR(20) NOT NULL DEFAULT 'pending'
            CHECK (status IN ('pending', 'completed')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      console.log("Base de dados pronta.");
      return;
    } catch (error) {
      console.error(
        `Tentativa ${attempt}/20: base de dados indisponível.`
      );

      if (attempt === 20) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }
}

export default pool;