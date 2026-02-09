import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Loader2, ArrowLeft, Save, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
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
} from "@/components/ui/alert-dialog";

export default function Settings() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { updatePassword, deleteAccount, user } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        if (password.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        setIsLoading(true);

        const { error } = await updatePassword(password);
        setIsLoading(false);

        if (error) {
            toast.error('Erro ao atualizar senha. Tente novamente.');
            return;
        }

        toast.success('Senha atualizada com sucesso!');
        setPassword('');
        setConfirmPassword('');
    };

    const handleDeleteAccount = async () => {
        setIsLoading(true);
        const { error } = await deleteAccount();
        setIsLoading(false);

        if (error) {
            toast.error('Erro ao excluir conta. Tente novamente.');
            return;
        }

        navigate('/');
        toast.success('Conta excluída com sucesso.');
    };

    if (!user) {
        navigate('/auth');
        return null;
    }

    return (
        <div className="min-h-screen bg-hero-gradient flex flex-col">
            <div className="container py-6">
                <Link to="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="h-4 w-4" />
                    Voltar para Dashboard
                </Link>
            </div>

            <div className="flex-1 flex items-center justify-center px-4 pb-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md space-y-8"
                >
                    <div className="text-center">
                        <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
                            Configurações
                        </h1>
                        <p className="text-muted-foreground">
                            Gerencie sua conta
                        </p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-soft">
                        <h2 className="font-semibold text-lg mb-4">Alterar Senha</h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="password">Nova Senha</Label>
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
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        placeholder="Confirme a nova senha"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="pl-12"
                                        required
                                    />
                                </div>
                            </div>

                            <Button type="submit" variant="hero" className="w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Atualizando...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Salvar nova senha
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>

                    <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 md:p-8">
                        <div className="flex items-center gap-3 mb-4 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            <h2 className="font-semibold text-lg">Zona de Perigo</h2>
                        </div>

                        <p className="text-sm text-muted-foreground mb-6">
                            A exclusão da sua conta removerá todos os seus eventos e dados associados. Esta ação não pode ser desfeita.
                        </p>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" className="w-full">
                                    Excluir minha conta
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Esta ação não pode ser desfeita. Isso excluirá permanentemente seus eventos e removerá seus dados de nossos servidores.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                        Sim, excluir conta
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
