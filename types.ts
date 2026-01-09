
export type TabKey = "공공기관" | "민간 체험" | "지역 행사";
export type TrustTier = "높음" | "중간" | "낮음";
export type Intent = "search" | "recommend" | "compare" | "detail" | "save" | "report_issue";

export interface TabHeader {
  tab_key: TabKey;
  label: string;
  count: number;
}

export interface InfoItem {
  item_id: string;
  title: string;
  organization?: string;
  item_type: TabKey;
  source_type: string;
  source_priority_rank: number;
  trust_tier: TrustTier;
  why_recommended: string[];
  naver_url: string;
  image_url?: string;
  confidence: number;
  freshness_note?: string;
}

export interface PlaceItem {
  place_id: string;
  name: string;
  why_good_for_ages: string[];
  key_facilities: string[];
  estimated_cost: string;
  distance_or_area: string;
  cautions: string[];
  naver_url: string;
  confidence: number;
}

export interface SavedItem {
  id: string;
  title: string;
  url: string;
  type: 'place' | 'info' | 'event';
  organization?: string;
  source_type?: string;
  savedAt: number;
  childAges?: number[];
  region?: string;
  tags?: string[];
  notes?: string;
}

// Regional Events
export interface EventItem {
  event_id: string;
  title: string;
  date: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  organization: string;
  location: string;
  description: string;
  target_age?: string; // "1-5세" 등
  registration_url?: string;
  is_free: boolean;
  cost?: string;
  source: 'ai' | 'api';
  confidence?: number;
  image_url?: string | null; // 축제 이미지 URL
  tel?: string | null; // 연락처
}

// Notices from organizations
export interface NoticeItem {
  notice_id: string;
  title: string;
  organization: string;
  date: string; // YYYY-MM-DD
  url: string;
  is_important: boolean;
  category?: string;
  source: 'ai' | 'crawled';
}

export interface AiResponsePayload {
  summary: string;
  default_tab_key: TabKey;
  tab_headers: TabHeader[];
  tabs: Record<TabKey, { items: InfoItem[] }>;
  top_recommendations: PlaceItem[];
  events?: EventItem[]; // 새로 추가
  notices?: NoticeItem[]; // 새로 추가
  region_suggestions: {
    needs_l2_selection: boolean;
    l2_prompt: string;
    l2_candidates: string[];
  };
  next_actions: string[];
}

export interface AiEnvelope {
  meta?: any;
  intent?: Intent;
  assumptions?: string[];
  query?: any;
  response: AiResponsePayload;
  safety_and_privacy_notes?: string[];
  fallback_plan?: string[];
}
