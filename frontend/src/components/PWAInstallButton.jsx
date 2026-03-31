import React, { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from '../hooks/use-toast';

// Global prompt storage
let globalDeferredPrompt = null;

export const usePWAInstall = () => {
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      globalDeferredPrompt = e;
      setCanInstall(true);
    };

    const installed = () => {
      globalDeferredPrompt = null;
      setCanInstall(false);
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installed);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  const installPWA = async () => {
    if (!globalDeferredPrompt) {
      // iOS veya zaten yüklü
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
        toast({
          title: '📱 Safari\'de Ana Ekrana Ekle',
          description: 'Safari\'de Paylaş butonuna tıklayıp "Ana Ekrana Ekle" seçin',
          duration: 6000,
        });
      } else {
        toast({
          title: 'ℹ️ Zaten Yüklü',
          description: 'Uygulama zaten cihazınızda yüklü veya tarayıcınız desteklemiyor',
        });
      }
      return false;
    }

    globalDeferredPrompt.prompt();
    const { outcome } = await globalDeferredPrompt.userChoice;

    if (outcome === 'accepted') {
      toast({
        title: '🎉 Başarılı!',
        description: 'Uygulama cihazınıza eklendi',
      });
      globalDeferredPrompt = null;
      return true;
    } else {
      toast({
        title: 'İptal Edildi',
        description: 'İstediğiniz zaman tekrar deneyebilirsiniz',
      });
      return false;
    }
  };

  return { canInstall, installPWA };
};

const PWAInstallButton = ({ className = '', children }) => {
  const { canInstall, installPWA } = usePWAInstall();

  // iOS kontrolü
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

  // Zaten yüklüyse gösterme
  if (isStandalone) {
    return null;
  }

  return (
    <Button
      onClick={installPWA}
      className={className}
    >
      {children || (
        <>
          <Download className="w-5 h-5 mr-2" />
          {isIOS ? 'Ana Ekrana Ekle' : 'Uygulamayı İndir'}
        </>
      )}
    </Button>
  );
};

export default PWAInstallButton;
