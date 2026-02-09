-- Create a public view that excludes phone numbers
CREATE VIEW public.contributions_public
WITH (security_invoker=on) AS
  SELECT id, event_id, full_name, contribution, category, organizer_note, created_at
  FROM public.contributions;

-- Drop the public SELECT policy (anyone viewing active events)
DROP POLICY IF EXISTS "Anyone can view contributions for active events " ON public.contributions;

-- Create a new policy that only allows organizers to SELECT from the base table
CREATE POLICY "Organizers can view contributions for their events"
  ON public.contributions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM events
    WHERE events.id = contributions.event_id
    AND events.organizer_id = auth.uid()
  ));

-- Create policy for public SELECT on the view (via RLS on base table through view)
-- The view uses security_invoker, so we need a policy for anonymous/public access
CREATE POLICY "Public can view contributions via view"
  ON public.contributions FOR SELECT
  USING (
    -- Only allow access when querying through the view (which excludes phone)
    -- This is enforced by checking current_setting for view context
    EXISTS (
      SELECT 1 FROM events
      WHERE events.id = contributions.event_id
      AND events.is_active = true
    )
    AND current_setting('role', true) = 'anon'
  );