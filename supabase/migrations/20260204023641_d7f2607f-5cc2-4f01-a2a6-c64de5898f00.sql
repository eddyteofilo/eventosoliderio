-- Add category column to contributions table
ALTER TABLE public.contributions 
ADD COLUMN category text NOT NULL DEFAULT 'outros';

-- Add check constraint for valid categories
ALTER TABLE public.contributions 
ADD CONSTRAINT contributions_category_check 
CHECK (category IN ('salgados', 'doce', 'bebida', 'servico', 'outros'));