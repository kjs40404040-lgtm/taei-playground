import React from 'react';
import type { NoticeItem } from '../types';

interface NoticeListProps {
    notices: NoticeItem[];
    onRefresh?: () => void;
}

const NoticeList: React.FC<NoticeListProps> = ({ notices, onRefresh }) => {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        return `${month}.${day}`;
    };

    if (notices.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                <span className="material-symbols-outlined text-slate-200 text-[48px]">notifications_off</span>
                <p className="text-slate-400 text-sm font-medium mt-2">공지사항이 없습니다</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                    <span className="material-symbols-outlined text-indigo-600">notifications_active</span>
                    최근 공지사항
                </h3>
                {onRefresh && (
                    <button
                        onClick={onRefresh}
                        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                        title="새로고침"
                    >
                        <span className="material-symbols-outlined text-[18px] text-slate-400">refresh</span>
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-2">
                {notices.map((notice) => (
                    <a
                        key={notice.notice_id}
                        href={notice.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 p-3 hover:bg-slate-50 rounded-xl transition-colors group"
                    >
                        <div className="flex-shrink-0 mt-0.5">
                            {notice.is_important ? (
                                <span className="material-symbols-outlined text-rose-500 text-[20px]">priority_high</span>
                            ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2"></span>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                                <p className={`text-sm ${notice.is_important ? 'font-bold text-slate-900' : 'text-slate-700'} line-clamp-2 group-hover:text-indigo-600 transition-colors`}>
                                    {notice.is_important && <span className="text-rose-600 mr-1">[중요]</span>}
                                    {notice.title}
                                </p>
                                <span className="material-symbols-outlined text-slate-300 text-[16px] group-hover:text-indigo-600 transition-colors flex-shrink-0">
                                    open_in_new
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-[11px] text-slate-500">{notice.organization}</span>
                                <span className="text-slate-300">•</span>
                                <span className="text-[11px] text-slate-400">{formatDate(notice.date)}</span>
                                {notice.category && (
                                    <>
                                        <span className="text-slate-300">•</span>
                                        <span className="text-[11px] text-slate-400">{notice.category}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </a>
                ))}
            </div>
        </div>
    );
};

export default NoticeList;
