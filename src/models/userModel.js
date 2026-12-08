const { pool } = require("../config/db");

const SAFE_USER_COLUMNS = `
  id, name, email, mobile, role, is_active, created_at, updated_at
`;

const createUser = async ({ name, email, mobile, passwordHash, role }) => {
  const query = `
    INSERT INTO users (name, email, mobile, password_hash, role)
    VALUES ($1, $2, $3, $4, COALESCE($5, 'patient'))
    RETURNING ${SAFE_USER_COLUMNS}
  `;

  const values = [name, email, mobile, passwordHash, role || null];

  const result = await pool.query(query, values);

  return result.rows[0];
};

const findUserById = async (id) => {
  const query = `
    SELECT ${SAFE_USER_COLUMNS}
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

const findAllUsers = async () => {
  const query = `
    SELECT ${SAFE_USER_COLUMNS}
    FROM users
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query);

  return result.rows;
};

const updateUserRole = async (id, role) => {
  const query = `
    UPDATE users
    SET role = $1, updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING ${SAFE_USER_COLUMNS}
  `;

  const result = await pool.query(query, [role, id]);

  return result.rows[0];
};

const setUserActive = async (id, isActive) => {
  const query = `
    UPDATE users
    SET is_active = $1, updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING ${SAFE_USER_COLUMNS}
  `;

  const result = await pool.query(query, [isActive, id]);

  return result.rows[0];
};

// True when this doctor already has appointment history with patients.
// Until the appointments table exists, always returns false (rollback allowed).
const doctorHasPatients = async (doctorUserId) => {
  const tableCheck = await pool.query(`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name = 'appointments'
    ) AS present
  `);

  if (!tableCheck.rows[0].present) {
    return false;
  }

  const result = await pool.query(
    `
      SELECT EXISTS (
        SELECT 1
        FROM appointments
        WHERE doctor_id = $1
        LIMIT 1
      ) AS has_patients
    `,
    [doctorUserId]
  );

  return result.rows[0].has_patients;
};

module.exports = {
  createUser,
  findUserById,
  findUserByEmail,
  findAllUsers,
  updateUserRole,
  setUserActive,
  doctorHasPatients,
};
