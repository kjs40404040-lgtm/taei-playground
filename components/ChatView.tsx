import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

const ChatView: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: '안녕하세요! 태이놀이터 AI 어시스턴트입니다. 육아, 놀이터, 지역 행사 등 궁금한 점을 물어보세요! 😊',
            timestamp: Date.now()
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            // @ts-ignore - Vite env types
            const apiKey = import.meta.env.VITE_API_KEY;
            if (!apiKey) {
                throw new Error('API 키가 설정되지 않았습니다');
            }

            const genAI = new GoogleGenAI(apiKey);
            // @ts-ignore - Google GenAI types
            const model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash'
            });

            const systemPrompt = `당신은 1-5세 영유아를 둔 가정을 위한 '태이놀이터탐색기'의 AI 어시스턴트입니다.
        
사용자의 질문에 친절하고 자세하게 답변해주세요. 다음 주제에 대해 전문적인 조언을 제공하세요:
- 영유아 발달 및 육아 팁
- 놀이터, 키즈카페, 체험공간 추천
- 지역 육아 시설 및 프로그램
- 영유아 놀이 활동 아이디어
- 안전한 외출 및 활동 가이드

답변은 간결하면서도 실용적으로, 한국어로 작성하세요.`;

            // 대화 히스토리를 포함한 프롬프트 생성
            const conversationHistory = messages
                .filter(m => m.id !== '1') // 초기 메시지 제외
                .map(m => `${m.role === 'user' ? '사용자' : 'AI'}: ${m.content}`)
                .join('\n\n');

            const fullPrompt = `${systemPrompt}

이전 대화:
${conversationHistory}

사용자: ${userMessage.content}

AI:`;

            // @ts-ignore - Google GenAI types
            const result = await model.generateContent(fullPrompt);
            const response = await result.response;
            const text = response.text();

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: text,
                timestamp: Date.now()
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error: any) {
            console.error('Chat error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: '죄송합니다. 답변을 생성하는 중 오류가 발생했습니다. 다시 시도해주세요.',
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    };

    const quickQuestions = [
        '3세 아이 놀이 추천',
        '계룡시 키즈카페 추천',
        '비오는 날 실내 활동',
        '영유아 발달 단계'
    ];

    return (
        <div className="flex flex-col h-[calc(100vh-200px)] bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl overflow-hidden shadow-lg">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-[24px]">smart_toy</span>
                    </div>
                    <div>
                        <h2 className="text-lg font-black">AI 상담사</h2>
                        <p className="text-xs text-purple-100">무엇이든 물어보세요</p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === 'user'
                                    ? 'bg-indigo-600 text-white rounded-tr-sm'
                                    : 'bg-white text-slate-800 rounded-tl-sm shadow-md'
                                }`}
                        >
                            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                            <p
                                className={`text-[10px] mt-1 ${message.role === 'user' ? 'text-indigo-200' : 'text-slate-400'
                                    }`}
                            >
                                {formatTime(message.timestamp)}
                            </p>
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-white rounded-2xl rounded-tl-sm shadow-md px-4 py-3 flex items-center gap-2">
                            <div className="flex gap-1">
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                            <span className="text-xs text-slate-500">답변 생성 중...</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions */}
            {messages.length <= 1 && !loading && (
                <div className="px-4 pb-3">
                    <p className="text-xs text-slate-500 mb-2 font-semibold">추천 질문:</p>
                    <div className="flex flex-wrap gap-2">
                        {quickQuestions.map((q, i) => (
                            <button
                                key={i}
                                onClick={() => setInput(q)}
                                className="px-3 py-1.5 bg-white text-slate-700 text-xs font-medium rounded-full border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 transition-all"
                            >
                                {q}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input */}
            <div className="bg-white border-t border-slate-200 p-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="궁금한 점을 물어보세요..."
                        disabled={loading}
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50"
                    />
                    <button
                        onClick={sendMessage}
                        disabled={!input.trim() || loading}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 font-bold shadow-lg shadow-indigo-200"
                    >
                        <span className="material-symbols-outlined text-[20px]">send</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatView;
