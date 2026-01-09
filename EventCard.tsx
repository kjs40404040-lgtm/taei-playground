import React from 'react';
import type { EventItem } from '../types';

interface EventCardProps {
    event: EventItem;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        const dayOfWeek = dayNames[date.getDay()];
        return `${month}월 ${day}일 (${dayOfWeek})`;
    };

    const getDaysUntil = (dateStr: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const eventDate = new Date(dateStr);
        eventDate.setHours(0, 0, 0, 0);
        const diffTime = eventDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return '오늘';
        if (diffDays === 1) return '내일';
        if (diffDays < 7) return `D-${diffDays}`;
        return '';
    };

    const daysLabel = getDaysUntil(event.date);

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-all hover:border-indigo-300">
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">📅</span>
                        <span className="text-sm font-bold text-slate-700">{formatDate(event.date)}</span>
                        {daysLabel && (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-black rounded">
                                {daysLabel}
                            </span>
                        )}
                    </div>
                    <h4 className="text-base font-black text-slate-900 leading-snug">{event.title}</h4>
                </div>
            </div>

            <div className="flex flex-col gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="material-symbols-outlined text-[16px]">business</span>
                    <span>{event.organization}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="material-symbols-outlined text-[16px]">location_on</span>
                    <span>{event.location}</span>
                </div>
                {event.target_age && (
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="material-symbols-outlined text-[16px]">child_care</span>
                        <span>대상: {event.target_age}</span>
                    </div>
                )}
            </div>

            <p className="text-sm text-slate-600 line-clamp-2 mb-3">{event.description}</p>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                    {event.is_free ? (
                        <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold rounded">
                            무료
                        </span>
                    ) : (
                        <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[11px] font-bold rounded">
                            {event.cost || '유료'}
                        </span>
                    )}
                    <span className="text-[9px] text-slate-400">
                        {event.source === 'api' ? 'API' : 'AI'}
                    </span>
                </div>
                {event.registration_url && (
                    <button
                        onClick={() => window.open(event.registration_url, '_blank')}
                        className="px-4 py-2 bg-indigo-600 text-white text-xs font-black rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-1"
                    >
                        상세보기
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default EventCard;
