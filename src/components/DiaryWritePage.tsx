import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { ai, topic } from '../utils/api';
import { toast } from 'sonner@2.0.3';

interface DiaryWritePageProps {
  onBack: () => void;
  onCorrect: (content: string, result: any) => void;
}

export default function DiaryWritePage({ onBack, onCorrect }: DiaryWritePageProps) {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [todayTopic, setTodayTopic] = useState('');

  useEffect(() => {
    loadTodayTopic();
  }, []);

  const loadTodayTopic = async () => {
    try {
      const topicData = await topic.getTodaysTopic();
      setTodayTopic(topicData);
    } catch (error) {
      setTodayTopic('오늘 날씨는 어땠나요? 날씨에 대한 생각을 영어로 적어보세요!');
    }
  };

  const handleCorrect = async () => {
    if (!content.trim()) {
      toast.error('일기 내용을 입력해주세요');
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await ai.correct(content);
      onCorrect(content, result);
    } catch (error) {
      console.error('AI correction error:', error);
      toast.error('AI 교정 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="relative size-full"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.4) 100%), linear-gradient(155.366deg, rgb(205, 235, 221) 0.63549%, rgb(250, 232, 209) 100%)",
      }}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 h-16 flex items-center px-5 bg-white/20 backdrop-blur-sm">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onBack}
          className="p-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="ml-3 font-['Pretendard:SemiBold'] text-[18px] text-[#000000]">
          오늘의 일기 쓰기
        </h1>
      </div>

      {/* Today's Topic */}
      <div className="absolute top-20 left-5 right-5">
        <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="font-['Pretendard:SemiBold'] text-[16px] text-[#000000] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-yellow-500" />
              오늘의 주제
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-['Pretendard:Regular'] text-[14px] text-[#555555] leading-[1.4]">
              {todayTopic}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Writing Area */}
      <div className="absolute top-48 left-5 right-5 bottom-32">
        <Card className="h-full bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="font-['Pretendard:SemiBold'] text-[16px] text-[#000000]">
              영어 일기 작성
            </CardTitle>
            <p className="font-['Pretendard:Regular'] text-[12px] text-[#888888]">
              최소 한 문장 이상 작성해주세요
            </p>
          </CardHeader>
          <CardContent className="h-full pb-6">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your diary in English..."
              className="h-full resize-none border-0 bg-transparent font-['Pretendard:Regular'] text-[16px] leading-[1.6] focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-[#bbb]"
            />
            <div className="mt-2 text-right">
              <span className="font-['Pretendard:Regular'] text-[12px] text-[#888888]">
                {content.length} characters
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="absolute bottom-20 left-5 right-5 space-y-3">
        <Button
          onClick={handleCorrect}
          disabled={!content.trim() || isLoading}
          className="w-full h-12 bg-[#000000] hover:bg-gray-800 text-white font-['Pretendard:SemiBold'] text-[16px] rounded-md"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              AI가 교정 중입니다...
            </div>
          ) : (
            'AI 교정받기'
          )}
        </Button>
        
        <Button
          variant="outline"
          onClick={onBack}
          className="w-full h-10 bg-transparent border-gray-400 text-gray-600 font-['Pretendard:Regular'] text-[14px] rounded-md"
        >
          임시 저장 후 나가기
        </Button>
      </div>
    </div>
  );
}