import { motion } from 'framer-motion';
import { Heart, Users, Share2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import { useAuth } from '@/hooks/useAuth';

const features = [
  {
    icon: Heart,
    title: 'Organize com carinho',
    description: 'Crie listas para eventos comunitários, almoços solidários ou ações da sua igreja.',
  },
  {
    icon: Users,
    title: 'Participação simples',
    description: 'Participantes informam o que vão levar sem precisar criar conta.',
  },
  {
    icon: Share2,
    title: 'Compartilhe fácil',
    description: 'Envie o link do evento pelo WhatsApp e todos podem contribuir.',
  },
];

export default function Index() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-hero-gradient">
      <Header />

      <main className="container py-12 md:py-20">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16 md:mb-24"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary mb-6">
            <Heart className="h-4 w-4" />
            Para eventos que unem pessoas
          </div>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            Organize contribuições para seu{' '}
            <span className="text-gradient-warm">evento solidário</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Crie uma lista compartilhada para que todos saibam o que levar. 
            Perfeito para almoços comunitários, eventos de igreja e ações solidárias.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="hero" size="xl" asChild>
              <Link to={user ? '/criar-evento' : '/auth'}>
                Criar meu evento
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            {!user && (
              <Button variant="outline" size="lg" asChild>
                <Link to="/auth">
                  Já tenho conta
                </Link>
              </Button>
            )}
          </div>
        </motion.section>

        {/* Features */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 + index * 0.1 }}
              className="group rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 md:p-8 text-center shadow-card hover:shadow-soft transition-all duration-300"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-5 group-hover:scale-110 transition-transform">
                <feature.icon className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.section>

        {/* How it works */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-20 md:mt-32 text-center"
        >
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-12">
            Como funciona?
          </h2>

          <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { step: '1', title: 'Crie o evento', desc: 'Nome, data e descrição' },
              { step: '2', title: 'Compartilhe', desc: 'Envie o link pelo WhatsApp' },
              { step: '3', title: 'Receba contribuições', desc: 'Participantes informam o que levam' },
              { step: '4', title: 'Visualize tudo', desc: 'Acompanhe as confirmações' },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
                className="relative"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-lg mx-auto mb-4">
                  {item.step}
                </div>
                <h4 className="font-medium text-foreground mb-1">{item.title}</h4>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </main>

      <footer className="border-t border-border/50 py-8 mt-20">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Feito com ❤️ para unir comunidades</p>
        </div>
      </footer>
    </div>
  );
}
