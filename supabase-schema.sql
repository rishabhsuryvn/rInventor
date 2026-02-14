-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on created_at for faster sorting
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

-- Create index on category for filtering
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for development)
-- In production, you should restrict this based on your authentication setup
CREATE POLICY "Allow all operations on products" ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Insert sample data (optional)
INSERT INTO products (product_name, quantity, category) VALUES
  ('Blue Ballpoint Pen', 50, 'Pen'),
  ('A4 Ruled Notebook', 30, 'Notebook'),
  ('Permanent Marker Black', 25, 'Marker'),
  ('A4 Copy Paper (500 sheets)', 15, 'Paper'),
  ('White Eraser', 40, 'Eraser');