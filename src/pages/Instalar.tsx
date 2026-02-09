import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Share, MoreVertical, Plus, Check, Smartphone, ArrowDown } from "lucide-react";
import { motion } from "framer-motion";
import { BeforeInstallPromptEvent, isIOS, isStandalone } from "@/lib/pwa-utils";

export default function Instalar() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [detectedPlatform, setDetectedPlatform] = useState<"ios" | "android">("android");

  useEffect(() => {
    setIsInstalled(isStandalone());
    
    if (isIOS()) {
      setDetectedPlatform("ios");
    } else {
      setDetectedPlatform("android");
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === "accepted") {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container max-w-2xl mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="mx-auto w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-6">
              <Check className="h-10 w-10 text-success" />
            </div>
            <h1 className="text-3xl font-bold mb-4">App Instalado!</h1>
            <p className="text-muted-foreground text-lg mb-8">
              O Lista Solidária já está instalado no seu dispositivo. 
              Você pode acessá-lo pela tela inicial do seu celular.
            </p>
            <Button asChild variant="outline" size="lg">
              <a href="/">Voltar para o início</a>
            </Button>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container max-w-3xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Smartphone className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-3">Instalar Lista Solidária</h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Tenha acesso rápido ao app direto da sua tela inicial, sem precisar abrir o navegador.
          </p>
        </motion.div>

        {/* Native install button if available */}
        {deferredPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center">
                <Download className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-lg mb-2">Instalação Rápida Disponível</h3>
                <p className="text-muted-foreground mb-4">
                  Clique no botão abaixo para instalar o app automaticamente.
                </p>
                <Button onClick={handleInstall} size="lg" className="gap-2">
                  <Download className="h-5 w-5" />
                  Instalar Agora
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Platform-specific instructions */}
        <Tabs defaultValue={detectedPlatform} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="ios" className="gap-2">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              iPhone / iPad
            </TabsTrigger>
            <TabsTrigger value="android" className="gap-2">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.523 15.341c-.5 0-.917-.185-1.254-.553-.336-.368-.504-.815-.504-1.341s.168-.973.504-1.341c.337-.368.754-.553 1.254-.553.5 0 .917.185 1.254.553.336.368.504.815.504 1.341s-.168.973-.504 1.341c-.337.368-.754.553-1.254.553zm-11.046 0c-.5 0-.917-.185-1.254-.553C4.887 14.42 4.719 13.973 4.719 13.447s.168-.973.504-1.341c.337-.368.754-.553 1.254-.553.5 0 .917.185 1.254.553.336.368.504.815.504 1.341s-.168.973-.504 1.341c-.337.368-.754.553-1.254.553zM17.921 7.167l1.919-3.323c.107-.185.046-.421-.137-.528-.184-.107-.42-.046-.527.137l-1.943 3.367C15.655 5.916 13.916 5.447 12 5.447c-1.916 0-3.655.469-5.233 1.373L4.824 3.453c-.107-.183-.343-.244-.527-.137-.183.107-.244.343-.137.528l1.919 3.323C3.211 9.131 1.218 12.07 1.003 15.553h21.994c-.215-3.483-2.208-6.422-5.076-8.386z"/>
              </svg>
              Android
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ios">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  Instalação no iPhone / iPad
                </CardTitle>
                <CardDescription>
                  Siga os passos abaixo usando o Safari
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step 1 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    1
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Abra no Safari</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Certifique-se de estar usando o navegador <strong>Safari</strong>. 
                      O recurso de instalação não funciona no Chrome ou outros navegadores no iOS.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-background border flex items-center justify-center">
                        <svg className="h-6 w-6 text-[#0066CC]" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.138 14.09l-7.51-3.66 7.51-3.66-3.66 7.32z"/>
                        </svg>
                      </div>
                      <span className="text-sm font-medium">Safari</span>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    2
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Toque em "Compartilhar"</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Na barra inferior do Safari, toque no ícone de compartilhamento (quadrado com seta para cima).
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Share className="h-7 w-7 text-primary" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    3
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Toque em "Adicionar à Tela de Início"</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Role a lista de opções e toque em <strong>"Adicionar à Tela de Início"</strong>.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-3 p-3 bg-background rounded-lg border">
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                          <Plus className="h-5 w-5" />
                        </div>
                        <span className="font-medium text-sm">Adicionar à Tela de Início</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    4
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Confirme a instalação</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Toque em <strong>"Adicionar"</strong> no canto superior direito para confirmar.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 flex justify-end">
                      <Button size="sm" variant="ghost" className="text-primary font-semibold">
                        Adicionar
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Success */}
                <div className="flex gap-4 pt-4 border-t">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-success text-success-foreground flex items-center justify-center">
                    <Check className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2 text-success">Pronto!</h4>
                    <p className="text-muted-foreground text-sm">
                      O ícone do Lista Solidária aparecerá na sua tela inicial. 
                      Toque nele para abrir o app em tela cheia!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="android">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.523 15.341c-.5 0-.917-.185-1.254-.553-.336-.368-.504-.815-.504-1.341s.168-.973.504-1.341c.337-.368.754-.553 1.254-.553.5 0 .917.185 1.254.553.336.368.504.815.504 1.341s-.168.973-.504 1.341c-.337.368-.754.553-1.254.553zm-11.046 0c-.5 0-.917-.185-1.254-.553C4.887 14.42 4.719 13.973 4.719 13.447s.168-.973.504-1.341c.337-.368.754-.553 1.254-.553.5 0 .917.185 1.254.553.336.368.504.815.504 1.341s-.168.973-.504 1.341c-.337.368-.754.553-1.254.553zM17.921 7.167l1.919-3.323c.107-.185.046-.421-.137-.528-.184-.107-.42-.046-.527.137l-1.943 3.367C15.655 5.916 13.916 5.447 12 5.447c-1.916 0-3.655.469-5.233 1.373L4.824 3.453c-.107-.183-.343-.244-.527-.137-.183.107-.244.343-.137.528l1.919 3.323C3.211 9.131 1.218 12.07 1.003 15.553h21.994c-.215-3.483-2.208-6.422-5.076-8.386z"/>
                  </svg>
                  Instalação no Android
                </CardTitle>
                <CardDescription>
                  Siga os passos abaixo usando o Chrome
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step 1 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    1
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Abra no Chrome</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Certifique-se de estar usando o navegador <strong>Google Chrome</strong>.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-background border flex items-center justify-center">
                        <svg className="h-6 w-6" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" fill="#4285F4"/>
                          <circle cx="12" cy="12" r="4" fill="#fff"/>
                          <path d="M12 2v6l4.5-3z" fill="#EA4335"/>
                          <path d="M12 2c4 0 7.4 2.5 8.9 6H12z" fill="#EA4335"/>
                          <path d="M20.9 8c.7 1.3 1.1 2.7 1.1 4.2 0 3.1-1.5 5.9-3.8 7.6L14 12z" fill="#FBBC05"/>
                          <path d="M18.2 19.8C16.3 21.2 14.2 22 12 22c-4 0-7.4-2.5-8.9-6l4.4-7.5z" fill="#34A853"/>
                          <path d="M3.1 16c-.7-1.3-1.1-2.7-1.1-4.2 0-3.1 1.5-5.9 3.8-7.6L10 12z" fill="#EA4335"/>
                        </svg>
                      </div>
                      <span className="text-sm font-medium">Google Chrome</span>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    2
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Toque no menu</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Toque nos <strong>três pontos verticais</strong> (⋮) no canto superior direito do Chrome.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                        <MoreVertical className="h-7 w-7 text-primary" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    3
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Toque em "Instalar aplicativo"</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      No menu que abrir, procure a opção <strong>"Instalar aplicativo"</strong> ou 
                      <strong> "Adicionar à tela inicial"</strong>.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <div className="flex items-center gap-3 p-3 bg-background rounded-lg border">
                        <Download className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-sm">Instalar aplicativo</span>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-background rounded-lg border opacity-60">
                        <Plus className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-sm">Adicionar à tela inicial</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    4
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">Confirme a instalação</h4>
                    <p className="text-muted-foreground text-sm mb-3">
                      Toque em <strong>"Instalar"</strong> na janela de confirmação.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4 flex justify-end gap-2">
                      <Button size="sm" variant="ghost">
                        Cancelar
                      </Button>
                      <Button size="sm">
                        Instalar
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Success */}
                <div className="flex gap-4 pt-4 border-t">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-success text-success-foreground flex items-center justify-center">
                    <Check className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2 text-success">Pronto!</h4>
                    <p className="text-muted-foreground text-sm">
                      O ícone do Lista Solidária aparecerá na sua tela inicial e na gaveta de apps. 
                      Toque nele para abrir o app em tela cheia!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Benefits section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8"
        >
          <h2 className="text-xl font-semibold mb-4 text-center">Por que instalar?</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <ArrowDown className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">Acesso Rápido</h3>
                <p className="text-sm text-muted-foreground">
                  Abra direto da tela inicial sem digitar URLs
                </p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Smartphone className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">Tela Cheia</h3>
                <p className="text-sm text-muted-foreground">
                  Experiência imersiva sem barra do navegador
                </p>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Download className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">Funciona Offline</h3>
                <p className="text-sm text-muted-foreground">
                  Acesse eventos já visitados sem internet
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
