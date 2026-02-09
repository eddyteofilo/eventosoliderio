-- Fix PII exposure: public must never be able to SELECT from base table
-- 1) Recreate public view WITHOUT security_invoker so it runs with view owner privileges
--    and can expose ONLY non-sensitive columns.
DROP VIEW IF EXISTS public.contributions_public;

CREATE VIEW public.contributions_public AS
  SELECT id, event_id, full_name, contribution, category, organizer_note, created_at
  FROM public.contributions;

-- 2) Ensure base table SELECT is organizers-only
DROP POLICY IF EXISTS "Public can view contributions via view" ON public.contributions;
DROP POLICY IF EXISTS "Organizers can view contributions for their events" ON public.contributions;

CREATE POLICY "Organizers can view contributions for their events"
  ON public.contributions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.events
      WHERE events.id = contributions.event_id
        AND events.organizer_id = auth.uid()
    )
  );

-- Note: INSERT policy remains public for active events as previously configured.
