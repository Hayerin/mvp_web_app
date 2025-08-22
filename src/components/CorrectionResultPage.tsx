import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, CheckCircle, BookOpen, Share2 } from 'lucide-react';
import { diary, vocabulary } from '../utils/api';
import { toast } from 'sonner@2.0.3';

interface Correction {
  original: string;
  corrected: string;
  reason: string;
  type: 'grammar' | 'vocabulary' | 'expression';
}

interface CorrectionResultPageProps {
  originalText: string;
  correctionResult: {
    correctedText: string;
    corrections: Correction[];
  };
  onBack: () => void;
  onSave: () => void;
}

export default function CorrectionResultPage({ 
  originalText, 
  correctionResult,
  onBack, 
  onSave
}: CorrectionResultPageProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { correctedText, corrections } = correctionResult;

  const handleSave = async () => {
    if (isSaved) return;
    
    setIsSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      await diary.save(originalText, correctedText, corrections, today);
      setIsSaved(true);
      toast.success('일기가 저장되었습니다!');
      setTimeout(() => onSave(), 1000);
    } catch (error) {
      console.error('Failed to save diary:', error);
      toast.error('일기 저장에 실패했습니다');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToVocabulary = async (correction: Correction) => {
    try {
      await vocabulary.add(
        correction.corrected,
        correction.reason,
        `Original: ${correction.original} → Corrected: ${correction.corrected}`,
        correction.type
      );
      toast.success(`"${correction.corrected}"가 단어장에 추가되었습니다!`);
    } catch (error) {
      console.error('Failed to add to vocabulary:', error);
      toast.error('단어장 추가에 실패했습니다');
    }
  };

  const getTypeColor = (type: Correction['type']) => {
    switch (type) {
      case 'grammar': return 'bg-red-100 text-red-800';
      case 'vocabulary': return 'bg-blue-100 text-blue-800';
      case 'expression': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: Correction['type']) => {
    switch (type) {
      case 'grammar': return '문법';
      case 'vocabulary': return '어휘';
      case 'expression': return '표현';
      default: return '기타';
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
          AI 교정 결과
        </h1>
      </div>

      <div className="absolute top-20 left-5 right-5 bottom-5 overflow-y-auto space-y-4 pb-20">
        {/* Original vs Corrected */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="font-['Pretendard:SemiBold'] text-[16px] text-[#000000]">
              교정 결과
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-['Pretendard:SemiBold'] text-[14px] text-[#666] mb-2">원문</h4>
              <p className="font-['Pretendard:Regular'] text-[15px] text-[#333] leading-[1.6] p-3 bg-red-50 rounded-lg border-l-4 border-red-200">
                {originalText}
              </p>
            </div>
            <div>
              <h4 className="font-['Pretendard:SemiBold'] text-[14px] text-[#666] mb-2">교정문</h4>
              <p className="font-['Pretendard:Regular'] text-[15px] text-[#333] leading-[1.6] p-3 bg-green-50 rounded-lg border-l-4 border-green-200">
                {correctedText}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Corrections Detail */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="font-['Pretendard:SemiBold'] text-[16px] text-[#000000]">
              교정 포인트 ({corrections.length}개)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {corrections.map((correction, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={getTypeColor(correction.type)}>
                    {getTypeLabel(correction.type)}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-['Pretendard:Regular'] text-[14px] text-red-600 line-through">
                      {correction.original}
                    </span>
                    <span className="font-['Pretendard:Regular'] text-[14px] text-[#666]">→</span>
                    <span className="font-['Pretendard:SemiBold'] text-[14px] text-green-600">
                      {correction.corrected}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddToVocabulary(correction)}
                      className="ml-auto p-1 h-auto"
                    >
                      <BookOpen className="h-3 w-3" />
                    </Button>
                  </div>
                  <p className="font-['Pretendard:Regular'] text-[12px] text-[#666] leading-[1.4]">
                    {correction.reason}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={handleSave}
            disabled={isSaved || isSaving}
            className="w-full h-12 bg-[#000000] hover:bg-gray-800 text-white font-['Pretendard:SemiBold'] text-[16px] rounded-md"
          >
            {isSaved ? (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                저장 완료
              </div>
            ) : isSaving ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                저장 중...
              </div>
            ) : (
              '일기 저장하기'
            )}
          </Button>
          
          <Button
            variant="outline"
            className="w-full h-10 bg-transparent border-gray-400 text-gray-600 font-['Pretendard:Regular'] text-[14px] rounded-md"
          >
            <Share2 className="h-4 w-4 mr-2" />
            SNS에 공유하기
          </Button>
        </div>
      </div>
    </div>
  );
}