import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Gift, Loader2, Users } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { ContributionForm } from '@/components/ContributionForm';
import { ContributionCard } from '@/components/ContributionCard';
import { supabase } from '@/integrations/supabase/client';

import { Event, Contribution } from '@/types/index';

export default function EventPublic() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    if (slug) {
      fetchEvent();
    }
  }, [slug]);

  const fetchEvent = async () => {
    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .select('id, name, description, event_date, observations, is_active')
      .eq('slug', slug)
      .maybeSingle();

    if (eventError || !eventData) {
      setIsLoading(false);
      return;
    }

    setEvent(eventData);
    await fetchContributions(eventData.id);
    setIsLoading(false);

    // Subscribe to realtime updates (using polling for public view to avoid PII exposure)
    const channel = supabase
      .channel(`contributions-${eventData.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'contributions',
          filter: `event_id=eq.${eventData.id}`,
        },
        async () => {
          // Refetch from public view to ensure phone numbers are not exposed
          await fetchContributions(eventData.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const fetchContributions = async (eventId: string) => {
    // Query from public view that excludes phone numbers
    const { data } = await supabase
      .from('contributions_public')
      .select('id, full_name, contribution, category')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });

    setContributions((data as Contribution[]) || []);
  };

  const handleShare = () => {
    const url = window.location.href;
    const text = `Participe do evento "${event?.name}"! Informe o que você vai levar:`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">
            Evento não encontrado
          </h1>
          <p className="text-muted-foreground">
            O link pode estar incorreto ou o evento foi removido.
          </p>
        </div>
      </div>
    );
  }

  const formattedDate = format(new Date(event.event_date), "EEEE, d 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  return (
    <div className="min-h-screen bg-hero-gradient">
      <main className="container py-6 sm:py-8 md:py-12 px-4 max-w-3xl">
        {/* Event Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 sm:mb-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary mb-3 sm:mb-4">
            <Gift className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Evento Solidário
          </div>

          <h1 className="font-display text-xl sm:text-2xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
            {event.name}
          </h1>

          {event.description && (
            <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-3 sm:mb-4 max-w-xl mx-auto px-2">
              {event.description}
            </p>
          )}

          <div className="flex flex-col xs:flex-row flex-wrap items-center justify-center gap-2 sm:gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <span className="capitalize text-xs sm:text-sm">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <span className="text-xs sm:text-sm">{contributions.length} contribuições</span>
            </div>
          </div>

          {event.observations && (
            <div className="mt-4 sm:mt-6 rounded-xl bg-secondary/50 p-3 sm:p-4 text-left max-w-xl mx-auto">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-muted-foreground">{event.observations}</p>
              </div>
            </div>
          )}
        </motion.div>

        {!event.is_active ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl sm:rounded-2xl border border-muted bg-muted/50 p-6 sm:p-8 text-center mb-6 sm:mb-8"
          >
            <h3 className="font-semibold text-foreground mb-2 text-sm sm:text-base">Evento encerrado</h3>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Este evento não está mais recebendo contribuições.
            </p>
          </motion.div>
        ) : (
          <>
            {/* Toggle between form and list */}
            <div className="flex gap-2 mb-4 sm:mb-6">
              <Button
                variant={showForm ? 'default' : 'outline'}
                onClick={() => setShowForm(true)}
                className="flex-1 text-xs sm:text-sm h-9 sm:h-10"
              >
                Contribuir
              </Button>
              <Button
                variant={!showForm ? 'default' : 'outline'}
                onClick={() => setShowForm(false)}
                className="flex-1 text-xs sm:text-sm h-9 sm:h-10"
              >
                Ver lista ({contributions.length})
              </Button>
            </div>

            {showForm ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl sm:rounded-2xl border border-border bg-card p-4 sm:p-6 md:p-8 shadow-soft mb-6 sm:mb-8"
              >
                <h2 className="font-display text-lg sm:text-xl font-semibold text-foreground mb-4 sm:mb-6">
                  Informe sua contribuição
                </h2>
                <ContributionForm eventId={event.id} onSuccess={() => setShowForm(false)} />
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-6 sm:mb-8"
              >
                <h2 className="font-display text-lg sm:text-xl font-semibold text-foreground mb-3 sm:mb-4">
                  Contribuições confirmadas
                </h2>

                {contributions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 sm:p-8 text-center">
                    <Gift className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground mx-auto mb-2 sm:mb-3" />
                    <p className="text-muted-foreground text-sm">
                      Seja o primeiro a contribuir!
                    </p>
                    <Button variant="link" onClick={() => setShowForm(true)} className="mt-2 text-sm">
                      Adicionar contribuição
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2 sm:space-y-3">
                    {contributions.map((contribution, index) => (
                      <ContributionCard
                        key={contribution.id}
                        name={contribution.full_name}
                        contribution={contribution.contribution}
                        category={contribution.category}
                        index={index}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}

        {/* Share button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center pb-4"
        >
          <Button variant="whatsapp" size="lg" onClick={handleShare} className="w-full xs:w-auto text-sm sm:text-base">
            <svg className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Compartilhar no WhatsApp
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
