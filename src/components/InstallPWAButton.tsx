import { useState, useEffect } from "react";
import { Download, X, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BeforeInstallPromptEvent, 
  isIOS, 
  isStandalone, 
  isMobileDevice 
} from "@/lib/pwa-utils";

export function InstallPWAButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showButton, setShowButton] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isIOSDevice, setIsIOSDevice] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Initialize device detection
    setIsIOSDevice(isIOS());
    setIsMobile(isMobileDevice());

    // Check if already in standalone mode (installed)
    if (isStandalone()) {
      return;
    }

    // Check if already dismissed in this session
    const wasDismissed = sessionStorage.getItem("pwa-install-dismissed");
    if (wasDismissed) {
      setDismissed(true);
      return;
    }

    // Listen for beforeinstallprompt (Android Chrome, Edge, etc.)
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowButton(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    // For mobile devices, show the button after a delay even without the event
    // This ensures iOS users and other browsers see the install option
    const isMobileNow = isMobileDevice();
    const isIOSNow = isIOS();
    
    if (isMobileNow || isIOSNow) {
      const timer = setTimeout(() => {
        setShowButton(true);
      }, isIOSNow ? 3000 : 4000);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("beforeinstallprompt", handler);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    // If we have the native prompt, use it
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === "accepted") {
        setShowButton(false);
      }
      setDeferredPrompt(null);
      return;
    }

    // Otherwise show manual instructions
    setShowInstructions(true);
  };

  const handleDismiss = () => {
    setDismissed(true);
    setShowButton(false);
    setShowInstructions(false);
    sessionStorage.setItem("pwa-install-dismissed", "true");
  };

  // Don't show if dismissed, not visible, or not on mobile
  if (dismissed || !showButton) return null;

  return (
    <AnimatePresence>
      {showInstructions ? (
        <motion.div
          key="instructions"
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="fixed bottom-6 left-4 right-4 z-50 max-w-sm mx-auto"
        >
          <div className="bg-card text-card-foreground rounded-2xl shadow-lg border border-border p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Download className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Instalar Lista Solidária</h3>
                  <p className="text-xs text-muted-foreground">Adicione à tela inicial</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="p-1 hover:bg-muted rounded-full transition-colors"
                aria-label="Fechar"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            
            {isIOSDevice ? (
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">Para instalar no seu iPhone/iPad:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    Toque em <Share className="h-4 w-4 inline text-primary" /> <span className="font-medium text-foreground">Compartilhar</span>
                  </li>
                  <li>Role e toque em <span className="font-medium text-foreground">"Adicionar à Tela Inicial"</span></li>
                  <li>Toque em <span className="font-medium text-foreground">"Adicionar"</span></li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">Para instalar no seu celular:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Toque no menu <span className="font-medium text-foreground">⋮</span> do navegador</li>
                  <li>Toque em <span className="font-medium text-foreground">"Instalar aplicativo"</span> ou <span className="font-medium text-foreground">"Adicionar à tela inicial"</span></li>
                </ol>
              </div>
            )}
            
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-3"
              onClick={handleDismiss}
            >
              Entendi
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="button"
          initial={{ opacity: 0, y: 100, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.8 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="bg-primary text-primary-foreground rounded-full shadow-lg flex items-center gap-2 pl-4 pr-2 py-2">
            <Download className="h-5 w-5" />
            <span className="text-sm font-medium whitespace-nowrap">Instalar app</span>
            <Button
              size="sm"
              variant="secondary"
              className="rounded-full h-8 px-3"
              onClick={handleInstall}
            >
              Instalar
            </Button>
            <button
              onClick={handleDismiss}
              className="p-1 hover:bg-primary-foreground/10 rounded-full transition-colors"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
