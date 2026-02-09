import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Mail, Lock, Loader2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { z } from 'zod';

const authSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { signIn, signUp, resetPassword, updatePassword, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check for password update mode from URL
    const hash = window.location.hash;
    const search = window.location.search;
    if (search.includes('update_password=true') || hash.includes('type=recovery')) {
      setIsUpdatingPassword(true);
      setIsLogin(false);
      setIsResetting(false);
    }
  }, []);

  // Redirect if already logged in
  if (user) {
    navigate('/dashboard');
    return null;
  }

  // Validation schema changes based on mode
  const currentSchema = isResetting
    ? z.object({ email: z.string().email('Email inválido') })
    : authSchema;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate based on current mode
    const formValues = isResetting ? { email } : { email, password };
    const result = currentSchema.safeParse(formValues);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsLoading(true);

    if (isUpdatingPassword) {
      if (password.length < 6) {
        setErrors({ password: 'Senha deve ter pelo menos 6 caracteres' });
        return;
      }

      const { error } = await updatePassword(password);
      setIsLoading(false);

      if (error) {
        toast.error('Erro ao atualizar senha. Tente novamente.');
        return;
      }

      toast.success('Senha atualizada com sucesso!');
      setIsUpdatingPassword(false);
      setIsLogin(true);
      navigate('/dashboard');
    } else if (isResetting) {
      const { error } = await resetPassword(email);
      setIsLoading(false);

      if (error) {
        toast.error('Erro ao enviar email de recuperação. Tente novamente.');
        return;
      }

      toast.success('Email de recuperação enviado! Verifique sua caixa de entrada.');
      setIsResetting(false);
    } else if (isLogin) {
      const { error } = await signIn(email, password);
      setIsLoading(false);

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          toast.error('Email ou senha incorretos');
        } else if (error.message.includes('Email not confirmed')) {
          toast.error('Confirme seu email antes de entrar');
        } else {
          toast.error('Erro ao entrar. Tente novamente.');
        }
        return;
      }

      toast.success('Bem-vindo de volta!');
      navigate('/dashboard');
    } else {
      const { error } = await signUp(email, password);
      setIsLoading(false);

      if (error) {
        if (error.message.includes('already registered')) {
          toast.error('Este email já está cadastrado');
        } else {
          toast.error('Erro ao criar conta. Tente novamente.');
        }
        return;
      }

      toast.success('Conta criada! Verifique seu email para confirmar.');
    }
  };

  return (
    <div className="min-h-screen bg-hero-gradient flex flex-col">
      <div className="container py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Heart className="h-6 w-6" />
              </div>
            </Link>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              {isUpdatingPassword
                ? 'Definir nova senha'
                : isResetting
                  ? 'Recuperar senha'
                  : isLogin
                    ? 'Entrar na sua conta'
                    : 'Criar sua conta'}
            </h1>
            <p className="text-muted-foreground">
              {isUpdatingPassword
                ? 'Digite sua nova senha abaixo'
                : isResetting
                  ? 'Digite seu email para receber um link de recuperação'
                  : isLogin
                    ? 'Acesse para gerenciar seus eventos'
                    : 'Crie uma conta para organizar eventos solidários'}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-soft">
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isUpdatingPassword && (
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12"
                      required
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>
              )}

              {(isLogin || !isResetting || isUpdatingPassword) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">
                      {isUpdatingPassword ? 'Nova Senha' : 'Senha'}
                    </Label>
                    {isLogin && !isUpdatingPassword && (
                      <button
                        type="button"
                        onClick={() => setIsResetting(true)}
                        className="text-xs text-muted-foreground hover:text-primary transition-colors"
                      >
                        Esqueci minha senha
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-12"
                      required
                    />
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive">{errors.password}</p>
                  )}
                </div>
              )}

              <Button type="submit" variant="hero" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {isUpdatingPassword
                      ? 'Atualizando...'
                      : isResetting
                        ? 'Enviando email...'
                        : isLogin
                          ? 'Entrando...'
                          : 'Criando conta...'}
                  </>
                ) : isUpdatingPassword ? (
                  'Salvar nova senha'
                ) : isResetting ? (
                  'Enviar email de recuperação'
                ) : isLogin ? (
                  'Entrar'
                ) : (
                  'Criar conta'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  if (isResetting) {
                    setIsResetting(false);
                  } else {
                    setIsLogin(!isLogin);
                  }
                }}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isResetting
                  ? 'Voltar para o login'
                  : isLogin
                    ? 'Não tem conta? Criar agora'
                    : 'Já tem conta? Entrar'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
