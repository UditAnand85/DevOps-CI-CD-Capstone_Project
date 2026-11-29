ALTER TABLE students
  DROP COLUMN IF EXISTS activation_code_hash,
  DROP COLUMN IF EXISTS activation_code_expires_at,
  DROP COLUMN IF EXISTS activation_code_sent_at,
  DROP COLUMN IF EXISTS activation_code_attempts;
