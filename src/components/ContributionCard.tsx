import { motion } from 'framer-motion';
import { Gift, User } from 'lucide-react';

const CATEGORY_LABELS: Record<string, string> = {
  salgados: '🍽️ Salgados',
  doce: '🍰 Doces',
  bebida: '🥤 Bebidas',
  servico: '🔧 Serviço',
  outros: '📦 Outros',
};

interface ContributionCardProps {
  name: string;
  contribution: string;
  category?: string;
  index?: number;
}

export function ContributionCard({ name, contribution, category, index = 0 }: ContributionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group rounded-lg sm:rounded-xl border border-border bg-card p-3 sm:p-4 shadow-card transition-all duration-200 hover:shadow-soft hover:-translate-y-0.5"
    >
      <div className="flex items-start gap-2 sm:gap-3">
        <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Gift className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
            <p className="font-medium text-foreground text-sm sm:text-base truncate">{name}</p>
          </div>
          {category && (
            <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground mb-1">
              {CATEGORY_LABELS[category] || category}
            </span>
          )}
          <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{contribution}</p>
        </div>
      </div>
    </motion.div>
  );
}
