import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { z } from 'zod';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const CATEGORIES = [
  { value: 'salgados', label: '🍽️ Salgados', description: 'Comidas salgadas' },
  { value: 'doce', label: '🍰 Doces', description: 'Sobremesas e doces' },
  { value: 'bebida', label: '🥤 Bebidas', description: 'Refrigerantes, sucos, etc' },
  { value: 'servico', label: '🔧 Serviço', description: 'Transporte, som, etc' },
  { value: 'outros', label: '📦 Outros', description: 'Outros itens' },
] as const;

type CategoryValue = typeof CATEGORIES[number]['value'];

const contributionSchema = z.object({
  fullName: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  phone: z.string().trim().min(10, 'Telefone inválido').max(20, 'Telefone inválido'),
  contribution: z.string().trim().min(2, 'Informe o que você vai levar').max(500, 'Texto muito longo'),
  category: z.enum(['salgados', 'doce', 'bebida', 'servico', 'outros']),
});

interface ContributionFormProps {
  eventId: string;
  onSuccess?: () => void;
}

export function ContributionForm({ eventId, onSuccess }: ContributionFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [contribution, setContribution] = useState('');
  const [category, setCategory] = useState<CategoryValue>('salgados');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 11) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = contributionSchema.safeParse({ fullName, phone, contribution, category });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase.from('contributions').insert({
      event_id: eventId,
      full_name: result.data.fullName,
      phone: result.data.phone,
      contribution: result.data.contribution,
      category: result.data.category,
    });

    setIsSubmitting(false);

    if (error) {
      toast.error('Erro ao registrar. Tente novamente.');
      return;
    }

    setIsSubmitted(true);
    toast.success('Contribuição registrada com sucesso!');
    onSuccess?.();
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-xl sm:rounded-2xl border border-success/30 bg-success/10 p-6 sm:p-8 text-center"
      >
        <CheckCircle className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-success mb-3 sm:mb-4" />
        <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2">
          Obrigado!
        </h3>
        <p className="text-muted-foreground text-sm sm:text-base">
          Sua contribuição foi registrada com sucesso.
        </p>
        <Button
          variant="outline"
          className="mt-4 sm:mt-6 text-sm"
          onClick={() => {
            setIsSubmitted(false);
            setFullName('');
            setPhone('');
            setContribution('');
            setCategory('salgados');
          }}
        >
          Registrar outra contribuição
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-4 sm:space-y-5"
    >
      <div className="space-y-1.5 sm:space-y-2">
        <Label htmlFor="fullName" className="text-sm">Nome completo *</Label>
        <Input
          id="fullName"
          placeholder="Seu nome"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          className="h-10 sm:h-11"
        />
        {errors.fullName && (
          <p className="text-xs sm:text-sm text-destructive">{errors.fullName}</p>
        )}
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <Label htmlFor="phone" className="text-sm">Telefone / WhatsApp *</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="(00) 00000-0000"
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          required
          className="h-10 sm:h-11"
        />
        {errors.phone && (
          <p className="text-xs sm:text-sm text-destructive">{errors.phone}</p>
        )}
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <Label className="text-sm">Categoria *</Label>
        <ToggleGroup
          type="single"
          value={category}
          onValueChange={(value) => value && setCategory(value as CategoryValue)}
          className="flex flex-wrap gap-2 justify-start"
        >
          {CATEGORIES.map((cat) => (
            <ToggleGroupItem
              key={cat.value}
              value={cat.value}
              aria-label={cat.description}
              className="px-3 py-2 text-xs sm:text-sm data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {cat.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {errors.category && (
          <p className="text-xs sm:text-sm text-destructive">{errors.category}</p>
        )}
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <Label htmlFor="contribution" className="text-sm">O que você vai levar ou oferecer? *</Label>
        <Textarea
          id="contribution"
          placeholder="Ex: arroz, refrigerante, bolo, serviço de som, transporte..."
          value={contribution}
          onChange={(e) => setContribution(e.target.value)}
          required
          className="min-h-[80px] sm:min-h-[100px]"
        />
        {errors.contribution && (
          <p className="text-xs sm:text-sm text-destructive">{errors.contribution}</p>
        )}
      </div>

      <Button type="submit" variant="hero" className="w-full h-11 sm:h-12 text-sm sm:text-base" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
            Registrando...
          </>
        ) : (
          <>
            <Send className="h-4 w-4 sm:h-5 sm:w-5" />
            Confirmar participação
          </>
        )}
      </Button>
    </motion.form>
  );
}
