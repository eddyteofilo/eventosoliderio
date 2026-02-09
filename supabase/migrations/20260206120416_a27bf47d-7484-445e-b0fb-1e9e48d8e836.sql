-- Fix security issues: Remove public SELECT policy from base table
-- The view contributions_public (without phone) is the ONLY public access point

-- 1) Drop the policy that exposes phone numbers publicly
DROP POLICY IF EXISTS "Anyone can view contributions for active events" ON public.contributions;

-- 2) Recreate view with SECURITY INVOKER = false (default) to use owner privileges
-- This is intentional: the view owner can bypass RLS and return only safe columns
DROP VIEW IF EXISTS public.contributions_public;

CREATE VIEW public.contributions_public AS
  SELECT id, event_id, full_name, contribution, category, organizer_note, created_at
  FROM public.contributions;

-- Grant SELECT on the view to anon and authenticated roles
GRANT SELECT ON public.contributions_public TO anon, authenticated;