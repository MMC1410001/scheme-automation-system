/*
  # Add approval fields directly to month_schemes

  This migration adds approval workflow fields directly on the month_schemes table
  so that both Maker and MD users can read the current approval status in a single
  query without joining approval_states. This is the source of truth for cross-user
  state sharing.

  ## Changes to month_schemes
  - `approval_status` (text): mirrors ApprovalState.status ('idle'|'pending'|'approved'|'rejected')
  - `approval_submitted_at` (timestamptz): when submitted
  - `approval_submitted_by` (text): name of the submitter
  - `approval_approved_at` (timestamptz): when approved
  - `approval_approved_by` (text): name of the approver
  - `approval_rejection_comment` (text): rejection reason

  ## Notes
  - approval_status defaults to 'idle'
  - Both maker and MD can read; only authenticated users can update
*/

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='approval_status') THEN
    ALTER TABLE month_schemes ADD COLUMN approval_status text NOT NULL DEFAULT 'idle'
      CHECK (approval_status IN ('idle', 'pending', 'approved', 'rejected'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='approval_submitted_at') THEN
    ALTER TABLE month_schemes ADD COLUMN approval_submitted_at timestamptz DEFAULT NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='approval_submitted_by') THEN
    ALTER TABLE month_schemes ADD COLUMN approval_submitted_by text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='approval_approved_at') THEN
    ALTER TABLE month_schemes ADD COLUMN approval_approved_at timestamptz DEFAULT NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='approval_approved_by') THEN
    ALTER TABLE month_schemes ADD COLUMN approval_approved_by text DEFAULT '';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='month_schemes' AND column_name='approval_rejection_comment') THEN
    ALTER TABLE month_schemes ADD COLUMN approval_rejection_comment text DEFAULT '';
  END IF;
END $$;
