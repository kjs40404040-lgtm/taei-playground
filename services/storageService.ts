
import { SavedItem } from '../types';

const STORAGE_KEYS = {
    SAVED_ITEMS: 'taei_saved_items',
    SEARCH_HISTORY: 'taei_search_history',
    USER_PREFERENCES: 'taei_user_preferences',
};

// 저장된 항목 관리
export const getSavedItems = (): SavedItem[] => {
    try {
        const items = localStorage.getItem(STORAGE_KEYS.SAVED_ITEMS);
        return items ? JSON.parse(items) : [];
    } catch (error) {
        console.error('Failed to load saved items:', error);
        return [];
    }
};

export const saveItem = (item: SavedItem): void => {
    try {
        const items = getSavedItems();
        // 중복 방지
        const exists = items.some(i => i.id === item.id);
        if (!exists) {
            items.unshift(item); // 최신 항목을 앞에 추가
            localStorage.setItem(STORAGE_KEYS.SAVED_ITEMS, JSON.stringify(items));
        }
    } catch (error) {
        console.error('Failed to save item:', error);
    }
};

export const removeSavedItem = (id: string): void => {
    try {
        const items = getSavedItems();
        const filtered = items.filter(i => i.id !== id);
        localStorage.setItem(STORAGE_KEYS.SAVED_ITEMS, JSON.stringify(filtered));
    } catch (error) {
        console.error('Failed to remove item:', error);
    }
};

export const isItemSaved = (id: string): boolean => {
    const items = getSavedItems();
    return items.some(i => i.id === id);
};

// 검색 히스토리 관리
export interface SearchHistoryEntry {
    query: string;
    region: string;
    childAges: number[];
    timestamp: number;
}

export const getSearchHistory = (): SearchHistoryEntry[] => {
    try {
        const history = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
        return history ? JSON.parse(history) : [];
    } catch (error) {
        console.error('Failed to load search history:', error);
        return [];
    }
};

export const addToSearchHistory = (entry: Omit<SearchHistoryEntry, 'timestamp'>): void => {
    try {
        let history = getSearchHistory();

        // 중복 제거 (동일한 쿼리와 지역)
        history = history.filter(h => !(h.query === entry.query && h.region === entry.region));

        // 새 항목 추가
        history.unshift({
            ...entry,
            timestamp: Date.now(),
        });

        // 최대 10개로 제한
        if (history.length > 10) {
            history = history.slice(0, 10);
        }

        localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));
    } catch (error) {
        console.error('Failed to add search history:', error);
    }
};

export const removeSearchHistoryItem = (timestamp: number): void => {
    try {
        const history = getSearchHistory();
        const filtered = history.filter(h => h.timestamp !== timestamp);
        localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(filtered));
    } catch (error) {
        console.error('Failed to remove search history item:', error);
    }
};

export const clearSearchHistory = (): void => {
    try {
        localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify([]));
    } catch (error) {
        console.error('Failed to clear search history:', error);
    }
};

// 사용자 설정 관리
export interface UserPreferences {
    defaultRegionL1?: string;
    defaultRegionL2?: string;
    defaultAges?: number[];
    theme?: 'light' | 'dark';
}

export const getUserPreferences = (): UserPreferences => {
    try {
        const prefs = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
        return prefs ? JSON.parse(prefs) : {};
    } catch (error) {
        console.error('Failed to load user preferences:', error);
        return {};
    }
};

export const saveUserPreferences = (preferences: UserPreferences): void => {
    try {
        const current = getUserPreferences();
        const updated = { ...current, ...preferences };
        localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updated));
    } catch (error) {
        console.error('Failed to save user preferences:', error);
    }
};
