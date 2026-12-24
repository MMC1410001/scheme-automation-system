/*
  # Acme Paints Scheme Gen — Initial Schema

  ## Overview
  Creates the core tables for the enterprise scheme management system.

  ## New Tables

  ### 1. `scheme_templates`
  - Stores PDF template definitions
  - `id` (uuid, primary key)
  - `name` (text) — template display name
  - `is_default` (boolean) — system default flag (cannot be deleted)
  - `created_at` (timestamptz)

  ### 2. `scheme_regions`
  - Stores region/depot definitions
  - `id` (uuid, primary key)
  - `name` (text) — region name
  - `template_id` (uuid, FK to scheme_templates)
  - `is_active` (boolean, default true)
  - `created_at` (timestamptz)

  ### 3. `month_schemes`
  - Stores monthly scheme cycles
  - `id` (uuid, primary key)
  - `label` (text) — e.g., "March 2026"
  - `month` (int) — 1–12
  - `year` (int)
  - `status` (text) — draft, pending_approval, approved, rejected
  - `created_at` (timestamptz)

  ### 4. `scheme_blocks`
  - Stores scheme content blocks (text, note, table, image)
  - `id` (uuid, primary key)
  - `month_scheme_id` (uuid, FK to month_schemes)
  - `type` (text) — text, note, table, image
  - `sort_order` (int)
  - `applicable_regions` (text[]) — empty = all regions
  - `content` (text) — for text/note blocks
  - `table_title` (text) — for table blocks
  - `columns_json` (jsonb) — table column definitions
  - `image_url` (text) — for image blocks
  - `image_caption` (text)
  - `created_at` (timestamptz)

  ### 5. `scheme_block_rows`
  - Stores rows within data table blocks
  - `id` (uuid, primary key)
  - `block_id` (uuid, FK to scheme_blocks)
  - `sort_order` (int)
  - `cells_json` (jsonb) — column_id -> value
  - `applicable_regions` (text[])
  - `regional_overrides_json` (jsonb) — region_id -> column_id -> value
  - `created_at` (timestamptz)

  ### 6. `scheme_deltas`
  - Audit log of regional overrides/changes
  - `id` (uuid, primary key)
  - `month_scheme_id` (uuid, FK)
  - `region_id` (text)
  - `region_name` (text)
  - `block_title` (text)
  - `row_label` (text)
  - `field_label` (text)
  - `old_value` (text)
  - `new_value` (text)
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Authenticated users can read/write all tables (enterprise internal tool)
*/

CREATE TABLE IF NOT EXISTS scheme_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scheme_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read templates"
  ON scheme_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert templates"
  ON scheme_templates FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update templates"
  ON scheme_templates FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete non-default templates"
  ON scheme_templates FOR DELETE
  TO authenticated
  USING (is_default = false AND auth.uid() IS NOT NULL);

CREATE TABLE IF NOT EXISTS scheme_regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  template_id uuid REFERENCES scheme_templates(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scheme_regions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read regions"
  ON scheme_regions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert regions"
  ON scheme_regions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update regions"
  ON scheme_regions FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE TABLE IF NOT EXISTS month_schemes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  month integer NOT NULL CHECK (month BETWEEN 1 AND 12),
  year integer NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'rejected')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE month_schemes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read month_schemes"
  ON month_schemes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert month_schemes"
  ON month_schemes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update month_schemes"
  ON month_schemes FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE TABLE IF NOT EXISTS scheme_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month_scheme_id uuid REFERENCES month_schemes(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('text', 'note', 'table', 'image')),
  sort_order integer NOT NULL DEFAULT 0,
  applicable_regions text[] DEFAULT '{}',
  content text DEFAULT '',
  table_title text DEFAULT '',
  columns_json jsonb DEFAULT '[]',
  image_url text DEFAULT '',
  image_caption text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scheme_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read scheme_blocks"
  ON scheme_blocks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert scheme_blocks"
  ON scheme_blocks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update scheme_blocks"
  ON scheme_blocks FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete scheme_blocks"
  ON scheme_blocks FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE TABLE IF NOT EXISTS scheme_block_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  block_id uuid REFERENCES scheme_blocks(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  cells_json jsonb DEFAULT '{}',
  applicable_regions text[] DEFAULT '{}',
  regional_overrides_json jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scheme_block_rows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read scheme_block_rows"
  ON scheme_block_rows FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert scheme_block_rows"
  ON scheme_block_rows FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update scheme_block_rows"
  ON scheme_block_rows FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete scheme_block_rows"
  ON scheme_block_rows FOR DELETE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE TABLE IF NOT EXISTS scheme_deltas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month_scheme_id uuid REFERENCES month_schemes(id) ON DELETE CASCADE,
  region_id text NOT NULL,
  region_name text NOT NULL,
  block_title text NOT NULL,
  row_label text NOT NULL DEFAULT '',
  field_label text NOT NULL DEFAULT '',
  old_value text NOT NULL DEFAULT '',
  new_value text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scheme_deltas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read scheme_deltas"
  ON scheme_deltas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert scheme_deltas"
  ON scheme_deltas FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_scheme_blocks_month ON scheme_blocks(month_scheme_id);
CREATE INDEX IF NOT EXISTS idx_scheme_block_rows_block ON scheme_block_rows(block_id);
CREATE INDEX IF NOT EXISTS idx_scheme_deltas_month ON scheme_deltas(month_scheme_id);
