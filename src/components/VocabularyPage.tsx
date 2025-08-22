import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ArrowLeft, Search, Plus, BookOpen, Volume2 } from 'lucide-react';
import { vocabulary } from '../utils/api';
import { toast } from 'sonner@2.0.3';

interface VocabularyWord {
  id: string;
  word: string;
  meaning: string;
  example: string;
  type: 'noun' | 'verb' | 'adjective' | 'adverb' | 'other';
  addedDate: string;
  reviewCount: number;
}



interface VocabularyPageProps {
  onBack: () => void;
}

export default function VocabularyPage({ onBack }: VocabularyPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState('all');
  const [vocabularyWords, setVocabularyWords] = useState<VocabularyWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVocabulary();
  }, []);

  const loadVocabulary = async () => {
    try {
      setIsLoading(true);
      const words = await vocabulary.getAll();
      setVocabularyWords(words);
    } catch (error) {
      console.error('Failed to load vocabulary:', error);
      toast.error('단어장을 불러오는데 실패했습니다');
      setVocabularyWords([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredVocabulary = vocabularyWords.filter(word => {
    const matchesSearch = word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         word.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedTab === 'all') return matchesSearch;
    return matchesSearch && word.type === selectedTab;
  });

  const getTypeColor = (type: VocabularyWord['type']) => {
    switch (type) {
      case 'noun': return 'bg-blue-100 text-blue-800';
      case 'verb': return 'bg-green-100 text-green-800';
      case 'adjective': return 'bg-purple-100 text-purple-800';
      case 'adverb': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeLabel = (type: VocabularyWord['type']) => {
    switch (type) {
      case 'noun': return '명사';
      case 'verb': return '동사';
      case 'adjective': return '형용사';
      case 'adverb': return '부사';
      default: return '기타';
    }
  };

  const playPronunciation = (word: string) => {
    // This would integrate with text-to-speech API
    console.log(`Playing pronunciation for: ${word}`);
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
          나의 단어장
        </h1>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto p-2"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {/* Search */}
      <div className="absolute top-20 left-5 right-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="단어 검색..."
            className="pl-10 h-11 bg-white/80 backdrop-blur-sm border-0 rounded-lg"
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="absolute top-36 left-5 right-5">
        <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div className="text-center">
                <p className="font-['Pretendard:SemiBold'] text-[20px] text-[#000000]">
                  {vocabularyWords.length}
                </p>
                <p className="font-['Pretendard:Regular'] text-[12px] text-[#666]">
                  총 단어
                </p>
              </div>
              <div className="text-center">
                <p className="font-['Pretendard:SemiBold'] text-[20px] text-[#000000]">
                  {vocabularyWords.filter(w => w.reviewCount >= 3).length}
                </p>
                <p className="font-['Pretendard:Regular'] text-[12px] text-[#666]">
                  복습 완료
                </p>
              </div>
              <div className="text-center">
                <p className="font-['Pretendard:SemiBold'] text-[20px] text-[#000000]">
                  {vocabularyWords.filter(w => w.reviewCount < 3).length}
                </p>
                <p className="font-['Pretendard:Regular'] text-[12px] text-[#666]">
                  복습 필요
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vocabulary List */}
      <div className="absolute top-60 left-5 right-5 bottom-5">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="h-full">
          <TabsList className="grid w-full grid-cols-5 bg-white/60 backdrop-blur-sm">
            <TabsTrigger value="all" className="text-xs">전체</TabsTrigger>
            <TabsTrigger value="noun" className="text-xs">명사</TabsTrigger>
            <TabsTrigger value="verb" className="text-xs">동사</TabsTrigger>
            <TabsTrigger value="adjective" className="text-xs">형용사</TabsTrigger>
            <TabsTrigger value="adverb" className="text-xs">부사</TabsTrigger>
          </TabsList>
          
          <TabsContent value={selectedTab} className="mt-4 h-full overflow-y-auto space-y-3 pb-20">
            {filteredVocabulary.map((word) => (
              <Card key={word.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-['Pretendard:SemiBold'] text-[16px] text-[#000000]">
                        {word.word}
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => playPronunciation(word.word)}
                        className="p-1 h-auto"
                      >
                        <Volume2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <Badge className={getTypeColor(word.type)}>
                      {getTypeLabel(word.type)}
                    </Badge>
                  </div>
                  
                  <p className="font-['Pretendard:Regular'] text-[14px] text-[#333] mb-2">
                    {word.meaning}
                  </p>
                  
                  <div className="p-2 bg-gray-50 rounded-md mb-2">
                    <p className="font-['Pretendard:Regular'] text-[13px] text-[#555] italic">
                      "{word.example}"
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>복습 {word.reviewCount}회</span>
                    <span>{new Date(word.addedDate).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {filteredVocabulary.length === 0 && (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="font-['Pretendard:Regular'] text-[14px] text-[#666]">
                  {searchTerm ? '검색 결과가 없습니다' : '저장된 단어가 없습니다'}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}