import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Loader2, Calendar } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { EventCard } from '@/components/EventCard';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Event {
  id: string;
  name: string;
  description: string | null;
  event_date: string;
  slug: string;
  is_active: boolean;
  contribution_count: number;
}

export default function Dashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      fetchEvents();
    }
  }, [user, loading, navigate]);

  const fetchEvents = async () => {
    const { data: eventsData, error } = await supabase
      .from('events')
      .select('id, name, description, event_date, slug, is_active')
      .eq('organizer_id', user!.id)
      .order('event_date', { ascending: false });

    if (error) {
      toast.error('Erro ao carregar eventos');
      setIsLoading(false);
      return;
    }

    // Get contribution counts
    const eventsWithCounts = await Promise.all(
      (eventsData || []).map(async (event) => {
        const { count } = await supabase
          .from('contributions')
          .select('*', { count: 'exact', head: true })
          .eq('event_id', event.id);

        return {
          ...event,
          contribution_count: count || 0,
        };
      })
    );

    setEvents(eventsWithCounts);
    setIsLoading(false);
  };

  const handleDeleteEvent = async (eventId: string) => {
    const { error } = await supabase.from('events').delete().eq('id', eventId);

    if (error) {
      toast.error('Erro ao excluir evento');
      return;
    }

    toast.success('Evento excluído');
    setEvents(events.filter((e) => e.id !== eventId));
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Header />

      <main className="container py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">
              Meus Eventos
            </h1>
            <p className="text-muted-foreground mt-1">
              Gerencie seus eventos solidários
            </p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/criar-evento">
              <Plus className="h-5 w-5" />
              Novo evento
            </Link>
          </Button>
        </motion.div>

        {events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center"
          >
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mb-6">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground mb-2">
              Nenhum evento ainda
            </h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Crie seu primeiro evento e comece a receber contribuições da sua comunidade.
            </p>
            <Button asChild>
              <Link to="/criar-evento">
                <Plus className="h-4 w-4" />
                Criar primeiro evento
              </Link>
            </Button>
          </motion.div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                id={event.id}
                name={event.name}
                description={event.description}
                eventDate={event.event_date}
                slug={event.slug}
                contributionCount={event.contribution_count}
                isActive={event.is_active}
                index={index}
                onDelete={() => handleDeleteEvent(event.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
