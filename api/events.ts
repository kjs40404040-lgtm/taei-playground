// Vercel Serverless Function - TourAPI Proxy
import type { VercelRequest, VercelResponse } from '@vercel/node';

// 환경변수에서 API 키 로드
const TOUR_API_KEY = process.env.TOUR_API_KEY || 'd31f19db404c64caf16d5e1aadb7296f4baaf31e74ed8afd1585596a8af8a2b6';

// 지역 코드 매핑
const areaCodeMap: { [key: string]: string } = {
    '서울특별시': '1',
    '인천광역시': '2',
    '대전광역시': '3',
    '대구광역시': '4',
    '광주광역시': '5',
    '부산광역시': '6',
    '울산광역시': '7',
    '세종특별자치시': '8',
    '경기도': '31',
    '강원특별자치도': '32',
    '충청북도': '33',
    '충청남도': '34',
    '경상북도': '35',
    '경상남도': '36',
    '전라북도': '37',
    '전라남도': '38',
    '제주특별자치도': '39'
};

// 날짜 포맷 변환 (YYYYMMDD -> YYYY-MM-DD)
function formatDate(dateStr: string | undefined): string {
    if (!dateStr || dateStr.length !== 8) return '';
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // CORS 헤더 설정
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        const { region, startDate, endDate } = req.query;

        // 지역명을 지역 코드로 변환
        const areaCode = areaCodeMap[region as string] || '';

        // 날짜 포맷: YYYYMMDD
        const today = new Date();
        const defaultStartDate = today.toISOString().split('T')[0].replace(/-/g, '');
        const thirtyDaysLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        const defaultEndDate = thirtyDaysLater.toISOString().split('T')[0].replace(/-/g, '');

        const eventStartDate = (startDate as string) || defaultStartDate;
        const eventEndDate = (endDate as string) || defaultEndDate;

        // TourAPI 호출 URL
        const params = new URLSearchParams({
            serviceKey: TOUR_API_KEY,
            numOfRows: '20',
            pageNo: '1',
            MobileOS: 'ETC',
            MobileApp: 'TaeiPlayground',
            _type: 'json',
            listYN: 'Y',
            arrange: 'A',
            eventStartDate: eventStartDate,
            eventEndDate: eventEndDate
        });

        if (areaCode) {
            params.append('areaCode', areaCode);
        }

        const apiUrl = `http://apis.data.go.kr/B551011/KorService1/searchFestival1?${params.toString()}`;

        console.log('[TourAPI] Fetching events...');

        const response = await fetch(apiUrl);
        const rawText = await response.text();

        // JSON 파싱 시도
        let data;
        try {
            data = JSON.parse(rawText);
        } catch (parseError) {
            console.error('[TourAPI] JSON Parse Error:', rawText.substring(0, 200));
            return res.status(200).json({
                success: false,
                total: 0,
                region: region || '전국',
                events: [],
                error: 'API 응답 파싱 실패 - API 키 활성화 대기 중일 수 있습니다.'
            });
        }

        // 응답 데이터 변환
        const items = data?.response?.body?.items?.item || [];
        const events = (Array.isArray(items) ? items : [items]).filter(item => item).map((item: any) => ({
            event_id: item.contentid || `event-${Date.now()}-${Math.random()}`,
            title: item.title || '제목 없음',
            date: formatDate(item.eventstartdate),
            endDate: formatDate(item.eventenddate),
            organization: item.addr1 || '',
            location: item.addr1 || item.addr2 || '',
            description: item.title || '',
            target_age: '전 연령',
            registration_url: `https://search.naver.com/search.naver?query=${encodeURIComponent(item.title || '')}`,
            is_free: true,
            cost: null,
            source: 'api',
            confidence: 1.0,
            image_url: item.firstimage || item.firstimage2 || null,
            tel: item.tel || null
        }));

        return res.status(200).json({
            success: true,
            total: events.length,
            region: region || '전국',
            period: `${eventStartDate} ~ ${eventEndDate}`,
            events
        });

    } catch (error: any) {
        console.error('[TourAPI Error]', error);
        return res.status(500).json({
            success: false,
            error: error.message || 'API 호출 중 오류가 발생했습니다.'
        });
    }
}
