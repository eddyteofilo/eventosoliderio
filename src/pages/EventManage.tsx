import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Copy,
  Edit2,
  Gift,
  Loader2,
  Phone,
  Power,
  Share2,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Header } from '@/components/Header';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import { Event, Contribution } from '@/types/index';

const CATEGORY_LABELS: Record<string, string> = {
  salgados: '🍽️ Salgados',
  doce: '🍰 Doces',
  bebida: '🥤 Bebidas',
  servico: '🔧 Serviço',
  outros: '📦 Outros',
};

const CATEGORY_ORDER = ['salgados', 'doce', 'bebida', 'servico', 'outros'];

export default function EventManage() {
  const { slug } = useParams<{ slug: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editObservations, setEditObservations] = useState('');
  const [shareFilterOpen, setShareFilterOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(CATEGORY_ORDER);

  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
      return;
    }

    if (user && slug) {
      fetchEvent();
    }
  }, [user, loading, slug, navigate]);

  const fetchEvent = async () => {
    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('slug', slug)
      .eq('organizer_id', user!.id)
      .maybeSingle();

    if (eventError || !eventData) {
      toast.error('Evento não encontrado');
      navigate('/dashboard');
      return;
    }

    setEvent(eventData);
    setEditName(eventData.name);
    setEditDescription(eventData.description || '');
    setEditObservations(eventData.observations || '');
    await fetchContributions(eventData.id);
    setIsLoading(false);

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`manage-contributions-${eventData.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'contributions',
          filter: `event_id=eq.${eventData.id}`,
        },
        () => {
          fetchContributions(eventData.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const fetchContributions = async (eventId: string) => {
    const { data } = await supabase
      .from('contributions')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });

    setContributions(data || []);
  };

  const copyLink = () => {
    const url = `${window.location.origin}/evento/${event?.slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Link copiado!');
  };

  const toggleEventStatus = async () => {
    if (!event) return;

    const { error } = await supabase
      .from('events')
      .update({ is_active: !event.is_active })
      .eq('id', event.id);

    if (error) {
      toast.error('Erro ao atualizar status');
      return;
    }

    setEvent({ ...event, is_active: !event.is_active });
    toast.success(event.is_active ? 'Evento encerrado' : 'Evento reaberto');
  };

  const updateEvent = async () => {
    if (!event) return;

    const { error } = await supabase
      .from('events')
      .update({
        name: editName,
        description: editDescription || null,
        observations: editObservations || null,
      })
      .eq('id', event.id);

    if (error) {
      toast.error('Erro ao atualizar evento');
      return;
    }

    setEvent({
      ...event,
      name: editName,
      description: editDescription || null,
      observations: editObservations || null,
    });
    setEditDialogOpen(false);
    toast.success('Evento atualizado!');
  };

  const deleteContribution = async (id: string) => {
    const { error } = await supabase.from('contributions').delete().eq('id', id);

    if (error) {
      toast.error('Erro ao excluir contribuição');
      return;
    }

    setContributions(contributions.filter((c) => c.id !== id));
    toast.success('Contribuição excluída');
  };


  const filteredContributions = contributions.filter(
    (c) =>
      c.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contribution.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Count by category from database
  const categoryCounts = contributions.reduce((acc, c) => {
    const category = c.category || 'outros';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const getFilteredContributionsForShare = () => {
    return contributions.filter((c) => {
      const category = c.category || 'outros';
      return selectedCategories.includes(category);
    });
  };

  // Group contributions by category for sharing
  const groupContributionsByCategory = (items: Contribution[]) => {
    const grouped: Record<string, Contribution[]> = {};
    items.forEach((c) => {
      const cat = c.category || 'outros';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(c);
    });
    return grouped;
  };

  const shareFilteredList = () => {
    if (!event) return;
    const filtered = getFilteredContributionsForShare();
    if (filtered.length === 0) {
      toast.error('Selecione pelo menos uma categoria');
      return;
    }

    const grouped = groupContributionsByCategory(filtered);
    let listText = '';

    CATEGORY_ORDER.forEach((cat) => {
      if (grouped[cat] && grouped[cat].length > 0) {
        listText += `\n${CATEGORY_LABELS[cat]}\n`;
        grouped[cat].forEach((c) => {
          listText += `• ${c.full_name}: ${c.contribution}\n`;
        });
      }
    });

    const text = `📋 *Lista de contribuições - ${event.name}*\n${listText}\n✅ ${filtered.length} contribuição(ões) confirmada(s)`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank'
    );
    setShareFilterOpen(false);
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) return null;

  const formattedDate = format(new Date(event.event_date), "d 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Header />

      <main className="container py-8 md:py-12">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para meus eventos
        </Link>

        {/* Event Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-soft mb-8"
        >
          <div className="flex flex-col gap-4 mb-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h1 className="font-display text-xl sm:text-2xl md:text-3xl font-bold text-foreground break-words">
                  {event.name}
                </h1>
                {!event.is_active && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground whitespace-nowrap">
                    Encerrado
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Calendar className="h-4 w-4 shrink-0" />
                <span className="truncate">{formattedDate}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Edit2 className="h-4 w-4" />
                    Editar
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Editar evento</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Nome do evento</Label>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Observações</Label>
                      <Textarea
                        value={editObservations}
                        onChange={(e) => setEditObservations(e.target.value)}
                      />
                    </div>
                    <Button onClick={updateEvent} className="w-full">
                      Salvar alterações
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Button variant="outline" size="sm" onClick={toggleEventStatus}>
                <Power className="h-4 w-4" />
                {event.is_active ? 'Encerrar' : 'Reabrir'}
              </Button>
            </div>
          </div>

          {/* Share section */}
          <div className="flex flex-col gap-3 p-3 sm:p-4 rounded-xl bg-secondary/50">
            <Input
              readOnly
              value={`${window.location.origin}/evento/${event.slug}`}
              className="bg-card text-xs sm:text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <Button onClick={copyLink} variant="outline" size="sm" className="text-xs sm:text-sm">
                <Copy className="h-4 w-4" />
                <span className="hidden xs:inline">Copiar</span>
              </Button>
              <Button
                variant="whatsapp"
                size="sm"
                className="text-xs sm:text-sm"
                onClick={() => {
                  const url = `${window.location.origin}/evento/${event.slug}`;
                  const text = `Participe do evento "${event.name}"! Informe o que você vai levar:`;
                  window.open(
                    `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
                    '_blank'
                  );
                }}
              >
                WhatsApp
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-4 mb-8"
        >
          <div className="rounded-xl border border-border bg-card p-3 sm:p-4 text-center shadow-card">
            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary mx-auto mb-1 sm:mb-2" />
            <p className="text-xl sm:text-2xl font-bold text-foreground">{contributions.length}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Total</p>
          </div>
          {Object.entries(categoryCounts).map(([key, count]) => (
            <div key={key} className="rounded-xl border border-border bg-card p-3 sm:p-4 text-center shadow-card">
              <Gift className="h-5 w-5 sm:h-6 sm:w-6 text-primary mx-auto mb-1 sm:mb-2" />
              <p className="text-xl sm:text-2xl font-bold text-foreground">{count}</p>
              <p className="text-xs sm:text-sm text-muted-foreground capitalize">{key}</p>
            </div>
          ))}
        </motion.div>

        {/* Contributions List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex flex-col gap-3 mb-6">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-foreground">
              Contribuições ({contributions.length})
            </h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-48"
              />
              <Popover open={shareFilterOpen} onOpenChange={setShareFilterOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="whatsapp"
                    size="sm"
                    disabled={contributions.length === 0}
                    className="flex-1 sm:flex-none"
                  >
                    <Share2 className="h-4 w-4" />
                    Compartilhar
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Gift className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-sm">Filtrar por categoria</span>
                    </div>
                    <div className="space-y-2">
                      {CATEGORY_ORDER.map((category) => (
                        <div key={category} className="flex items-center space-x-2">
                          <Checkbox
                            id={`share-${category}`}
                            checked={selectedCategories.includes(category)}
                            onCheckedChange={() => toggleCategory(category)}
                          />
                          <label
                            htmlFor={`share-${category}`}
                            className="text-sm font-medium leading-none cursor-pointer"
                          >
                            {CATEGORY_LABELS[category]} ({categoryCounts[category] || 0})
                          </label>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSelectedCategories(CATEGORY_ORDER)}
                      >
                        Todos
                      </Button>
                      <Button
                        variant="whatsapp"
                        size="sm"
                        className="flex-1"
                        onClick={shareFilteredList}
                        disabled={getFilteredContributionsForShare().length === 0}
                      >
                        Enviar ({getFilteredContributionsForShare().length})
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {filteredContributions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
              <Gift className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                {contributions.length === 0
                  ? 'Nenhuma contribuição ainda. Compartilhe o link do evento!'
                  : 'Nenhum resultado encontrado.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredContributions.map((contribution, index) => (
                <motion.div
                  key={contribution.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  className="rounded-xl border border-border bg-card p-4 shadow-card"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <p className="font-medium text-foreground">{contribution.full_name}</p>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <a
                          href={`https://wa.me/${contribution.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline"
                        >
                          {contribution.phone}
                        </a>
                      </div>
                      <p className="text-muted-foreground">{contribution.contribution}</p>
                    </div>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir contribuição?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteContribution(contribution.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
