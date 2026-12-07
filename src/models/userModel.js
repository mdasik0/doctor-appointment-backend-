
const { pool } = require("../config/db");

const createUser = async ({ name, email, mobile, passwordHash }) => {
  const query = `
    INSERT INTO users (name, email, mobile, password_hash)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, mobile, role, created_at
  `;

  const values = [name, email, mobile, passwordHash];

  const result = await pool.query(query, values);

  return result.rows[0];
};

const findUserById = async (id) => {
    const query = `
      SELECT id, name, email, mobile, role, created_at
      FROM users
      WHERE id = $1
    `;
  
    const result = await pool.query(query, [id]);
  
    return result.rows[0];
  };

const findUserByEmail = async (email) => {
  const query = `
    SELECT *
    FROM users
    WHERE email = $1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0];
};

// Returns all users with safe fields only (never password_hash)
const findAllUsers = async () => {
  const query = `
    SELECT id, name, email, mobile, role, created_at, updated_at
    FROM users
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query);

  return result.rows;
};

// Updates the role only. Returns the updated user with safe fields only.
const updateUserRole = async (id, role) => {
  const query = `
    UPDATE users
    SET role = $1, updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING id, name, email, mobile, role, created_at, updated_at
  `;

  const result = await pool.query(query, [role, id]);

  return result.rows[0];
};

module.exports = {
  createUser,
  findUserById,
  findUserByEmail,
  findAllUsers,
  updateUserRole,
};
