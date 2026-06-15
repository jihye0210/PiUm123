import React, { useState, useEffect, useRef } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Sparkles, 
  MessageCircle, 
  Send, 
  RefreshCw, 
  ArrowRight, 
  Copy, 
  Printer, 
  Check, 
  Layers, 
  Grid, 
  HelpCircle, 
  Award, 
  Star, 
  BookOpen, 
  Heart, 
  Compass, 
  ChevronRight, 
  User, 
  Download 
} from "lucide-react";
import { ExtractedPlan, ChatMessage } from "./types";

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "안녕! 나는 네가 발표 계획서를 신나게 작성할 수 있도록 함께 달릴 단짝 친구 AI 조력자 **피움이(Pium)**야! 🌱\n\n우리가 대화하며 생각을 나눌 때마다 네가 키우는 '생각의 미니어처 꽃'이 조금씩 무럭무럭 자라서 커다란 꽃으로 활짝 피어날(Pium) 거야!\n\n먼저 멋진 출발을 해볼까? **네가 평소에 좋아하거나 친구들에게 소개해 주고 싶은 커다란 주제**를 한 단어로 말해줄래? (예: 우주, 스마트폰, 고양이, 역사, 분리배출 등)",
      timestamp: new Date()
    }
  ]);
  
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [extractedPlan, setExtractedPlan] = useState<ExtractedPlan>({
    broadTopic: "",
    subTopic: "",
    suggestedSubTopics: [],
    motivation: "",
    mainPoint1: "",
    mainPoint2: "",
    conclusion: ""
  });
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeSlideTab, setActiveSlideTab] = useState<number>(1);
  const [copied, setCopied] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>("");
  const [showNameModal, setShowNameModal] = useState<boolean>(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle Quick Topic Suggestion Select
  const handleQuickBroadTopic = (topic: string) => {
    setInputValue(topic);
    handleSend(topic);
  };

  // Helper trigger to handle prompt reply
  const handleSend = async (forcedText?: string) => {
    const textToSend = forcedText ? forcedText.trim() : inputValue.trim();
    if (!textToSend || isLoading) return;

    if (!forcedText) {
      setInputValue("");
    }

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          currentStep: currentStep,
          extractedPlan: extractedPlan
        })
      });

      if (!response.ok) {
        throw new Error("서버와의 대화 연결에 실패했어요.");
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Append Pium response
      const assistantMsg: ChatMessage = {
        id: `pium-${Date.now()}`,
        role: "assistant",
        content: data.piumMessage,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMsg]);
      setCurrentStep(data.currentStep);
      
      // Update plan structure carefully (ensure nested suggestedSubtopics merge)
      setExtractedPlan(prev => ({
        ...prev,
        broadTopic: data.extractedPlan.broadTopic || prev.broadTopic,
        subTopic: data.extractedPlan.subTopic || prev.subTopic,
        suggestedSubTopics: data.extractedPlan.suggestedSubTopics || prev.suggestedSubTopics,
        motivation: data.extractedPlan.motivation || prev.motivation,
        mainPoint1: data.extractedPlan.mainPoint1 || prev.mainPoint1,
        mainPoint2: data.extractedPlan.mainPoint2 || prev.mainPoint2,
        conclusion: data.extractedPlan.conclusion || prev.conclusion
      }));

      // Focus on active slide based on step for interactive workbook
      if (data.currentStep > 1 && data.currentStep <= 5) {
        setActiveSlideTab(data.currentStep - 1);
      }

      if (data.isCompleted) {
        setIsCompleted(true);
        setCurrentStep(5);
        setActiveSlideTab(5);
      }

    } catch (e: any) {
      console.error(e);
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: `앗! 피움이의 생각 주머니에 잠시 문제가 생긴 것 같아요 😢 "${e.message || "다시 한 번 입력해 줄래요?"}" 다시 대답해 볼까?`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  // Reset helper plan
  const handleReset = () => {
    if (window.confirm("우와, 새로운 발표 꽃을 처음부터 새로 심을까요? 기존에 적었던 단계들이 모두 지워져요!")) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: "안녕! 나는 네가 발표 계획서를 신나게 작성할 수 있도록 함께 달릴 단짝 친구 AI 조력자 **피움이(Pium)**야! 🌱\n\n우리가 대화하며 생각을 나눌 때마다 네가 키우는 '생각의 미니어처 꽃'이 조금씩 무럭무럭 자라서 커다란 꽃으로 활짝 피어날(Pium) 거야!\n\n먼저 멋진 출발을 해볼까? **네가 평소에 좋아하거나 친구들에게 소개해 주고 싶은 커다란 주제**를 한 단어로 말해줄래? (예: 우주, 스마트폰, 고양이, 역사, 분리배출 등)",
          timestamp: new Date()
        }
      ]);
      setCurrentStep(1);
      setExtractedPlan({
        broadTopic: "",
        subTopic: "",
        suggestedSubTopics: [],
        motivation: "",
        mainPoint1: "",
        mainPoint2: "",
        conclusion: ""
      });
      setIsCompleted(false);
      setActiveSlideTab(1);
    }
  };

  // Copy Plan Text to Clipboard
  const handleCopyText = () => {
    const nameStr = studentName ? `${studentName}이` : '나';
    const planText = `
✨ ${nameStr}가 완성한 발표 계획서 꽃이 피었습니다!

[발표 계획서 정보]
1. 발표 주제: ${extractedPlan.subTopic || extractedPlan.broadTopic || '미선택'}
2. 발표자: ${studentName || '나'}
3. [처음 - 발표 동기]: ${extractedPlan.motivation || '아직 비어 있음'}
4. [가운데 - 핵심내용 1]: ${extractedPlan.mainPoint1 || '아직 비어 있음'}
5. [가운데 - 핵심내용 2]: ${extractedPlan.mainPoint2 || '아직 비어 있음'}
6. [끝 - 마무리/약속]: ${extractedPlan.conclusion || '아직 비어 있음'}

[디지털 저작 도구(캔바, PPT) 슬라이드 구성 팁!]
* 1슬라이드 (표지): 주제와 어울리는 깔끔한 글씨체와 대표 이미지 1장을 넣어봐!
* 2슬라이드 (처음): 네가 이 주제를 고른 이유를 친구들이 공감할 수 있게 뉴스 캡처나 사진으로 보여주면 좋아.
* 3~4슬라이드 (가운데): 가장 중요하다고 한 핵심 내용은 긴 글 대신 아이콘이나 짧은 키워드 중심으로 배치해 봐!
* 5슬라이드 (끝): 친구들에게 전하고 싶은 메시지를 큰 글씨로 강조하며 발표를 멋지게 마무리해 보자!
    `;
    navigator.clipboard.writeText(planText.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Trigger Print Friendly Dialog
  const handlePrint = () => {
    window.print();
  };

  // Render Botanical Flower/Plant Progress SVG
  const renderPlantProgress = () => {
    // Determine growth stage
    // Stage 1: Seed / Soil (Step 1)
    // Stage 2: Tiny leaf sprout (Step 2)
    // Stage 3: Stem & leaves (Step 3)
    // Stage 4: Little unopened flower bud (Step 4)
    // Stage 5: Full Beautiful Flower Blossom (Step 5 - Completed)
    
    return (
      <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-brand-sprout shadow-xs relative overflow-hidden h-44">
        {/* Background garden sparkles */}
        <div className="absolute top-2 right-2 flex space-x-1">
          <Sparkles className="w-4 h-4 text-brand-sun animate-pulse" />
        </div>

        <svg className="w-28 h-28" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Flowerpot Soil */}
          <ellipse cx="50" cy="88" rx="35" ry="8" fill="#eaf2eb" />
          <path d="M28 78 L32 94 A4 4 0 0 0 36 97 L64 97 A4 4 0 0 0 68 94 L72 78 Z" fill="#6c584c" />
          <path d="M24 73 L76 73 A3 3 0 0 1 79 76 L79 78 L21 78 L21 76 A3 3 0 0 1 24 73 Z" fill="#adc178" />
          <ellipse cx="50" cy="74" rx="25" ry="3" fill="#5c4d42" />

          {/* Plant Growth based on step */}

          {/* Seed stage: Step 1 */}
          {currentStep === 1 && (
            <g className="animate-bounce">
              {/* Little seeds resting */}
              <circle cx="50" cy="74" r="3" fill="#ffb703" />
              <circle cx="56" cy="73" r="2" fill="#ffd166" />
              {/* Question bubble / Sprout hint */}
              <path d="M50 55 C48 55, 47 50, 50 45 C51 45, 53 45, 50 55 Z" fill="#5b8266" opacity="0.6" />
            </g>
          )}

          {/* Sprout Leaf Stage: Step 2 */}
          {currentStep === 2 && (
            <g className="transition-all duration-700">
              {/* Little short stem */}
              <path d="M50 74 L50 60" stroke="#5b8266" strokeWidth="4" strokeLinecap="round" />
              {/* One small leaf turning right */}
              <path d="M50 63 C50 63, 62 60, 60 52 C58 52, 50 57, 50 63 Z" fill="#adc178" />
              <path d="M50 65 C50 65, 38 62, 40 54 C42 54, 50 59, 50 65 Z" fill="#adc178" opacity="0.7" />
            </g>
          )}

          {/* Growing Stem with Leaves: Step 3 */}
          {currentStep === 3 && (
            <g className="transition-all duration-700">
              {/* Tall Stem */}
              <path d="M50 74 C49 68, 51 55, 50 48" stroke="#5b8266" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Leaves */}
              <path d="M50 62 C50 62, 64 58, 62 48 C60 48, 50 54, 50 62 Z" fill="#a3b18a" />
              <path d="M50 53 C50 53, 36 49, 38 39 C40 39, 50 45, 50 53 Z" fill="#a3b18a" />
              {/* Stem top tiny tip */}
              <circle cx="50" cy="46" r="3.5" fill="#f4a261" />
            </g>
          )}

          {/* Bud Ready Stage: Step 4 */}
          {currentStep === 4 && (
            <g className="transition-all duration-700">
              {/* Stem */}
              <path d="M50 74 C48 65, 52 50, 50 36" stroke="#5b8266" strokeWidth="5" strokeLinecap="round" fill="none" />
              {/* Leaves */}
              <path d="M50 55 C50 55, 66 50, 63 38 C60 38, 50 46, 50 55 Z" fill="#5b8266" />
              <path d="M50 45 C50 45, 34 40, 37 28 C40 28, 50 36, 50 45 Z" fill="#5b8266" />
              {/* Orange/Yellow Bud */}
              <path d="M50 36 C42 36, 42 22, 50 18 C58 22, 58 36, 50 36 Z" fill="#f4a261" />
              <path d="M50 36 C46 36, 46 25, 50 21 C54 25, 54 36, 50 36 Z" fill="#e76f51" />
            </g>
          )}

          {/* Blooming Gorgeous Flower: Step 5 */}
          {currentStep === 5 && (
            <g className="animate-float">
              {/* Stem */}
              <path d="M50 74 C48 65, 51 44, 50 30" stroke="#5b8266" strokeWidth="5" strokeLinecap="round" fill="none" />
              {/* Leaves */}
              <path d="M50 52 C50 52, 68 46, 64 34 C61 34, 50 43, 50 52 Z" fill="#5b8266" />
              <path d="M50 42 C50 42, 32 36, 36 24 C39 24, 50 32, 50 42 Z" fill="#5b8266" />
              
              {/* Flower Petals */}
              <circle cx="50" cy="28" r="14" fill="#ffd166" />
              <circle cx="50" cy="11" r="9" fill="#ff7f70" opacity="0.9" />
              <circle cx="50" cy="45" r="9" fill="#ff7f70" opacity="0.9" />
              <circle cx="33" cy="28" r="9" fill="#ff7f70" opacity="0.9" />
              <circle cx="67" cy="28" r="9" fill="#ff7f70" opacity="0.9" />
              <circle cx="38" cy="16" r="9" fill="#ffb703" opacity="0.9" />
              <circle cx="62" cy="16" r="9" fill="#ffb703" opacity="0.9" />
              <circle cx="38" cy="40" r="9" fill="#ffb703" opacity="0.9" />
              <circle cx="62" cy="40" r="9" fill="#ffb703" opacity="0.9" />

              {/* Central disk */}
              <circle cx="50" cy="28" r="10" fill="#6c584c" />
              <circle cx="50" cy="28" r="7" fill="#ffd861" />
              {/* Smile Face for Kids */}
              <circle cx="47" cy="26" r="1" fill="#1e293b" />
              <circle cx="53" cy="26" r="1" fill="#1e293b" />
              <path d="M47 30 Q50 32 53 30" stroke="#1e293b" strokeWidth="1" strokeLinecap="round" fill="none" />
            </g>
          )}
        </svg>

        {/* Growth Label */}
        <div className="mt-2 text-center">
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-sprout text-brand-navy">
            {currentStep === 1 && "1단계: 씨앗 뿌리기 🌱"}
            {currentStep === 2 && "2단계: 아기 새싹 등장 🌿"}
            {currentStep === 3 && "3단계: 기둥 줄기 쑥쑥 🪴"}
            {currentStep === 4 && "4단계: 꽃망울 몽글몽글 🪻"}
            {currentStep === 5 && "5단계: 생각 꽃 대활짝! 🌸"}
          </span>
        </div>
      </div>
    );
  };

  // Pre-configured custom subtopic select
  const handleSelectSubtopic = (sub: string) => {
    // Automatically select subtopic
    handleSend(sub);
  };

  return (
    <div className="min-h-screen bg-brand-cream text-brand-navy font-sans antialiased overflow-x-hidden flex flex-col justify-between">
      
      {/* 5th Grade Student Name Input Modal at the start */}
      {showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-brand-sprout relative"
          >
            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
              <span className="text-5xl animate-float inline-block">🌸</span>
            </div>

            <h2 className="text-2xl font-bold font-display text-center text-brand-navy mt-4 mb-2">
              반가워! 내 이름을 알려줘!
            </h2>
            <p className="text-sm text-gray-500 text-center mb-6">
              선생님께 제출하기 전, 발표 계획서에 들어갈 네 이름을 적어볼까? 5학년 친구의 예쁜 이름을 들려줘!
            </p>

            <div className="space-y-4">
              <input 
                type="text" 
                placeholder="내 이름 (예: 김하람)" 
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                onKeyDown={(key) => key.key === "Enter" && studentName.length > 0 && setShowNameModal(false)}
                className="w-full px-4 py-3 border-2 border-brand-sprout rounded-2xl outline-none focus:border-brand-sage text-center text-lg font-semibold"
              />
              <button
                disabled={!studentName.trim()}
                onClick={() => setShowNameModal(false)}
                className="w-full py-3 bg-brand-sage hover:bg-brand-sage/90 disabled:bg-gray-200 text-white font-bold rounded-2xl transition duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                피움이랑 꽃 피우러 가기 <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main App Layout */}
      <div>
        
        {/* Navigation bar */}
        <header className="bg-white border-b border-brand-sprout px-4 py-3 sticky top-0 z-40 shadow-xs no-print">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-brand-sprout rounded-2xl flex items-center justify-center text-2xl font-black shadow-xs">
                🌱
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h1 className="text-lg font-extrabold font-display leading-none text-brand-navy">발표 계획서 도우미 '피움이'</h1>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 bg-brand-coral/15 text-brand-coral rounded-md">실과 5학년</span>
                </div>
                <p className="text-[11px] text-gray-500 font-medium">디지털 저작 도구로 발표 자료 만들기</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {studentName && (
                <div className="bg-brand-sprout/60 px-3 py-1 rounded-full text-xs font-bold text-brand-sage flex items-center space-x-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>{studentName} 5학년 친구</span>
                </div>
              )}
              <button 
                onClick={handleReset}
                className="p-2 hover:bg-red-55/10 text-red-500 hover:text-red-600 rounded-xl transition-all border border-red-250 cursor-pointer flex items-center space-x-1"
                title="처음부터 다시 쓰기"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="text-xs font-semibold hidden md:inline">처음부터 다시</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-76px)] items-stretch select-none no-print">
          
          {/* LEFT CHAT PANEL (lg:col-span-5) */}
          <section className="lg:col-span-5 bg-white rounded-3xl border border-brand-sprout flex flex-col justify-between overflow-hidden shadow-sm h-full">
            
            {/* AI Character Mini Panel */}
            <div className="p-3 bg-brand-sprout/45 border-b border-brand-sprout flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="relative">
                  <div className="w-10 h-10 bg-white rounded-full border border-brand-sage flex items-center justify-center text-xl shadow-xs">
                    💮
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 text-xs">💬</span>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-800">단짝 길잡이 피움이</h3>
                  <p className="text-[10px] text-brand-sage font-semibold">하나씩 천천히 알려줄게!</p>
                </div>
              </div>
              
              <div className="text-right text-[10px] font-mono text-gray-400">
                초등 5학년 과정
              </div>
            </div>

            {/* Chat Messages Log */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#fbfcfb]/50 select-text">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex gap-2 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    
                    {/* Character Avatar icon */}
                    {m.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-brand-sprout flex-shrink-0 flex items-center justify-center font-bold text-sm border border-brand-sage">
                        🌸
                      </div>
                    )}

                    <div>
                      <div className={`p-3 rounded-2xl text-xs md:text-sm shadow-xs leading-relaxed ${
                        m.role === 'user' 
                          ? 'bg-brand-sage text-white rounded-tr-none' 
                          : 'bg-white text-brand-navy border border-brand-sprout rounded-tl-none font-medium'
                      }`}>
                        {/* Preserve newline spacing correctly */}
                        {m.content.split('\n').map((line, key) => (
                          <span key={key} className="block mt-0.5">{line}</span>
                        ))}
                      </div>
                      <span className="text-[9px] text-gray-400 mt-1 block px-1 text-right">
                        {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                  </div>
                </div>
              ))}

              {/* Suggestions Interface inside the chat log container dynamically */}
              {extractedPlan.broadTopic && !extractedPlan.subTopic && extractedPlan.suggestedSubTopics && extractedPlan.suggestedSubTopics.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-brand-sun/10 border-2 border-dashed border-brand-sun/40 p-3 rounded-2xl my-3 space-y-2 pointer-events-auto"
                >
                  <p className="text-xs font-bold text-amber-800 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    피움이가 보여주는 추천 탐구 소주제:
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {extractedPlan.suggestedSubTopics.map((sub, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectSubtopic(sub)}
                        className="text-left text-xs bg-white hover:bg-brand-sun/20 border border-brand-sun/30 p-2.5 rounded-xl transition duration-150 font-medium text-gray-700 shadow-2xs hover:shadow-2xs cursor-pointer flex items-center justify-between"
                      >
                        <span>{sub}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {isLoading && (
                <div className="flex justify-start items-center space-x-2 p-3 bg-white border border-brand-sprout rounded-2xl w-fit">
                  <div className="w-2 h-2 bg-brand-sage rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-brand-sage rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-brand-sage rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs text-gray-400 font-semibold pl-1">피움이가 골똘히 생각하고 있어요...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Helper Cards under Step 1/Step 2 etc */}
            {currentStep === 1 && !extractedPlan.broadTopic && (
              <div className="px-3 py-2 bg-white border-t border-brand-sprout/60 flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] font-bold text-gray-400 pr-1">인기 키워드:</span>
                {["우주", "스마트폰 사용법", "길고양이 배려", "분리배출 요령", "독도 사랑"].map((keyword) => (
                  <button
                    key={keyword}
                    onClick={() => handleQuickBroadTopic(keyword)}
                    className="text-[10px] bg-brand-sprout/50 hover:bg-brand-sprout text-brand-sage px-2 py-1 rounded-full border border-brand-sprout transition-all cursor-pointer font-bold"
                  >
                    🚀 {keyword}
                  </button>
                ))}
              </div>
            )}

            {/* User Input actions box */}
            <div className="p-3 border-t border-brand-sprout bg-white flex items-center space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={isLoading || isCompleted}
                placeholder={
                  isCompleted 
                    ? "✨ 꽃이 활짝 피어 발표 계획서가 완성되었어요!"
                    : "피움이에게 어서 친절하게 대답해봐요..."
                }
                className="flex-1 bg-gray-50 disabled:bg-gray-100 border border-gray-200 outline-none rounded-2xl px-3.5 py-2.5 text-xs md:text-sm text-brand-navy font-semibold focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/20 transition-all placeholder:text-gray-400"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isLoading || isCompleted}
                className="bg-brand-sage hover:bg-brand-sage/90 disabled:bg-gray-200 cursor-pointer text-white p-2.5 rounded-2xl transition duration-150 shadow-xs flex-shrink-0"
              >
                <Send className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            </div>

          </section>

          {/* RIGHT WORKBOOK PANEL (lg:col-span-7) */}
          <section className="lg:col-span-7 flex flex-col space-y-4 h-full overflow-hidden">
            
            {/* Sprout visual status */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 flex-shrink-0">
              <div className="md:col-span-5">
                {renderPlantProgress()}
              </div>

              {/* Helper stats and guide banner */}
              <div className="md:col-span-7 bg-white rounded-2xl border border-brand-sprout p-4 flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center space-x-2 text-brand-sage">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs font-bold font-display">초등 5학년 실과 연계학습</span>
                  </div>
                  <h4 className="text-sm font-bold text-gray-800 mt-1">내가 말한 문장들이 슬라이드가 돼요!</h4>
                  <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
                    오른쪽 워크북에서 나의 대답이 실시간으로 발표 표지와 본문 내용에 장착되는 모습을 지켜보세요. 완성하면 PPT/캔바 제작 꿀팁 카드도 함께 구경해봐요!
                  </p>
                </div>
                
                {/* Visual state map */}
                <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 mt-2 border-t pt-2 border-brand-sprout">
                  <div className={`flex flex-col items-center ${currentStep >= 1 ? 'text-brand-sage' : ''}`}>
                    <div className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-white text-[8px]">1</div>
                    <span>주제</span>
                  </div>
                  <div className="text-gray-300">⋯</div>
                  <div className={`flex flex-col items-center ${currentStep >= 2 ? 'text-brand-sage' : ''}`}>
                    <div className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-white text-[8px]">2</div>
                    <span>동기 (처음)</span>
                  </div>
                  <div className="text-gray-300">⋯</div>
                  <div className={`flex flex-col items-center ${currentStep >= 3 ? 'text-brand-sage' : ''}`}>
                    <div className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-white text-[8px]">3</div>
                    <span>내용 (가운데)</span>
                  </div>
                  <div className="text-gray-300">⋯</div>
                  <div className={`flex flex-col items-center ${currentStep >= 4 ? 'text-brand-sage' : ''}`}>
                    <div className="w-4 h-4 rounded-full bg-current flex items-center justify-center text-white text-[8px]">4</div>
                    <span>실천 (끝)</span>
                  </div>
                  <div className="text-gray-300">⋯</div>
                  <div className={`flex flex-col items-center ${currentStep >= 5 ? 'text-brand-sun' : ''}`}>
                    <Star className="w-4 h-4 fill-current text-current" />
                    <span>완성!</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Screen Sandbox Container */}
            <div className="bg-white rounded-3xl border border-brand-sprout flex-1 flex flex-col overflow-hidden shadow-sm">
              
              {/* Slides tabs navigation */}
              <div className="flex bg-gray-50 border-b border-brand-sprout overflow-x-auto no-scrollbar justify-start">
                {[
                  { index: 1, label: "1. 표지 (제목)", icon: "🏷️" },
                  { index: 2, label: "2. 처음 (동기)", icon: "🌱" },
                  { index: 3, label: "3. 가운데 (핵심1)", icon: "💡" },
                  { index: 4, label: "4. 가운데 (핵심2)", icon: "📒" },
                  { index: 5, label: "5. 끝 (결론/동참)", icon: "🏁" }
                ].map((s) => (
                  <button
                    key={s.index}
                    onClick={() => setActiveSlideTab(s.index)}
                    className={`flex items-center space-x-1 px-4 py-2 border-b-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      activeSlideTab === s.index
                        ? "border-brand-sage text-brand-sage bg-white"
                        : "border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100/60"
                    }`}
                  >
                    <span>{s.icon}</span>
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Inside View of Selected Slide Card */}
              <div className="flex-1 p-5 overflow-y-auto flex flex-col justify-between space-y-4">
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlideTab}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1 flex flex-col"
                  >
                    
                    {/* Visual Slide mockup frame */}
                    <div className="relative w-full aspect-video scale-95 mx-auto bg-gradient-to-tr from-brand-sprout to-white rounded-2xl border-4 border-dashed border-brand-sage/35 shadow-sm p-4 md:p-6 flex flex-col justify-between overflow-hidden">
                      
                      {/* Interactive grid backing watermark */}
                      <div className="absolute inset-0 bg-[radial-gradient(#5b8266_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />

                      {/* Top banner watermark inside slide */}
                      <div className="flex justify-between items-center text-[9px] font-bold text-brand-sage/75">
                        <span>🏫 실과 발표 자료 목업</span>
                        <span>Slide {activeSlideTab} of 5</span>
                      </div>

                      {/* DYNAMIC CONTENTS BASED ON TAB */}

                      {/* SLIDE 1 CODE */}
                      {activeSlideTab === 1 && (
                        <div className="z-10 flex-1 flex flex-col justify-center items-center text-center space-y-3">
                          <span className="text-3xl animate-float">🧭</span>
                          <h2 className="text-lg md:text-2xl font-extrabold font-display text-brand-navy tracking-tight max-w-[85%] px-2">
                            {extractedPlan.subTopic || extractedPlan.broadTopic || "[선택한 구체적인 주제가 여기에 들어가요]"}
                          </h2>
                          <div className="text-[11px] md:text-sm text-gray-500 font-semibold px-2 py-0.5 rounded-full bg-brand-sprout border border-brand-sprout/60 flex items-center space-x-1.5">
                            <span>수정자:</span>
                            <span className="text-brand-sage">{studentName || "김하람(예시)"}</span>
                          </div>
                        </div>
                      )}

                      {/* SLIDE 2 CODE */}
                      {activeSlideTab === 2 && (
                        <div className="z-10 flex-1 flex flex-col justify-center items-center text-center space-y-3 px-4">
                          <span className="text-3xl">🌱</span>
                          <h3 className="text-xs md:text-sm font-extrabold text-[#7a9d70] uppercase tracking-wide">내가 이 주제를 정하게 된 동기란?</h3>
                          <p className="text-xs md:text-base font-semibold text-brand-navy leading-relaxed max-w-[90%] bg-white/70 backdrop-blur-xs p-3 rounded-xl border border-brand-sprout">
                            {extractedPlan.motivation ? `"${extractedPlan.motivation}"` : "[뉴스나 일상생활에서 이 소식을 왜 친구들에게 알려줘야겠다고 생각했는지에 대한 답변이 여기에 들어가요]"}
                          </p>
                        </div>
                      )}

                      {/* SLIDE 3 CODE */}
                      {activeSlideTab === 3 && (
                        <div className="z-10 flex-1 flex flex-col justify-center items-center text-center space-y-3 px-4">
                          <div className="w-8 h-8 rounded-full bg-brand-sage text-white flex items-center justify-center font-bold text-xs">1</div>
                          <h3 className="text-xs md:text-sm font-extrabold text-[#7a9d70] uppercase tracking-wide">발표에서 보여주고 싶은 핵심 정보 ⓵</h3>
                          <p className="text-xs md:text-base font-semibold text-brand-navy leading-relaxed max-w-[90%] bg-white/70 backdrop-blur-xs p-3 rounded-xl border border-brand-sprout">
                            {extractedPlan.mainPoint1 ? `"${extractedPlan.mainPoint1}"` : "[발표 내용 중 가장 중요하게 소개하고픈 첫 번째 중심 이야기나 사실 정보가 여기에 보여집니다]"}
                          </p>
                        </div>
                      )}

                      {/* SLIDE 4 CODE */}
                      {activeSlideTab === 4 && (
                        <div className="z-10 flex-1 flex flex-col justify-center items-center text-center space-y-3 px-4">
                          <div className="w-8 h-8 rounded-full bg-brand-sage text-white flex items-center justify-center font-bold text-xs">2</div>
                          <h3 className="text-xs md:text-sm font-extrabold text-[#7a9d70] uppercase tracking-wide">발표에서 보여주고 싶은 핵심 정보 ⓶</h3>
                          <p className="text-xs md:text-base font-semibold text-brand-navy leading-relaxed max-w-[90%] bg-white/70 backdrop-blur-xs p-3 rounded-xl border border-brand-sprout">
                            {extractedPlan.mainPoint2 ? `"${extractedPlan.mainPoint2}"` : "[발표 내용 중 가장 중요하게 소개하고픈 두 번째 중심 이야기나 사실 정보가 여기에 보여집니다]"}
                          </p>
                        </div>
                      )}

                      {/* SLIDE 5 CODE */}
                      {activeSlideTab === 5 && (
                        <div className="z-10 flex-1 flex flex-col justify-center items-center text-center space-y-3 px-4">
                          <span className="text-3xl animate-pulse">🌟</span>
                          <h3 className="text-xs md:text-sm font-extrabold text-brand-coral uppercase tracking-wide">친구들아, 꼭 이것만은 약속하자!</h3>
                          <p className="text-xs md:text-base font-semibold text-brand-navy leading-relaxed max-w-[90%] bg-white/70 backdrop-blur-xs p-3 rounded-xl border border-rose-100">
                            {extractedPlan.conclusion ? `"${extractedPlan.conclusion}"` : "[발표를 마칠 때 친구들과 동참하고 실천하고 싶은 약속이나 결론 메시지가 들어와요]"}
                          </p>
                        </div>
                      )}

                      {/* Slide bottom watermark */}
                      <div className="text-center text-[8px] text-gray-400 font-mono z-10">
                        {extractedPlan.broadTopic ? `#${extractedPlan.broadTopic} 발표수업자료` : ""}
                      </div>

                    </div>

                    {/* CANVA AND DIGITAL MAKING SLIDE TIP CARD */}
                    <div className="mt-4 bg-[#f9fbf9] rounded-2xl border border-brand-sprout p-4">
                      <div className="flex items-center space-x-2 text-brand-sage font-bold text-xs md:text-sm mb-2">
                        <Star className="w-4 h-4 fill-brand-sun text-brand-sun animate-spin [animation-duration:8s]" />
                        <span>💡 실과 디지털 활용 교정 꿀팁 (캔바, PPT 배치 팁!)</span>
                      </div>
                      
                      <div className="text-[11px] md:text-xs text-gray-600 font-medium leading-relaxed">
                        {activeSlideTab === 1 && (
                          <p>
                            <strong>1슬라이드 (표지 팁):</strong> 발표의 얼굴인 표지에요! 주제와 어울리는 분위기의 깔끔하고 눈에 잘 보이는 글씨체를 고르세요. 주제와 딱 들어맞는 예쁜 이미지 1장을 슬라이드 절반 크기로 꽉 채워 배치하면 집중도가 올라가요.
                          </p>
                        )}
                        {activeSlideTab === 2 && (
                          <p>
                            <strong>2슬라이드 (동기 처음 팁):</strong> 주제를 고른 이유를 글씨로만 가득 채우면 친구들이 지루해해요. 뉴스의 신뢰감을 전달할 캡처 기사나 한눈에 들어오는 일상 사진을 한 장 넣어 친구들의 공감대를 얻으세요!
                          </p>
                        )}
                        {activeSlideTab === 3 && (
                          <p>
                            <strong>3슬라이드 (가운데 핵심 팁):</strong> 정보글은 길어질수록 흥미를 잃게 돼요! 긴 설명 문장을 낱낱이 다 적기보다는 핵심 키워드를 꺼내고, 캔바나 PPT에 있는 어울리는 모양의 <strong>아이콘</strong>이나 <strong>도형</strong>을 써서 내용을 깔끔하게 요약 정리해 보세요!
                          </p>
                        )}
                        {activeSlideTab === 4 && (
                          <p>
                            <strong>4슬라이드 (가운데 핵심2 팁):</strong> 첫 번째 내용과 다른 분위기를 내기 위해 레이아웃을 살짝 바꿔 배정해 보거나, 색상 배리에이션을 다르게 하면 주의를 환기시키는 효과가 있어요. 큰 텍스트 상자를 가운데 하나 두고 강조하세요!
                          </p>
                        )}
                        {activeSlideTab === 5 && (
                          <p>
                            <strong>5슬라이드 (끝 결론 팁):</strong> 슬라이드 중심부에 친구들에게 전할 결정적 다짐이나 약속을 강조할 때, 평소에 쓰던 글씨보다 크고 굵은 헤드라인 사이즈를 주면 발표가 멋지게 빛나요. "감사합니다" 슬라이드 보다는 큰 당부 한 문장으로 깊은 인상을 남겨봐요!
                          </p>
                        )}
                      </div>
                    </div>

                  </motion.div>
                </AnimatePresence>

                {/* Print/Download Button Panel triggers at the completion or to view printable layout */}
                <div className="flex items-center space-x-2 mt-2 border-t pt-3 border-brand-sprout">
                  <button
                    onClick={handleCopyText}
                    className="flex-1 py-2.5 bg-brand-sprout/60 hover:bg-brand-sprout text-brand-sage font-bold text-xs rounded-xl transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer border border-brand-sprout"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-brand-sage" /> 복사 완료!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> 계획서 클립보드 복사
                      </>
                    )}
                  </button>
                  <button
                    onClick={handlePrint}
                    className="flex-1 py-2.5 bg-brand-sage hover:bg-brand-sage/90 text-white font-bold text-xs rounded-xl transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> 계획서 예쁘게 인쇄하기
                  </button>
                </div>

              </div>

            </div>

          </section>

        </main>

      </div>

      {/* FOOTER */}
      <footer className="bg-white border-t border-brand-sprout py-2 text-center text-[10px] text-gray-400 no-print flex-shrink-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-1">
          <p>© 2026 초등학교 5학년 실과 교배 - 디지털 저작 도구 발표 자료 지원 AI 피움이</p>
          <p className="font-mono">Created dynamically with Google DeepMind AI</p>
        </div>
      </footer>

      {/* PRINT-ONLY LAYOUT - Beautiful layout customized with CSS media print class */}
      <div className="hidden print-only p-8 select-text">
        <div className="text-center border-b-4 border-brand-sage pb-6">
          <span className="text-5xl">🌱</span>
          <h1 className="text-3xl font-extrabold text-brand-navy mt-2">
            내가 완성한 발표 계획서 꽃이 피었습니다!
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            초등학교 5학년 실과 - 디지털 저작 도구로 만드는 멋진 발표 자료 계획안
          </p>
        </div>

        <div className="my-6 grid grid-cols-2 gap-4">
          <div className="border p-3 rounded-lg">
            <span className="text-xs uppercase font-bold text-gray-400">발표자</span>
            <p className="text-lg font-bold text-brand-navy mt-1">{studentName || "나"}</p>
          </div>
          <div className="border p-3 rounded-lg">
            <span className="text-xs uppercase font-bold text-gray-400">발표 주제</span>
            <p className="text-lg font-bold text-brand-navy mt-1">{extractedPlan.subTopic || extractedPlan.broadTopic || "스마트폰"}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border p-4 rounded-xl">
            <h3 className="text-md font-bold text-brand-sage border-b pb-1">⓵ 처음 (발표하게 된 동기와 목적)</h3>
            <p className="text-sm mt-2 leading-relaxed text-gray-800">
              {extractedPlan.motivation || "아직 계획되지 않았거나 비공개 상태입니다."}
            </p>
          </div>

          <div className="border p-4 rounded-xl">
            <h3 className="text-md font-bold text-brand-sage border-b pb-1">⓶ 가운데 (핵심 내용 첫 번째)</h3>
            <p className="text-sm mt-2 leading-relaxed text-gray-800">
              {extractedPlan.mainPoint1 || "아직 계획되지 않았거나 비공개 상태입니다."}
            </p>
          </div>

          <div className="border p-4 rounded-xl">
            <h3 className="text-md font-bold text-brand-sage border-b pb-1">⓷ 가운데 (핵심 내용 두 번째)</h3>
            <p className="text-sm mt-2 leading-relaxed text-gray-800">
              {extractedPlan.mainPoint2 || "아직 계획되지 않았거나 비공개 상태입니다."}
            </p>
          </div>

          <div className="border p-4 rounded-xl">
            <h3 className="text-md font-bold text-brand-sage border-b pb-1">⓸ 끝 (마무리 및 동참의 약속)</h3>
            <p className="text-sm mt-2 leading-relaxed text-gray-800">
              {extractedPlan.conclusion || "아직 계획되지 않았거나 비공개 상태입니다."}
            </p>
          </div>
        </div>

        <div className="mt-8 bg-gray-50 border p-4 rounded-xl">
          <h4 className="text-sm font-bold text-gray-700">🛠️ 디지털 슬라이드 제작 팁 참고서</h4>
          <ul className="text-xs text-gray-500 mt-2 space-y-1 list-disc list-inside leading-loose">
            <li><strong>표지 슬라이드:</strong> 깔끔하고 굵은 글씨로 가독성 높이기, 관련 주제 이미지 1점</li>
            <li><strong>동기부여 슬라이드:</strong> 실제 사진이나 통계, 기사 캡처 그림으로 시선 확보</li>
            <li><strong>메인 본문 슬라이드 2장:</strong> 글씨는 최소한으로! 도형과 키워드, 직관적인 아이콘 사용하기</li>
            <li><strong>결론 약속 슬라이드:</strong> 큰 글씨 크기의 강력한 수칙 전달과 마감</li>
          </ul>
        </div>

        <div className="text-center mt-12 text-xs text-gray-450 border-t pt-4">
          학습 조력 파트너 피움이(Pium)와 함께 완료한 발표 수업 워크북
        </div>
      </div>

    </div>
  );
}
