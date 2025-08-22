import { useState, useEffect } from 'react';
import svgPaths from "../imports/svg-b5vccnzebm";
import { diary, topic, profile } from '../utils/api';
import { toast } from 'sonner@2.0.3';

interface DiaryEntry {
  id: string;
  date: string;
  originalText: string;
  correctedText?: string;
  createdAt: string;
}

interface UserProfile {
  name: string;
  email: string;
  totalDiaries: number;
  vocabularyCount: number;
}

interface DiaryEntryItemProps {
  entry: DiaryEntry;
  onClick: () => void;
}

function DiaryEntryItem({ entry, onClick }: DiaryEntryItemProps) {
  return (
    <div
      className="box-border content-stretch flex flex-col gap-0.5 items-start justify-start px-0 py-3.5 relative shrink-0 cursor-pointer hover:bg-gray-50"
      onClick={onClick}
    >
      <div
        aria-hidden="true"
        className="absolute border-[#bbbbbb] border-[0px_0px_0.33px] border-solid inset-0 pointer-events-none"
      />
      <div className="font-['Pretendard:SemiBold',_sans-serif] leading-[0] not-italic overflow-ellipsis overflow-hidden relative shrink-0 text-[#000000] text-[18px] text-left text-nowrap">
        <p className="[text-overflow:inherit] block leading-[1.4] overflow-inherit whitespace-pre">{entry.date}</p>
      </div>
      <div className="font-['Pretendard:Regular',_sans-serif] leading-[0] not-italic overflow-ellipsis overflow-hidden relative shrink-0 text-[#888888] text-[16px] text-left text-nowrap w-[350px]">
        <p className="[text-overflow:inherit] [text-wrap-mode:inherit]\' [white-space-collapse:inherit] block leading-[1.4] overflow-inherit">
          {entry.preview}
        </p>
      </div>
    </div>
  );
}

function IconBottomSheet40X40() {
  return (
    <div className="relative shrink-0 size-10">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 40 40">
        <g>
          <path d="M10 13H27" stroke="var(--stroke-0, black)" strokeLinecap="round" />
          <path d="M10 17H27" stroke="var(--stroke-0, black)" strokeLinecap="round" />
          <path d="M10 21H27" stroke="var(--stroke-0, black)" strokeLinecap="round" />
          <path d={svgPaths.p11881580} stroke="var(--stroke-0, black)" />
          <path d="M26 29L30 33" stroke="var(--stroke-0, black)" />
          <path d={svgPaths.p262cf480} fill="var(--fill-0, black)" />
        </g>
      </svg>
    </div>
  );
}

function IconVocabulary() {
  return (
    <div className="relative shrink-0 size-10">
      <div className="absolute h-[26px] left-[7px] top-[7px] w-1.5">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" role="presentation" viewBox="0 0 6 26">
          <path d={svgPaths.p34f603c0} stroke="var(--stroke-0, #888888)" />
        </svg>
      </div>
      <div className="absolute h-[26px] left-[7px] rounded-sm top-[7px] w-[27px]">
        <div
          aria-hidden="true"
          className="absolute border border-[#888888] border-solid inset-0 pointer-events-none rounded-sm"
        />
      </div>
      <div className="absolute font-['Pretendard:Regular',_sans-serif] leading-[0] left-[18px] not-italic text-[#888888] text-[14px] text-left text-nowrap top-[13px]">
        <p className="block leading-[14px] whitespace-pre">A</p>
      </div>
    </div>
  );
}

function IconSettings() {
  return (
    <div className="relative shrink-0 size-10">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 40 40">
        <g>
          <g>
            <circle cx="20" cy="20" r="13.5" stroke="var(--stroke-0, #888888)" />
            <mask
              height="28"
              id="mask0_1_190"
              maskUnits="userSpaceOnUse"
              style={{ maskType: "alpha" }}
              width="28"
              x="6"
              y="6"
            >
              <circle
                cx="20"
                cy="20"
                fill="var(--fill-0, #D9D9D9)"
                r="13.5"
                stroke="var(--stroke-0, black)"
              />
            </mask>
            <g mask="url(#mask0_1_190)">
              <circle cx="20" cy="16.7692" r="4.88462" stroke="var(--stroke-0, #888888)" />
              <circle cx="20" cy="31.8462" r="10.2692" stroke="var(--stroke-0, #888888)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

interface BottomNavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  onClick: () => void;
}

function BottomNavItem({ icon, label, isActive = false, onClick }: BottomNavItemProps) {
  return (
    <div
      className="box-border content-stretch flex flex-col items-center justify-start p-0 relative shrink-0 size-[60px] cursor-pointer"
      onClick={onClick}
    >
      {icon}
      <div className={`font-['Pretendard:Regular',_sans-serif] leading-[0] not-italic relative shrink-0 text-[13px] text-left text-nowrap tracking-[-0.2px] ${isActive ? 'text-[#000000]' : 'text-[#888888]'}`}>
        <p className="adjustLetterSpacing block leading-[13px] whitespace-pre">{label}</p>
      </div>
    </div>
  );
}

interface HomePageProps {
  onWriteDiary: () => void;
  onViewVocabulary: () => void;
  onViewSettings: () => void;
  onViewDiary: (diary: DiaryEntry) => void;
}

export default function HomePage({ onWriteDiary, onViewVocabulary, onViewSettings, onViewDiary }: HomePageProps) {
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);
  const [todayTopic, setTodayTopic] = useState<string>('');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load user data in parallel
      const [diariesData, topicData, profileData] = await Promise.all([
        diary.getAll().catch(() => []),
        topic.getTodaysTopic().catch(() => '오늘 날씨는 어땠나요? 날씨에 대한 생각을 영어로 적어보세요!'),
        profile.get().catch(() => null)
      ]);

      setDiaryEntries(diariesData);
      setTodayTopic(topicData);
      setUserProfile(profileData);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('데이터를 불러오는데 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  };

  const getPreview = (text: string, maxLength: number = 50) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const today = new Date();
  const todayDateString = today.toISOString().split('T')[0];
  const hasWrittenToday = diaryEntries.some(entry => entry.date === todayDateString);

  if (isLoading) {
    return (
      <div 
        className="relative size-full flex items-center justify-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.4) 100%), linear-gradient(155.366deg, rgb(205, 235, 221) 0.63549%, rgb(250, 232, 209) 100%)",
        }}
      >
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-black rounded-full animate-spin mx-auto mb-4" />
          <p className="font-['Pretendard:Regular'] text-[16px] text-[#666]">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative size-full"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.4) 100%), linear-gradient(155.366deg, rgb(205, 235, 221) 0.63549%, rgb(250, 232, 209) 100%)",
      }}
    >
      {/* Today's Topic Section */}
      <div className="absolute font-['Pretendard:SemiBold',_sans-serif] leading-[0] left-5 not-italic overflow-ellipsis overflow-hidden text-[#000000] text-[20px] text-left text-nowrap top-10">
        <p className="[text-overflow:inherit] block leading-[1.4] overflow-inherit whitespace-pre">오늘의 주제</p>
      </div>
      
      <div className="-webkit-box absolute css-lciskr font-['Pretendard:Regular',_sans-serif] h-11 leading-[0] left-5 not-italic overflow-ellipsis overflow-hidden text-[#888888] text-[16px] text-left top-[72px] w-[350px]">
        <p className="block leading-[1.4]">{todayTopic}</p>
      </div>

      {/* My Diary Section */}
      <div className="absolute box-border content-stretch flex flex-col gap-1 items-start justify-start left-5 p-0 top-[148px]">
        <div className="font-['Pretendard:SemiBold',_sans-serif] leading-[0] not-italic overflow-ellipsis overflow-hidden relative shrink-0 text-[#000000] text-[20px] text-left text-nowrap">
          <p className="[text-overflow:inherit] block leading-[1.4] overflow-inherit whitespace-pre">나의 일기</p>
        </div>
        
        <div className="box-border content-stretch flex flex-col items-start justify-start p-0 relative shrink-0">
          {diaryEntries.length > 0 ? (
            diaryEntries
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((entry) => (
                <DiaryEntryItem 
                  key={entry.id} 
                  entry={{
                    id: entry.id,
                    date: formatDate(entry.createdAt),
                    content: entry.correctedText || entry.originalText,
                    preview: getPreview(entry.originalText)
                  }} 
                  onClick={() => onViewDiary({
                    id: entry.id,
                    date: formatDate(entry.createdAt),
                    content: entry.correctedText || entry.originalText,
                    preview: getPreview(entry.originalText)
                  })}
                />
              ))
          ) : (
            <div className="py-8 text-center w-full">
              <p className="font-['Pretendard:Regular'] text-[14px] text-[#888]">
                아직 작성한 일기가 없습니다.<br />
                첫 번째 영어 일기를 작성해보세요!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Write Diary Button */}
      <div
        className="absolute bg-[#000000] box-border content-stretch flex flex-row gap-1.5 h-14 items-center justify-center px-[137px] py-[15px] right-5 rounded-md top-[688px] w-[350px] cursor-pointer hover:bg-gray-800 transition-colors"
        onClick={onWriteDiary}
      >
        <div className="font-['Pretendard:SemiBold',_sans-serif] leading-[0] not-italic relative shrink-0 text-[#ffffff] text-[16px] text-center text-nowrap">
          <p className="block leading-[1.4] whitespace-pre">
            {hasWrittenToday ? '오늘의 일기 다시 보기' : '오늘의 일기 쓰기'}
          </p>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="absolute backdrop-blur-[2px] backdrop-filter bg-[rgba(255,255,255,0.8)] bottom-0 h-[84px] left-1/2 translate-x-[-50%] w-[390px]">
        <div className="h-[84px] overflow-clip relative w-[390px]">
          <div className="absolute box-border content-stretch flex flex-row items-start justify-between left-0 px-10 py-0 top-3 w-[390px]">
            <BottomNavItem
              icon={<IconBottomSheet40X40 />}
              label="일기 쓰기"
              isActive={true}
              onClick={onWriteDiary}
            />
            <BottomNavItem
              icon={<IconVocabulary />}
              label="단어장"
              isActive={false}
              onClick={onViewVocabulary}
            />
            <BottomNavItem
              icon={<IconSettings />}
              label="내 설정"
              isActive={false}
              onClick={onViewSettings}
            />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute border-[#bbbbbb] border-[0.33px_0px_0px] border-solid inset-0 pointer-events-none"
        />
      </div>
    </div>
  );
}