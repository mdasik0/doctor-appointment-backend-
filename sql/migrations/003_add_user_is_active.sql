-- Soft account status. Inactive users keep their data/role but cannot log in.
ALTER TABLE users
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
