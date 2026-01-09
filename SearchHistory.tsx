
import React from 'react';
import { SearchHistoryEntry, removeSearchHistoryItem, clearSearchHistory } from '../services/storageService';

interface SearchHistoryProps {
    history: SearchHistoryEntry[];
    onHistoryClick: (entry: SearchHistoryEntry) => void;
    onRefresh: () => void;
}

const SearchHistory: React.FC<SearchHistoryProps> = ({ history, onHistoryClick, onRefresh }) => {
    if (history.length === 0) {
        return null;
    }

    const handleRemoveItem = (timestamp: number, e: React.MouseEvent) => {
        e.stopPropagation();
        removeSearchHistoryItem(timestamp);
        onRefresh();
    };

    const handleClearAll = () => {
        if (window.confirm('모든 검색 기록을 삭제하시겠습니까?')) {
            clearSearchHistory();
            onRefresh();
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400 text-[18px]">history</span>
                    <span className="text-sm font-bold text-slate-700">최근 검색</span>
                </div>
                <button
                    onClick={handleClearAll}
                    className="text-[10px] font-bold text-slate-400 hover:text-rose-600 transition-colors"
                >
                    전체 삭제
                </button>
            </div>

            <div className="flex flex-col gap-2">
                {history.map((entry) => (
                    <button
                        key={entry.timestamp}
                        onClick={() => onHistoryClick(entry)}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors group text-left"
                    >
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-bold text-slate-800 truncate">{entry.query}</span>
                                {entry.region && entry.region !== '전국' && (
                                    <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[9px] font-bold flex-shrink-0">
                                        {entry.region}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                {entry.childAges && entry.childAges.length > 0 && (
                                    <span className="flex items-center gap-0.5">
                                        <span className="material-symbols-outlined text-[12px]">child_care</span>
                                        {entry.childAges.join(', ')}세
                                    </span>
                                )}
                                <span className="flex items-center gap-0.5">
                                    <span className="material-symbols-outlined text-[12px]">schedule</span>
                                    {formatTimestamp(entry.timestamp)}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="material-symbols-outlined text-[16px] text-slate-300 group-hover:text-indigo-600 transition-colors">
                                search
                            </span>
                            <button
                                onClick={(e) => handleRemoveItem(entry.timestamp, e)}
                                className="p-1 hover:bg-slate-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                title="삭제"
                            >
                                <span className="material-symbols-outlined text-[16px] text-slate-400 hover:text-rose-600">
                                    close
                                </span>
                            </button>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

// 타임스탬프를 상대적인 시간으로 변환
const formatTimestamp = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;

    return new Date(timestamp).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
};

export default SearchHistory;
