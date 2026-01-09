
import React, { useState, useCallback, useEffect } from 'react';
import Layout from './components/Layout';
import AgeSelector from './components/AgeSelector';
import RegionSelector from './components/RegionSelector';
import InfoCard from './components/PlaceCard';
import SavedView from './components/SavedView';
import SearchHistory from './components/SearchHistory';
import EventCard from './components/EventCard';
import NoticeList from './components/NoticeList';
import EventsView from './components/EventsView';
import ChatView from './components/ChatView';
import { getRecommendations } from './services/geminiService';
import {
  getSavedItems,
  saveItem,
  removeSavedItem,
  isItemSaved,
  getSearchHistory,
  addToSearchHistory,
  type SearchHistoryEntry
} from './services/storageService';
import { AiEnvelope, TabKey, SavedItem, InfoItem, EventItem, NoticeItem } from './types';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedL1, setSelectedL1] = useState('전국');
  const [selectedL2, setSelectedL2] = useState('전체');
  const [selectedAges, setSelectedAges] = useState<number[]>([3]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [results, setResults] = useState<AiEnvelope | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTabKey, setActiveTabKey] = useState<TabKey>('공공기관');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  // New states for core features
  const [activeNav, setActiveNav] = useState<'explore' | 'saved' | 'events' | 'chat' | 'settings'>('explore');
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([]);

  // Load saved items and search history on mount
  useEffect(() => {
    setSavedItems(getSavedItems());
    setSearchHistory(getSearchHistory());
  }, []);

  useEffect(() => {
    if (results?.response.default_tab_key) {
      setActiveTabKey(results.response.default_tab_key);
    }
  }, [results]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("이 브라우저에서는 위치 정보를 지원하지 않습니다.");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocationLoading(false);
        setQuery("내 주변 아이와 가볼만한 곳");
        setSelectedL1('전국');
        setSelectedL2('전체');
      },
      (err) => {
        setLocationLoading(false);
        setError("위치 권한을 허용해주세요.");
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setActiveNav('explore'); // Switch to explore view

    try {
      const regionText = selectedL1 === '전국' ? '' : `${selectedL1} ${selectedL2 === '전체' ? '' : selectedL2}`.trim();
      const searchQuery = regionText ? `${regionText} ${query}`.trim() : query;

      // Add to search history
      addToSearchHistory({
        query: searchQuery,
        region: regionText || '전국',
        childAges: selectedAges
      });
      setSearchHistory(getSearchHistory());

      const response = await getRecommendations(searchQuery, {
        child_ages: selectedAges,
        region: regionText || '전국',
        current_time: new Date().toLocaleTimeString(),
        geo: coords ? { lat: coords.lat, lng: coords.lng, radius_km: 5 } : null
      });
      setResults(response);
    } catch (err: any) {
      setError(err.message || "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }, [query, selectedL1, selectedL2, selectedAges, coords]);

  const handleRegionSelect = (l1: string, l2: string) => {
    setSelectedL1(l1);
    setSelectedL2(l2);
    setCoords(null);
  };

  const handleSaveItem = (item: InfoItem) => {
    const id = item.item_id;
    if (isItemSaved(id)) {
      removeSavedItem(id);
    } else {
      const regionText = selectedL1 === '전국' ? '' : `${selectedL1} ${selectedL2 === '전체' ? '' : selectedL2}`.trim();
      const savedItem: SavedItem = {
        id,
        title: item.title,
        url: item.naver_url,
        type: 'info',
        organization: item.organization,
        source_type: item.source_type,
        savedAt: Date.now(),
        childAges: selectedAges,
        region: regionText || '전국'
      };
      saveItem(savedItem);
    }
    setSavedItems(getSavedItems());
  };

  const handleRemoveSaved = (id: string) => {
    removeSavedItem(id);
    setSavedItems(getSavedItems());
  };

  const handleSavedItemClick = (item: SavedItem) => {
    window.open(item.url, '_blank');
  };

  const handleHistoryClick = (entry: SearchHistoryEntry) => {
    setQuery(entry.query);
    if (entry.region && entry.region !== '전국') {
      const parts = entry.region.split(' ');
      setSelectedL1(parts[0] || '전국');
      setSelectedL2(parts[1] || '전체');
    } else {
      setSelectedL1('전국');
      setSelectedL2('전체');
    }
    setSelectedAges(entry.childAges);
    setTimeout(() => {
      handleSearch();
    }, 100);
  };

  const refreshHistory = () => {
    setSearchHistory(getSearchHistory());
  };

  const handleNavChange = (nav: 'explore' | 'saved' | 'events' | 'chat' | 'settings') => {
    setActiveNav(nav);
  };

  return (
    <Layout
      activeNav={activeNav}
      onNavChange={handleNavChange}
      savedCount={savedItems.length}
    >
      {activeNav === 'explore' && (
        <div className="flex flex-col gap-8 pb-10">
          {!results && !loading && (
            <div className="text-center py-10 flex flex-col gap-4">
              <div className="w-20 h-20 bg-indigo-100 rounded-3xl mx-auto flex items-center justify-center text-indigo-600">
                <span className="material-symbols-outlined text-[40px]">child_care</span>
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">아이와 함께 어디로 갈까요?</h2>
                <p className="text-slate-500 mt-2">행정구역을 선택하거나 현재 위치를 공유해주세요.</p>
              </div>
            </div>
          )}

          {/* Search Box */}
          <div className="bg-white p-5 rounded-3xl shadow-xl shadow-indigo-100/50 border border-indigo-50 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-grow">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="예: 아산 키즈카페"
                    className="w-full h-14 pl-12 pr-4 bg-slate-50 border-none rounded-2xl text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-600 text-sm"
                  />
                </div>
                <button
                  id="search-btn"
                  type="submit"
                  disabled={loading}
                  className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-lg"
                >
                  {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <span className="material-symbols-outlined">send</span>}
                </button>
              </form>
              <button
                onClick={handleGetLocation}
                disabled={locationLoading}
                className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all border ${coords ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-100'}`}
              >
                <span className="material-symbols-outlined text-[20px]">{coords ? 'my_location' : 'location_searching'}</span>
                {coords ? '현재 위치 확인됨' : '내 주변 장소 찾기'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-50">
              <RegionSelector selectedL1={selectedL1} selectedL2={selectedL2} onSelect={handleRegionSelect} />
              <AgeSelector selectedAges={selectedAges} onChange={setSelectedAges} />
            </div>
          </div>

          {/* Search History */}
          {searchHistory.length > 0 && !results && !loading && (
            <SearchHistory
              history={searchHistory}
              onHistoryClick={handleHistoryClick}
              onRefresh={refreshHistory}
            />
          )}

          {error && <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm flex items-center gap-3"><span className="material-symbols-outlined">error</span>{error}</div>}

          {results && !loading && (
            <div className="flex flex-col gap-6">
              <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg border border-slate-800">
                <div className="flex items-center gap-2 mb-3"><div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></div><span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">AI ANALYSIS SUMMARY</span></div>
                <p className="text-sm font-semibold leading-relaxed text-slate-200">{results.response.summary}</p>
              </div>

              {/* Top Recommendations */}
              {results.response.top_recommendations.length > 0 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2 px-2"><span className="material-symbols-outlined text-rose-500">stars</span><h3 className="text-sm font-black text-slate-800">이런 곳은 어때요? (Top Places)</h3></div>
                  <div className="flex overflow-x-auto pb-4 gap-4 -mx-4 px-4 scrollbar-hide">
                    {results.response.top_recommendations.map((place) => (
                      <div key={place.place_id} className="min-w-[280px] bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex flex-col gap-3">
                        <div className="flex justify-between items-start"><h4 className="font-bold text-slate-900">{place.name}</h4><span className="text-[10px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded font-bold">추천</span></div>
                        <div className="flex flex-wrap gap-1">{(place.why_good_for_ages || []).slice(0, 2).map((r, i) => (<span key={i} className="text-[9px] bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded border border-slate-100">{r}</span>))}</div>
                        <div className="flex items-center justify-between mt-1"><span className="text-[10px] text-slate-400">{place.distance_or_area}</span><button onClick={() => window.open(place.naver_url, '_blank')} className="text-[11px] font-black text-indigo-600 flex items-center gap-0.5">자세히<span className="material-symbols-outlined text-[14px]">chevron_right</span></button></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tabs - Always render headers */}
              <div className="flex bg-[#F8FAFC] p-1.5 rounded-2xl gap-1 border border-[#E2E8F0]">
                {(results.response.tab_headers || []).map((header) => {
                  const isActive = activeTabKey === header.tab_key;
                  return (
                    <button
                      key={header.tab_key}
                      onClick={() => setActiveTabKey(header.tab_key)}
                      className={`flex-1 py-3.5 rounded-xl text-[13px] font-black transition-all flex items-center justify-center gap-2 ${isActive ? 'bg-[#2F6BFF] text-[#FFFFFF] shadow-lg' : 'bg-[#F8FAFC] text-[#0B1220] hover:bg-slate-200'}`}
                    >
                      {header.label}
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-500'}`}>{header.count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Contents */}
              {activeTabKey === '지역 행사' ? (
                // Events Tab - Show events and notices
                <div className="flex flex-col gap-6">
                  {results.response.events && results.response.events.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {results.response.events.map(event => (
                          <EventCard key={event.event_id} event={event} />
                        ))}
                      </div>
                      {results.response.notices && results.response.notices.length > 0 && (
                        <NoticeList notices={results.response.notices} />
                      )}
                    </>
                  ) : (
                    <div className="col-span-full p-16 bg-white border border-dashed border-slate-200 rounded-3xl text-center flex flex-col items-center gap-3">
                      <span className="material-symbols-outlined text-slate-200 text-[48px]">event_busy</span>
                      <p className="text-slate-400 text-sm font-medium">등록된 행사가 없습니다</p>
                      <p className="text-slate-400 text-xs">다른 지역을 선택하거나 검색어를 입력해보세요</p>
                    </div>
                  )}
                </div>
              ) : (
                // Other Tabs - Show InfoCards
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {results.response.tabs[activeTabKey]?.items.length > 0 ? (
                    results.response.tabs[activeTabKey].items.map(item => (
                      <InfoCard
                        key={item.item_id}
                        item={item}
                        isSaved={isItemSaved(item.item_id)}
                        onSave={handleSaveItem}
                      />
                    ))
                  ) : (
                    <div className="col-span-full p-16 bg-white border border-dashed border-slate-200 rounded-3xl text-center flex flex-col items-center gap-3"><span className="material-symbols-outlined text-slate-200 text-[48px]">search_off</span><p className="text-slate-400 text-sm font-medium">추천 정보가 없습니다.</p></div>
                  )}
                </div>
              )}

              {/* Next Actions */}
              <div className="mt-6 flex flex-col gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">NEXT ACTIONS</span>
                <div className="flex flex-wrap gap-2">
                  {(results.response.next_actions || []).map((action, i) => (
                    <button key={i} onClick={() => { setQuery(String(action)); setTimeout(() => document.getElementById('search-btn')?.click(), 100); }} className="px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-[12px] font-bold text-slate-700 hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm active:scale-95">{String(action)}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {loading && <div className="flex flex-col gap-8 animate-pulse"><div className="h-32 bg-slate-200 rounded-3xl"></div><div className="h-12 bg-slate-200 rounded-xl"></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="h-64 bg-slate-100 rounded-2xl"></div><div className="h-64 bg-slate-100 rounded-2xl"></div></div></div>}
        </div>
      )}

      {activeNav === 'saved' && (
        <SavedView
          savedItems={savedItems}
          onRemove={handleRemoveSaved}
          onItemClick={handleSavedItemClick}
        />
      )}

      {activeNav === 'events' && (
        <EventsView />
      )}

      {activeNav === 'chat' && (
        <ChatView />
      )}

      {activeNav === 'settings' && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center">
            <span className="material-symbols-outlined text-slate-300 text-[48px]">settings</span>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-bold text-slate-800">설정</h3>
            <p className="text-sm text-slate-500 mt-1">설정 기능은 곧 추가됩니다!</p>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
