
import React from 'react';
import { InfoItem, TrustTier } from '../types';

interface PlaceCardProps {
  item: InfoItem;
  isSaved?: boolean;
  onSave?: (item: InfoItem) => void;
}

const TrustBadge: React.FC<{ tier: TrustTier }> = ({ tier }) => {
  const colors = {
    "높음": "bg-emerald-100 text-emerald-700 border-emerald-200",
    "중간": "bg-amber-100 text-amber-700 border-amber-200",
    "낮음": "bg-slate-100 text-slate-500 border-slate-200"
  };

  return (
    <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black border ${colors[tier]}`}>
      신뢰도 {tier}
    </span>
  );
};

const InfoCard: React.FC<PlaceCardProps> = ({ item, isSaved = false, onSave }) => {
  if (!item) return null;

  const placeholderImg = `https://picsum.photos/seed/${item.item_id}/400/250`;
  const imageUrl = item.image_url || placeholderImg;

  const handleOpenNaver = () => {
    window.open(item.naver_url, '_blank', 'noopener,noreferrer');
  };

  const whyRecommended = Array.isArray(item.why_recommended) ? item.why_recommended : [];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col group active:scale-[0.98] transition-transform">
      <div className="relative h-32 overflow-hidden">
        <img
          src={imageUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== placeholderImg) {
              target.src = placeholderImg;
            }
          }}
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          <div className="bg-indigo-600 text-white px-2 py-1 rounded-lg text-[9px] font-bold shadow-sm flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">info</span>
            {item.source_type}
          </div>
          <TrustBadge tier={item.trust_tier} />
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 leading-tight line-clamp-2">{item.title}</h3>
            <span className="text-[10px] font-bold text-slate-300 flex-shrink-0">RANK {item.source_priority_rank}</span>
          </div>
          {item.organization && (
            <span className="text-[11px] text-indigo-500 font-bold mt-1 block">{item.organization}</span>
          )}
        </div>

        <div className="bg-slate-50 p-2.5 rounded-xl">
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1.5 flex items-center gap-1">
            <span className="material-symbols-outlined text-[12px]">reviews</span>
            추천 사유
          </p>
          <ul className="flex flex-col gap-1">
            {whyRecommended.slice(0, 2).map((r, i) => (
              <li key={i} className="text-[11px] text-slate-600 flex items-start gap-1 leading-snug">
                <span className="text-indigo-400 mt-0.5">•</span> {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-slate-50 flex items-center justify-between">
          <div className="flex flex-col flex-1">
            <span className="text-[9px] text-slate-400 uppercase font-black tracking-widest">
              {item.freshness_note || '정보 확인 필요'}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500">신뢰도 {item.confidence * 100}%</span>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-400 to-indigo-600 rounded-full transition-all"
                  style={{ width: `${item.confidence * 100}%` }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {onSave && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSave(item);
                }}
                className={`p-2 rounded-xl transition-all ${isSaved
                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                  : 'bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'
                  }`}
                title={isSaved ? '저장됨' : '저장하기'}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {isSaved ? 'bookmark' : 'bookmark_border'}
                </span>
              </button>
            )}
            <button
              onClick={handleOpenNaver}
              className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-100"
            >
              상세보기
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoCard;
