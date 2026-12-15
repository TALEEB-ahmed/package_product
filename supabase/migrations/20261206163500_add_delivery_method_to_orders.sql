ALTER TABLE public."order-p1"
  ADD COLUMN IF NOT EXISTS delivery_type text
    CHECK (delivery_type IS NULL OR delivery_type IN ('home', 'office')),
  ADD COLUMN IF NOT EXISTS delivery_price integer
    CHECK (delivery_price IS NULL OR delivery_price >= 0),
  ADD COLUMN IF NOT EXISTS street_address text;

NOTIFY pgrst, 'reload schema';
