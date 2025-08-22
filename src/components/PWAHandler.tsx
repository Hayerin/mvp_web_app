import { useState, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

export default function PWAHandler() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallButton, setShowInstallButton] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // PWA가 이미 설치되어 있는지 확인
    const checkStandalone = () => {
      const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches ||
                              (window.navigator as any).standalone ||
                              document.referrer.includes('android-app://');
      setIsStandalone(isStandaloneMode);
    };

    checkStandalone();

    // Service Worker 등록
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
          .then((registration) => {
            console.log('Service Worker registered successfully:', registration.scope);
            
            // 업데이트 확인
            registration.addEventListener('updatefound', () => {
              const newWorker = registration.installing;
              if (newWorker) {
                newWorker.addEventListener('statechange', () => {
                  if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    // 새 버전이 사용 가능함을 알림
                    toast('New version available!', {
                      description: 'Please refresh the page to update.',
                      action: {
                        label: 'Refresh',
                        onClick: () => {
                          if (registration.waiting) {
                            registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                            window.location.reload();
                          }
                        }
                      }
                    });
                  }
                });
              }
            });

            // 서비스 워커 상태 변경 감지
            navigator.serviceWorker.addEventListener('controllerchange', () => {
              window.location.reload();
            });
          })
          .catch((registrationError) => {
            console.error('Service Worker registration failed:', registrationError);
          });
      });
    }

    // 설치 프롬프트 이벤트 리스너
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallButton(true);
    };

    // 앱이 설치된 후 이벤트
    const handleAppInstalled = () => {
      console.log('PWA was installed');
      setShowInstallButton(false);
      setDeferredPrompt(null);
      toast.success('App installed successfully!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    
    setDeferredPrompt(null);
    setShowInstallButton(false);
  };

  // iOS Safari 설치 안내
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isInStandaloneMode = (window.navigator as any).standalone;

  if (isIOS && !isInStandaloneMode && !isStandalone) {
    return (
      <div className="fixed bottom-4 left-4 right-4 bg-[#5db075] text-white p-4 rounded-lg shadow-lg z-50 install-prompt">
        <div className="flex items-start gap-3">
          <div className="text-2xl">📱</div>
          <div className="flex-1 text-sm">
            <p className="font-medium mb-1">Add to Home Screen</p>
            <p className="text-xs opacity-90">
              Tap the Share button below and select "Add to Home Screen" to use this app like a native app.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Android/Desktop 설치 버튼
  if (showInstallButton && !isStandalone) {
    return (
      <div className="fixed bottom-4 left-4 right-4 bg-[#5db075] text-white p-4 rounded-lg shadow-lg z-50 install-prompt">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="font-medium text-sm mb-1">Install App</p>
            <p className="text-xs opacity-90">Add to your home screen for a better experience</p>
          </div>
          <button
            onClick={handleInstallClick}
            className="ml-3 bg-white text-[#5db075] px-3 py-1 rounded text-sm font-medium hover:bg-gray-100 transition-colors"
          >
            Install
          </button>
        </div>
      </div>
    );
  }

  return null;
}