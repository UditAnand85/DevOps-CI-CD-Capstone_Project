ALTER TABLE students
  ADD COLUMN IF NOT EXISTS activation_code_hash text,
  ADD COLUMN IF NOT EXISTS activation_code_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS activation_code_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS activation_code_attempts integer NOT NULL DEFAULT 0;
