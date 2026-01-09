import React, { useState, useEffect } from 'react';
import EventCard from './EventCard';
import NoticeList from './NoticeList';
import RegionSelector from './RegionSelector';
import { getRecommendations } from './geminiService';
import { fetchRealEvents, checkApiHealth } from './services/eventApiService';
import type { EventItem, NoticeItem } from './types';

const EventsView: React.FC = () => {
    const [selectedL1, setSelectedL1] = useState('전국');
    const [selectedL2, setSelectedL2] = useState('전체');
    const [events, setEvents] = useState<EventItem[]>([]);
    const [notices, setNotices] = useState<NoticeItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dataSource, setDataSource] = useState<'api' | 'ai' | null>(null);

    // 지역 선택 시 자동으로 행사 검색
    useEffect(() => {
        if (selectedL1 !== '전국') {
            searchEvents();
        }
    }, [selectedL1, selectedL2]);

    const searchEvents = async () => {
        setLoading(true);
        setError(null);
        setDataSource(null);

        try {
            // 1. 먼저 실제 공공데이터 API 시도
            const apiResponse = await fetchRealEvents(selectedL1, selectedL2 !== '전체' ? selectedL2 : undefined);

            if (apiResponse.success && apiResponse.events.length > 0) {
                console.log('[EventsView] Using real API data:', apiResponse.events.length, 'events');
                setEvents(apiResponse.events);
                setNotices([]); // API에서는 공지사항 제공 안함
                setDataSource('api');
                return;
            }

            // 2. API 실패 시 AI 폴백
            console.log('[EventsView] Falling back to AI generation');
            const regionText = selectedL1 === '전국' ? '' : `${selectedL1} ${selectedL2 === '전체' ? '' : selectedL2}`.trim();
            const today = new Date();
            const monthLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

            const query = `${regionText} 영유아 어린이 행사 이벤트 프로그램 ${today.toISOString().split('T')[0]} ~ ${monthLater.toISOString().split('T')[0]}`;

            const response = await getRecommendations(query, {
                child_ages: [1, 2, 3, 4, 5],
                region: regionText || '전국',
                current_time: new Date().toLocaleTimeString(),
                geo: null
            });

            setEvents(response.response.events || []);
            setNotices(response.response.notices || []);
            setDataSource('ai');
        } catch (err: any) {
            setError(err.message || '행사 정보를 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegionSelect = (l1: string, l2: string) => {
        setSelectedL1(l1);
        setSelectedL2(l2);
    };

    return (
        <div className="flex flex-col gap-6 pb-10">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-6 rounded-3xl shadow-lg">
                <div className="flex items-center gap-3 mb-2">
                    <span className="material-symbols-outlined text-[32px]">event</span>
                    <h2 className="text-2xl font-black">지역 행사 캘린더</h2>
                </div>
                <p className="text-purple-100 text-sm">지역을 선택하면 영유아 대상 행사를 확인할 수 있습니다</p>
            </div>

            {/* Region Selector */}
            <div className="bg-white p-5 rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50">
                <div className="mb-3">
                    <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-indigo-600">location_on</span>
                        지역 선택
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">행사를 확인할 지역을 선택해주세요</p>
                </div>
                <RegionSelector
                    selectedL1={selectedL1}
                    selectedL2={selectedL2}
                    onSelect={handleRegionSelect}
                />
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-600 font-medium">행사 정보를 불러오는 중...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm flex items-center gap-3">
                    <span className="material-symbols-outlined">error</span>
                    {error}
                </div>
            )}

            {/* Events List */}
            {!loading && !error && selectedL1 !== '전국' && (
                <div className="flex flex-col gap-6">
                    {events.length > 0 ? (
                        <>
                            <div className="flex items-center justify-between px-2">
                                <h3 className="text-lg font-black text-slate-800">
                                    {selectedL1} {selectedL2 !== '전체' && selectedL2} 행사
                                </h3>
                                <span className="text-sm text-slate-500">{events.length}개</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {events.map(event => (
                                    <EventCard key={event.event_id} event={event} />
                                ))}
                            </div>

                            {notices.length > 0 && (
                                <div className="mt-4">
                                    <NoticeList notices={notices} />
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="p-16 bg-white border border-dashed border-slate-200 rounded-3xl text-center flex flex-col items-center gap-3">
                            <span className="material-symbols-outlined text-slate-200 text-[64px]">event_available</span>
                            <div>
                                <p className="text-slate-600 font-medium">등록된 행사가 없습니다</p>
                                <p className="text-slate-400 text-sm mt-1">다른 지역을 선택해보세요</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Initial State */}
            {!loading && selectedL1 === '전국' && (
                <div className="p-16 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-dashed border-indigo-200 rounded-3xl text-center flex flex-col items-center gap-4">
                    <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-indigo-600 text-[48px]">explore</span>
                    </div>
                    <div>
                        <p className="text-slate-700 font-bold text-lg">지역을 선택해주세요</p>
                        <p className="text-slate-500 text-sm mt-2">위에서 지역을 선택하면<br />해당 지역의 영유아 행사를 확인할 수 있습니다</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventsView;
