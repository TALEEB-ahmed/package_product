ALTER TABLE public."order-p1"
  ADD COLUMN IF NOT EXISTS street_address text;

NOTIFY pgrst, 'reload schema';
