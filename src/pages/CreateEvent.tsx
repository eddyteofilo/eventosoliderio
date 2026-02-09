import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, PartyPopper } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Header } from '@/components/Header';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { generateSlug } from '@/lib/generateSlug';
import { toast } from 'sonner';
import { z } from 'zod';

const eventSchema = z.object({
  name: z.string().trim().min(3, 'Nome deve ter pelo menos 3 caracteres').max(100, 'Nome muito longo'),
  description: z.string().trim().max(500, 'Descrição muito longa').optional(),
  eventDate: z.string().min(1, 'Data é obrigatória'),
  observations: z.string().trim().max(1000, 'Observações muito longas').optional(),
});

export default function CreateEvent() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [observations, setObservations] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // Redirect if not logged in
  if (!loading && !user) {
    navigate('/auth');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = eventSchema.safeParse({ name, description, eventDate, observations });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    const slug = generateSlug(name);

    const { error } = await supabase.from('events').insert({
      organizer_id: user!.id,
      name: result.data.name,
      description: result.data.description || null,
      event_date: result.data.eventDate,
      observations: result.data.observations || null,
      slug,
    });

    setIsSubmitting(false);

    if (error) {
      console.error('Error creating event:', error);
      toast.error(`Erro ao criar evento: ${error.message}`);
      return;
    }

    toast.success('Evento criado com sucesso!');
    navigate(`/evento/${slug}/gerenciar`);
  };

  if (loading) {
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
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para meus eventos
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto"
        >
          <div className="text-center mb-8">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
              <PartyPopper className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              Criar novo evento
            </h1>
            <p className="text-muted-foreground">
              Preencha as informações do seu evento solidário
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-soft">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do evento *</Label>
                <Input
                  id="name"
                  placeholder="Ex: Almoço Comunitário de Natal"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  placeholder="Descreva o evento para os participantes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                {errors.description && (
                  <p className="text-sm text-destructive">{errors.description}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="eventDate">Data do evento *</Label>
                <Input
                  id="eventDate"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
                {errors.eventDate && (
                  <p className="text-sm text-destructive">{errors.eventDate}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="observations">Observações do organizador</Label>
                <Textarea
                  id="observations"
                  placeholder="Informações adicionais, instruções, local..."
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                />
                {errors.observations && (
                  <p className="text-sm text-destructive">{errors.observations}</p>
                )}
              </div>

              <Button type="submit" variant="hero" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Criando evento...
                  </>
                ) : (
                  'Criar evento'
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
