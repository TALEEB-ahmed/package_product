ALTER TABLE public."order-p1"
  ADD COLUMN IF NOT EXISTS ecotrack_tracking text,
  ADD COLUMN IF NOT EXISTS ecotrack_dispatch_status text NOT NULL DEFAULT 'not_sent'
    CHECK (
      ecotrack_dispatch_status IN (
        'not_sent',
        'processing',
        'sent',
        'failed',
        'unknown'
      )
    ),
  ADD COLUMN IF NOT EXISTS ecotrack_dispatch_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS ecotrack_retry_after timestamptz;

NOTIFY pgrst, 'reload schema';