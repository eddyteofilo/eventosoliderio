-- Create events table
CREATE TABLE public.events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    organizer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    observations TEXT,
    slug TEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create contributions table
CREATE TABLE public.contributions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    contribution TEXT NOT NULL,
    organizer_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;

-- Events policies
-- Anyone can view active events (for public event pages)
CREATE POLICY "Anyone can view active events"
ON public.events
FOR SELECT
USING (is_active = true);

-- Organizers can view their own events (including inactive)
CREATE POLICY "Organizers can view own events"
ON public.events
FOR SELECT
TO authenticated
USING (auth.uid() = organizer_id);

-- Organizers can create events
CREATE POLICY "Organizers can create events"
ON public.events
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = organizer_id);

-- Organizers can update their own events
CREATE POLICY "Organizers can update own events"
ON public.events
FOR UPDATE
TO authenticated
USING (auth.uid() = organizer_id);

-- Organizers can delete their own events
CREATE POLICY "Organizers can delete own events"
ON public.events
FOR DELETE
TO authenticated
USING (auth.uid() = organizer_id);

-- Contributions policies
-- Anyone can view contributions for active events (public list, but phone is hidden in UI)
CREATE POLICY "Anyone can view contributions for active events"
ON public.contributions
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.events
        WHERE events.id = contributions.event_id
        AND events.is_active = true
    )
);

-- Anyone can add contributions to active events
CREATE POLICY "Anyone can add contributions"
ON public.contributions
FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.events
        WHERE events.id = contributions.event_id
        AND events.is_active = true
    )
);

-- Organizers can update contributions for their events (for notes)
CREATE POLICY "Organizers can update contributions"
ON public.contributions
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.events
        WHERE events.id = contributions.event_id
        AND events.organizer_id = auth.uid()
    )
);

-- Organizers can delete contributions for their events
CREATE POLICY "Organizers can delete contributions"
ON public.contributions
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.events
        WHERE events.id = contributions.event_id
        AND events.organizer_id = auth.uid()
    )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_events_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for contributions (for live updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.contributions;