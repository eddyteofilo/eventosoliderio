import { motion } from 'framer-motion';
import { Calendar, Users, ExternalLink, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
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

interface EventCardProps {
  id: string;
  name: string;
  description?: string | null;
  eventDate: string;
  slug: string;
  contributionCount: number;
  isActive: boolean;
  index?: number;
  onDelete?: () => void;
}

export function EventCard({
  name,
  description,
  eventDate,
  slug,
  contributionCount,
  isActive,
  index = 0,
  onDelete,
}: EventCardProps) {
  const formattedDate = format(new Date(eventDate), "d 'de' MMMM 'de' yyyy", {
    locale: ptBR,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`group rounded-2xl border bg-card p-6 shadow-card transition-all duration-200 hover:shadow-soft ${
        !isActive ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-lg font-semibold text-foreground truncate group-hover:text-primary transition-colors">
            {name}
          </h3>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {description}
            </p>
          )}
        </div>
        {!isActive && (
          <span className="shrink-0 ml-2 rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
            Encerrado
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" />
          <span>{formattedDate}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-4 w-4" />
          <span>{contributionCount} contribuições</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="default" size="sm" asChild className="flex-1">
          <Link to={`/evento/${slug}/gerenciar`}>
            Gerenciar
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link to={`/evento/${slug}`} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
          </Link>
        </Button>
        {onDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir evento?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita. Todas as contribuições serão removidas permanentemente.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </motion.div>
  );
}
