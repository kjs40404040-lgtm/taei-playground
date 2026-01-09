
import React from 'react';
import { SavedItem } from '../types';
import { removeSavedItem } from '../services/storageService';

interface SavedViewProps {
    savedItems: SavedItem[];
    onRemove: (id: string) => void;
    onItemClick: (item: SavedItem) => void;
}

const SavedView: React.FC<SavedViewProps> = ({ savedItems, onRemove, onItemClick }) => {
    const [filter, setFilter] = React.useState<'all' | 'place' | 'info'>('all');

    const filteredItems = savedItems.filter(item => {
        if (filter === 'all') return true;
        return item.type === filter;
    });

    if (savedItems.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center">
                    <span className="material-symbols-outlined text-slate-300 text-[48px]">bookmark_border</span>
                </div>
                <div className="text-center">
                    <h3 className="text-lg font-bold text-slate-800">저장된 항목이 없습니다</h3>
                    <p className="text-sm text-slate-500 mt-1">마음에 드는 장소를 저장해보세요!</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-800">저장된 장소</h2>
                <span className="text-sm font-bold text-slate-500">{savedItems.length}개</span>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-slate-100">
                <button
                    onClick={() => setFilter('all')}
                    className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all ${filter === 'all'
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                >
                    전체 ({savedItems.length})
                </button>
                <button
                    onClick={() => setFilter('place')}
                    className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all ${filter === 'place'
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                >
                    장소 ({savedItems.filter(i => i.type === 'place').length})
                </button>
                <button
                    onClick={() => setFilter('info')}
                    className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all ${filter === 'info'
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                >
                    정보 ({savedItems.filter(i => i.type === 'info').length})
                </button>
            </div>

            {/* Saved Items Grid */}
            <div className="grid grid-cols-1 gap-4">
                {filteredItems.length === 0 ? (
                    <div className="p-10 bg-white border border-dashed border-slate-200 rounded-3xl text-center">
                        <p className="text-slate-400 text-sm">해당 필터에 맞는 항목이 없습니다</p>
                    </div>
                ) : (
                    filteredItems.map(item => (
                        <div
                            key={item.id}
                            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow group"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 cursor-pointer" onClick={() => onItemClick(item)}>
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold ${item.type === 'place'
                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                                                : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                                            }`}>
                                            {item.type === 'place' ? '장소' : '정보'}
                                        </span>
                                        {item.source_type && (
                                            <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-slate-50 text-slate-500 border border-slate-100">
                                                {item.source_type}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-base font-bold text-slate-900 mb-1 line-clamp-2">{item.title}</h3>

                                    {item.organization && (
                                        <p className="text-xs text-indigo-500 font-bold mb-2">{item.organization}</p>
                                    )}

                                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
                                        {item.region && (
                                            <span className="flex items-center gap-0.5">
                                                <span className="material-symbols-outlined text-[12px]">location_on</span>
                                                {item.region}
                                            </span>
                                        )}
                                        {item.childAges && item.childAges.length > 0 && (
                                            <span className="flex items-center gap-0.5">
                                                <span className="material-symbols-outlined text-[12px]">child_care</span>
                                                {item.childAges.join(', ')}세
                                            </span>
                                        )}
                                        <span className="flex items-center gap-0.5">
                                            <span className="material-symbols-outlined text-[12px]">schedule</span>
                                            {new Date(item.savedAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>

                                    {item.notes && (
                                        <p className="mt-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-lg">{item.notes}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            window.open(item.url, '_blank');
                                        }}
                                        className="p-2 hover:bg-indigo-50 rounded-lg transition-colors group"
                                        title="상세보기"
                                    >
                                        <span className="material-symbols-outlined text-[20px] text-slate-400 group-hover:text-indigo-600">open_in_new</span>
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemove(item.id);
                                        }}
                                        className="p-2 hover:bg-rose-50 rounded-lg transition-colors group"
                                        title="삭제"
                                    >
                                        <span className="material-symbols-outlined text-[20px] text-slate-400 group-hover:text-rose-600">delete</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default SavedView;
