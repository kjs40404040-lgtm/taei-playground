// 공공데이터 API 서비스 - TourAPI 연동
import type { EventItem } from '../types';

// Vercel Serverless Function 사용 (배포 시 /api/events로 호출)
// 로컬 개발 시에는 localhost:3003 사용
const isDev = typeof window !== 'undefined' && window.location.hostname === 'localhost';
const API_BASE_URL = isDev ? 'http://localhost:3003' : '';

// 지역명을 서버가 인식할 수 있는 형식으로 변환
const regionNameMap: { [key: string]: string } = {
    '서울': '서울특별시',
    '인천': '인천광역시',
    '대전': '대전광역시',
    '대구': '대구광역시',
    '광주': '광주광역시',
    '부산': '부산광역시',
    '울산': '울산광역시',
    '세종': '세종특별자치시',
    '경기': '경기도',
    '강원': '강원특별자치도',
    '충북': '충청북도',
    '충남': '충청남도',
    '경북': '경상북도',
    '경남': '경상남도',
    '전북': '전라북도',
    '전남': '전라남도',
    '제주': '제주특별자치도'
};

export interface EventApiResponse {
    success: boolean;
    total: number;
    region: string;
    period: string;
    events: EventItem[];
    error?: string;
}

/**
 * TourAPI를 통해 실제 축제/행사 정보를 가져옵니다.
 */
export async function fetchRealEvents(regionL1: string, regionL2?: string): Promise<EventApiResponse> {
    try {
        // 지역명 정규화
        const normalizedRegion = regionNameMap[regionL1] || regionL1;

        const url = new URL(`${API_BASE_URL}/api/events`);
        url.searchParams.append('region', normalizedRegion);

        console.log('[EventAPI] Fetching events for:', normalizedRegion);

        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error(`API 요청 실패: ${response.status}`);
        }

        const data = await response.json() as EventApiResponse;

        // 이벤트 데이터 후처리
        if (data.events) {
            data.events = data.events.map(event => ({
                ...event,
                // 이미지가 없으면 기본 이미지 설정
                image_url: event.image_url || null,
                // 대상 연령 기본값
                target_age: event.target_age || '전 연령'
            }));
        }

        return data;

    } catch (error: any) {
        console.error('[EventAPI Error]', error);

        // 서버 연결 실패 시 AI 폴백 안내
        return {
            success: false,
            total: 0,
            region: regionL1,
            period: '',
            events: [],
            error: error.message || '이벤트 정보를 불러올 수 없습니다. 프록시 서버가 실행 중인지 확인하세요.'
        };
    }
}

/**
 * 프록시 서버 상태 확인
 */
export async function checkApiHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        const data = await response.json() as { status: string };
        return data.status === 'ok';
    } catch {
        return false;
    }
}
