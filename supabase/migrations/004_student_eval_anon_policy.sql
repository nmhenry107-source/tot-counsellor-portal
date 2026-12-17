-- Allow anonymous (unauthenticated) inserts for student self-evaluations.
-- Only rows with source = 'student_self' are permitted via the anon role.
ALTER TABLE child_evaluations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'child_evaluations'
      AND policyname = 'anon_student_self_insert'
  ) THEN
    EXECUTE $policy$
      CREATE POLICY anon_student_self_insert ON child_evaluations
        FOR INSERT TO anon
        WITH CHECK (source = 'student_self')
    $policy$;
  END IF;
END $$;
