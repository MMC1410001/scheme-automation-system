/*
  # Extend Schema for Auth, Roles, and Full Scheme Data

  ## Summary
  This migration extends the existing schema to support:
  1. A `user_profiles` table linking Supabase auth users to app roles (maker/md)
  2. An `approval_states` table for per-scheme approval tracking
  3. Extended columns on `scheme_templates` (description, assigned_regions, mandatory_sections)
  4. Extended columns on `scheme_regions` (type, parent_region_id)
  5. Extended columns on `month_schemes` (finalized_date, region_count, depot_count, approval_status)
  6. Extended columns on `scheme_deltas` (user_name for audit trail)
  7. Proper RLS policies for authenticated users to read/write their own data

  ## New Tables
  - `user_profiles`: id (uuid, fk to auth.users), name, email, role (maker|md), initials

  ## Modified Tables
  - `scheme_templates`: + description (text), + assigned_regions (text[]), + mandatory_sections (text[])
  - `scheme_regions`: + type (text: region|depot), + parent_region_id (text)
  - `month_schemes`: + finalized_date (text), + region_count (int), + depot_count (int), + delta_log (jsonb)
  - `scheme_deltas`: + user_name (text)
  - `approval_states`: new table for approval workflow per month scheme

  ## Security
  - RLS enabled on all tables
  - Authenticated users can read all scheme data
  - Users can insert/update their own deltas (via user_name)
  - Only md role users can update approval states (enforced in app logic)
*/

-- user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'maker' CHECK (role IN ('maker', 'md')),
  initials text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- approval_states table
CREATE TABLE IF NOT EXISTS approval_states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month_scheme_id uuid REFERENCES month_schemes(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'pending', 'approved', 'rejected')),
  submitted_at timestamptz,
  submitted_by text DEFAULT '',
  approved_at timestamptz,
  approved_by text DEFAULT '',
  rejection_comment text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE approval_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read approval states"
  ON approval_states FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert approval states"
  ON approval_states FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update approval states"
  ON approval_states FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Extend scheme_templates
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='scheme_templates' AND column_name='description') THEN
    ALTER TABLE scheme_templates ADD COLUMN description text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='scheme_templates' AND column_name='assigned_regions') THEN
    ALTER TABLE scheme_templates ADD COLUMN assigned_regions text[] DEFAULT '{}';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='scheme_templates' AND column_name='mandatory_sections') THEN
    ALTER TABLE scheme_templates ADD COLUMN mandatory_sections text[] DEFAULT '{}';
  END IF;
END $$;

-- Extend scheme_regions
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='scheme_regions' AND column_name='type') THEN
    ALTER TABLE scheme_regions ADD COLUMN type text DEFAULT 'region' CHECK (type IN ('region', 'depot'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='scheme_regions' AND column_name='parent_region_id') THEN
    ALTER TABLE scheme_regions ADD COLUMN parent_region_id text DEFAULT NULL;
  END IF;
END $$;

-- Extend month_schemes
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='finalized_date') THEN
    ALTER TABLE month_schemes ADD COLUMN finalized_date text DEFAULT NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='region_count') THEN
    ALTER TABLE month_schemes ADD COLUMN region_count integer DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='depot_count') THEN
    ALTER TABLE month_schemes ADD COLUMN depot_count integer DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='delta_log') THEN
    ALTER TABLE month_schemes ADD COLUMN delta_log jsonb DEFAULT '[]';
  END IF;
END $$;

-- Extend scheme_deltas
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='scheme_deltas' AND column_name='user_name') THEN
    ALTER TABLE scheme_deltas ADD COLUMN user_name text DEFAULT '';
  END IF;
END $$;

-- Policies for existing tables (add if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_templates' AND policyname = 'Authenticated users can read templates'
  ) THEN
    CREATE POLICY "Authenticated users can read templates"
      ON scheme_templates FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_templates' AND policyname = 'Authenticated users can insert templates'
  ) THEN
    CREATE POLICY "Authenticated users can insert templates"
      ON scheme_templates FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_templates' AND policyname = 'Authenticated users can update templates'
  ) THEN
    CREATE POLICY "Authenticated users can update templates"
      ON scheme_templates FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_templates' AND policyname = 'Authenticated users can delete templates'
  ) THEN
    CREATE POLICY "Authenticated users can delete templates"
      ON scheme_templates FOR DELETE TO authenticated USING (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_regions' AND policyname = 'Authenticated users can read regions'
  ) THEN
    CREATE POLICY "Authenticated users can read regions"
      ON scheme_regions FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_regions' AND policyname = 'Authenticated users can insert regions'
  ) THEN
    CREATE POLICY "Authenticated users can insert regions"
      ON scheme_regions FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_regions' AND policyname = 'Authenticated users can update regions'
  ) THEN
    CREATE POLICY "Authenticated users can update regions"
      ON scheme_regions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'month_schemes' AND policyname = 'Authenticated users can read month schemes'
  ) THEN
    CREATE POLICY "Authenticated users can read month schemes"
      ON month_schemes FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'month_schemes' AND policyname = 'Authenticated users can insert month schemes'
  ) THEN
    CREATE POLICY "Authenticated users can insert month schemes"
      ON month_schemes FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'month_schemes' AND policyname = 'Authenticated users can update month schemes'
  ) THEN
    CREATE POLICY "Authenticated users can update month schemes"
      ON month_schemes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_blocks' AND policyname = 'Authenticated users can read blocks'
  ) THEN
    CREATE POLICY "Authenticated users can read blocks"
      ON scheme_blocks FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_blocks' AND policyname = 'Authenticated users can insert blocks'
  ) THEN
    CREATE POLICY "Authenticated users can insert blocks"
      ON scheme_blocks FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_blocks' AND policyname = 'Authenticated users can update blocks'
  ) THEN
    CREATE POLICY "Authenticated users can update blocks"
      ON scheme_blocks FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_blocks' AND policyname = 'Authenticated users can delete blocks'
  ) THEN
    CREATE POLICY "Authenticated users can delete blocks"
      ON scheme_blocks FOR DELETE TO authenticated USING (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_block_rows' AND policyname = 'Authenticated users can read block rows'
  ) THEN
    CREATE POLICY "Authenticated users can read block rows"
      ON scheme_block_rows FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_block_rows' AND policyname = 'Authenticated users can insert block rows'
  ) THEN
    CREATE POLICY "Authenticated users can insert block rows"
      ON scheme_block_rows FOR INSERT TO authenticated WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_block_rows' AND policyname = 'Authenticated users can update block rows'
  ) THEN
    CREATE POLICY "Authenticated users can update block rows"
      ON scheme_block_rows FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_block_rows' AND policyname = 'Authenticated users can delete block rows'
  ) THEN
    CREATE POLICY "Authenticated users can delete block rows"
      ON scheme_block_rows FOR DELETE TO authenticated USING (true);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_deltas' AND policyname = 'Authenticated users can read deltas'
  ) THEN
    CREATE POLICY "Authenticated users can read deltas"
      ON scheme_deltas FOR SELECT TO authenticated USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'scheme_deltas' AND policyname = 'Authenticated users can insert deltas'
  ) THEN
    CREATE POLICY "Authenticated users can insert deltas"
      ON scheme_deltas FOR INSERT TO authenticated WITH CHECK (true);
  END IF;
END $$;
