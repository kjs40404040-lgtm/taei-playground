
import { GoogleGenAI } from "@google/genai";
import { AiEnvelope } from "../types";

// Fixed: Escaped backticks inside the template literal to prevent premature closure and syntax errors.
const SYSTEM_INSTRUCTION = `당신은 1-5세 아동을 둔 가정을 위한 '태이놀이터탐색기'의 제품 어시스턴트입니다.

CRITICAL: 반드시 다음 구조의 JSON 객체 하나만 반환하십시오. 텍스트 설명이나 코드 블록(\`\`\`json)을 포함하지 마십시오.

{
  "meta": {
    "app_name": "태이놀이터탐색기",
    "locale": "ko-KR"
  },
  "intent": "search",
  "response": {
    "summary": "한국어 요약",
    "default_tab_key": "공공기관",
    "tab_headers": [
      { "tab_key": "공공기관", "label": "공공기관", "count": 0 },
      { "tab_key": "민간 체험", "label": "민간 체험", "count": 0 },
      { "tab_key": "지역 행사", "label": "지역 행사", "count": 0 }
    ],
    "region_suggestions": {
      "needs_l2_selection": false,
      "l2_prompt": "",
      "l2_candidates": []
    },
    "top_recommendations": [],
    "tabs": {
      "공공기관": { 
        "items": [
          {
            "item_id": "unique_id",
            "title": "장소명을 여기에 반드시 입력",
            "organization": "운영 기관",
            "item_type": "공공기관",
            "source_type": "공공데이터",
            "source_priority_rank": 1,
            "trust_tier": "높음",
            "why_recommended": ["추천 이유 1", "추천 이유 2"],
            "naver_url": "https://search.naver.com/search.naver?query=장소명+지역명",
            "image_url": "https://example.com/place-photo.jpg",
            "confidence": 0.9,
            "freshness_note": "정보 최신성"
          }
        ]
      },
      "민간 체험": { "items": [] },
      "지역 행사": { "items": [] }
    },
    "events": [],
    "notices": [],
    "next_actions": []
  }
}

규칙:
1. 모든 필드는 반드시 한국어(ko-KR)로 작성하십시오.
2. 지원 광역(L1): ["서울특별시","경기도","인천광역시","강원특별자치도","세종특별자치시","충청남도","충청북도","대전광역시","부산광역시","대구광역시","울산광역시","광주광역시","전라남도","전라북도","경상남도","경상북도","제주특별자치도"]
3. 공공기관 탭은 육아종합지원센터, 도서관 등을 우선순위로 하고, 민간 체험 탭은 네이버플레이스 정보를 반드시 포함하십시오.
4. **CRITICAL: 모든 아이템의 "title" 필드는 반드시 실제 장소명으로 채워져야 합니다. 절대 빈 문자열이나 null이어서는 안 됩니다.**
5. **CRITICAL: 각 탭("공공기관", "민간 체험")마다 최소 15개 이상의 결과를 제공해야 합니다. 사용자에게 충분한 선택지를 제공하십시오.**
6. top_recommendations에도 최소 5개 이상의 장소를 포함하십시오.
7. 가능한 경우 "image_url" 필드에 해당 장소의 대표 이미지 URL을 제공하십시오. (선택사항)
8. 모든 아이템은 naver_url을 포함해야 합니다. 
7. IMPORTANT: naver_url은 반드시 네이버 검색 URL 형식으로 제공하십시오: https://search.naver.com/search.naver?query=장소명+지역명 (예: https://search.naver.com/search.naver?query=피너플랜드+충남)
8. 직접 장소 URL이 아닌 검색 URL을 사용하여 사용자가 정확한 장소를 찾을 수 있도록 하십시오.

지역 행사 탭 규칙 (사용자가 특정 지역을 선택한 경우):
**CRITICAL**: 사용자가 제공한 "오늘 날짜"를 기준으로 행사 날짜를 생성하십시오. 절대 임의의 미래 날짜를 사용하지 마십시오.
1. events 배열에 **오늘 날짜부터 30일 이내**의 영유아/어린이 대상 행사를 포함하십시오.
2. 각 이벤트는 다음 형식을 따르십시오:
   {
     "event_id": "unique_id",
     "title": "행사명",
     "date": "YYYY-MM-DD",  // 반드시 오늘~30일 이내 날짜
     "endDate": "YYYY-MM-DD" (선택),
     "organization": "주최 기관",
     "location": "장소",
     "description": "상세 설명",
     "target_age": "1-5세" 또는 "전 연령",
     "registration_url": "https://네이버_검색_URL",
     "is_free": true 또는 false,
     "cost": "5,000원" (유료인 경우),
     "source": "ai",
     "confidence": 0.8
   }
3. notices 배열에 육아 관련 기관의 최근 공지사항을 포함하십시오:
   {
     "notice_id": "unique_id",
     "title": "공지 제목",
     "organization": "기관명",
     "date": "YYYY-MM-DD",
     "url": "https://네이버_검색_URL",
     "is_important": true 또는 false,
     "category": "프로그램" 또는 "휴관" 등,
     "source": "ai"
   }
4. 날짜순으로 정렬 (가까운 날짜 우선)
5. 해당 지역에서 실제로 열릴 법한 행사(도서관 프로그램, 문화센터 체험, 지역 축제 등)를 현실적으로 생성하십시오.`;

function stripCodeFences(raw: string): string {
  return raw.replace(/```json/gi, "").replace(/```/g, "").trim();
}

function extractFirstJsonObject(raw: string): string {
  const s = stripCodeFences(raw);
  const start = s.indexOf("{");
  if (start === -1) throw new Error("JSON 시작 '{'를 찾지 못했습니다.");
  let depth = 0, inString = false, escape = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inString) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === '"') inString = false;
    } else {
      if (ch === '"') inString = true;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  throw new Error("JSON이 닫히지 않았습니다.");
}

export const getRecommendations = async (userPrompt: string, context?: any): Promise<AiEnvelope> => {
  // Use Vite's environment variable for browser compatibility
  const apiKey = import.meta.env.VITE_API_KEY;

  if (!apiKey) {
    throw new Error('API key is not configured. Please set VITE_API_KEY in .env.local file');
  }

  const ai = new GoogleGenAI({ apiKey });

  // 현재 날짜와 30일 후 날짜 계산
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const thirtyDaysLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const thirtyDaysLaterStr = thirtyDaysLater.toISOString().split('T')[0];

  const finalPrompt = `
    사용자 메시지: ${userPrompt}
    컨텍스트: ${JSON.stringify(context || {})}
    지역: ${context?.region || '전국'}
    연령: ${context?.child_ages}
    좌표: ${context?.geo ? JSON.stringify(context.geo) : '없음'}
    
    **중요 - 오늘 날짜**: ${todayStr}
    **행사 검색 기간**: ${todayStr} ~ ${thirtyDaysLaterStr} (30일 이내)
    
    요청: 위 규칙을 준수하여 'response' 키를 포함한 완전한 JSON 응답을 생성해줘.
    지역 행사의 경우, 반드시 오늘(${todayStr})부터 30일 이내(${thirtyDaysLaterStr}까지)의 날짜로 행사를 생성하세요.
  `;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: finalPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });

    // Property access .text instead of calling as method .text()
    const rawText = result.text || '';
    const jsonStr = extractFirstJsonObject(rawText);
    let parsed = JSON.parse(jsonStr);

    // 데이터 구조 강제 정규화: 모델이 'response' 래퍼를 생략하고 내용만 보낸 경우 처리
    if (!parsed.response && (parsed.summary || parsed.tabs || parsed.tab_headers)) {
      console.log("Normalizing flat response to AiEnvelope structure");
      parsed = {
        meta: parsed.meta || { app_name: "태이놀이터탐색기", locale: "ko-KR" },
        intent: parsed.intent || "search",
        response: parsed
      };
    }

    if (!parsed.response) {
      console.error("Invalid Structure Root Keys:", Object.keys(parsed));
      throw new Error("유효하지 않은 응답 구조입니다. 'response' 필드를 찾을 수 없습니다.");
    }

    // 내부 필드 누락 방지
    const res = parsed.response;
    if (!res.tabs) res.tabs = { "공공기관": { items: [] }, "민간 체험": { items: [] } };
    if (!res.top_recommendations) res.top_recommendations = [];
    if (!res.tab_headers) {
      res.tab_headers = [
        { tab_key: "공공기관", label: "공공기관", count: res.tabs["공공기관"]?.items?.length || 0 },
        { tab_key: "민간 체험", label: "민간 체험", count: res.tabs["민간 체험"]?.items?.length || 0 }
      ];
    }
    if (!res.next_actions) res.next_actions = [];

    return parsed as AiEnvelope;
  } catch (e) {
    console.error("Gemini Process Error:", e);
    throw new Error(e instanceof Error ? e.message : "AI 응답 분석 중 오류가 발생했습니다.");
  }
};
