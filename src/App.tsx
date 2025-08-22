import { useState, useEffect } from 'react';
import HomePage from './components/HomePage';
import DiaryWritePage from './components/DiaryWritePage';
import CorrectionResultPage from './components/CorrectionResultPage';
import VocabularyPage from './components/VocabularyPage';
import AuthPage from './components/AuthPage';
import PWAHandler from './components/PWAHandler';
import { auth } from './utils/api';
import { Toaster } from './components/ui/sonner';

type Screen = 'home' | 'write' | 'correction' | 'vocabulary' | 'settings';

interface DiaryEntry {
  id: string;
  date: string;
  content: string;
  preview: string;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [currentDiaryContent, setCurrentDiaryContent] = useState('');
  const [currentCorrectionResult, setCurrentCorrectionResult] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    checkAuthStatus();

    // URL 파라미터 기반 딥링크 처리
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get('action');
    if (action === 'write') {
      setCurrentScreen('write');
    } else if (action === 'vocabulary') {
      setCurrentScreen('vocabulary');
    }

    // 뒷 버튼 핸들링
    const handlePopState = () => {
      setCurrentScreen('home');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const checkAuthStatus = async () => {
    try {
      const session = await auth.getSession();
      setIsAuthenticated(!!session);
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  const navigateToHome = () => {
    setCurrentScreen('home');
    window.history.pushState(null, '', '/');
  };

  const navigateToWrite = () => {
    setCurrentScreen('write');
    window.history.pushState(null, '', '/?action=write');
  };

  const navigateToVocabulary = () => {
    setCurrentScreen('vocabulary');
    window.history.pushState(null, '', '/?action=vocabulary');
  };

  const navigateToSettings = () => {
    setCurrentScreen('settings');
    window.history.pushState(null, '', '/?action=settings');
  };
  
  const handleCorrect = (content: string, result: any) => {
    setCurrentDiaryContent(content);
    setCurrentCorrectionResult(result);
    setCurrentScreen('correction');
    window.history.pushState(null, '', '/?action=correction');
  };

  const handleSaveDiary = () => {
    setCurrentScreen('home');
    window.history.pushState(null, '', '/');
  };

  const handleViewDiary = (diary: DiaryEntry) => {
    // Show diary detail or navigate to specific diary view
    console.log('Viewing diary:', diary);
  };

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setIsAuthenticated(false);
      setCurrentScreen('home');
      window.history.pushState(null, '', '/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomePage
            onWriteDiary={navigateToWrite}
            onViewVocabulary={navigateToVocabulary}
            onViewSettings={navigateToSettings}
            onViewDiary={handleViewDiary}
          />
        );
      
      case 'write':
        return (
          <DiaryWritePage
            onBack={navigateToHome}
            onCorrect={handleCorrect}
          />
        );
      
      case 'correction':
        return (
          <CorrectionResultPage
            originalText={currentDiaryContent}
            correctionResult={currentCorrectionResult}
            onBack={() => setCurrentScreen('write')}
            onSave={handleSaveDiary}
          />
        );
      
      case 'vocabulary':
        return (
          <VocabularyPage
            onBack={navigateToHome}
          />
        );
      
      case 'settings':
        return (
          <div 
            className="w-full min-h-screen flex items-center justify-center p-5"
            style={{
              backgroundImage:
                "linear-gradient(90deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.4) 100%), linear-gradient(155.366deg, rgb(205, 235, 221) 0.63549%, rgb(250, 232, 209) 100%)",
            }}
          >
            <div className="text-center bg-white/80 backdrop-blur-sm p-8 rounded-lg shadow-xl max-w-sm w-full">
              <h2 className="text-xl font-['Pretendard:SemiBold'] mb-4">설정</h2>
              <p className="text-gray-600 mb-6 font-['Pretendard:Regular'] text-sm">
                더 많은 설정 기능이 곧 추가될 예정입니다!
              </p>
              <div className="space-y-3">
                <button
                  onClick={navigateToHome}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md font-['Pretendard:Regular']"
                >
                  홈으로 돌아가기
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 bg-red-500 text-white rounded-md font-['Pretendard:Regular']"
                >
                  로그아웃
                </button>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  // Show loading state while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="w-full min-h-screen bg-white relative overflow-hidden">
        {/* 전체 화면 배경 */}
        <div className="absolute inset-0 bg-white" />
        
        {/* 콘텐츠 컨테이너 */}
        <div className="relative z-10 w-full max-w-md mx-auto min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-gray-300 border-t-[#5db075] rounded-full animate-spin mx-auto mb-4" />
            <p className="font-['Pretendard:Regular'] text-[16px] text-[#666]">로딩 중...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show authentication page if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="w-full min-h-screen bg-white relative overflow-hidden">
        {/* 전체 화면 배경 */}
        <div className="absolute inset-0 bg-white" />
        
        {/* 콘텐츠 컨테이너 */}
        <div className="relative z-10 w-full max-w-md mx-auto min-h-screen">
          <AuthPage onAuthSuccess={handleAuthSuccess} />
        </div>
        
        <PWAHandler />
        <Toaster />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white relative overflow-hidden">
      {/* 전체 화면 배경 */}
      <div className="absolute inset-0 bg-white" />
      
      {/* 상태바 영역을 위한 safe area */}
      <div className="fixed top-0 left-0 right-0 h-0 bg-[#5db075] z-50" style={{ paddingTop: 'env(safe-area-inset-top)' }} />
      
      {/* 하단 safe area */}
      <div className="fixed bottom-0 left-0 right-0 h-0 bg-white z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} />
      
      {/* 콘텐츠 컨테이너 */}
      <div className="relative z-10 w-full max-w-md mx-auto min-h-screen" style={{ 
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)'
      }}>
        {renderCurrentScreen()}
      </div>
      
      <PWAHandler />
      <Toaster />
    </div>
  );
}