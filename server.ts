// TourAPI 프록시 서버
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.PORT || 3003;

// 환경변수에서 API 키 로드
const TOUR_API_KEY = process.env.TOUR_API_KEY || 'd31f19db404c64caf16d5e1aadb7296f4baaf31e74ed8afd1585596a8af8a2b6';

// CORS 설정 - 프론트엔드 URL 허용
const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    process.env.FRONTEND_URL || ''
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // 개발 모드에서는 모든 origin 허용
        if (!origin || allowedOrigins.some(allowed => origin.startsWith(allowed.replace(/\/$/, '')))) {
            callback(null, true);
        } else if (origin.includes('vercel.app') || origin.includes('railway.app')) {
            callback(null, true);
        } else {
            callback(null, true); // 일단 모두 허용 (배포 후 제한)
        }
    }
}));
app.use(express.json());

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

// 행사/축제 정보 조회 API
app.get('/api/events', async (req, res) => {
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
        // serviceKey는 인코딩하지 않고 그대로 사용 (공공데이터포털 2015년 이후 발급 키)
        const baseUrl = 'http://apis.data.go.kr/B551011/KorService1/searchFestival1';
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

        const apiUrl = `${baseUrl}?${params.toString()}`;

        console.log('[TourAPI] Fetching:', apiUrl.replace(TOUR_API_KEY, '***KEY***'));

        const response = await fetch(apiUrl);
        const rawText = await response.text();

        console.log('[TourAPI] Raw response (first 200 chars):', rawText.substring(0, 200));

        // JSON 파싱 시도
        let data;
        try {
            data = JSON.parse(rawText);
        } catch (parseError) {
            console.error('[TourAPI] JSON Parse Error. Raw response:', rawText.substring(0, 500));
            throw new Error(`API 응답 파싱 실패: ${rawText.substring(0, 100)}`);
        }

        // 응답 데이터 변환
        const items = data?.response?.body?.items?.item || [];
        const events = (Array.isArray(items) ? items : [items]).map((item: any) => ({
            event_id: item.contentid || `event-${Date.now()}-${Math.random()}`,
            title: item.title || '제목 없음',
            date: formatDate(item.eventstartdate),
            endDate: formatDate(item.eventenddate),
            organization: item.addr1 || '',
            location: item.addr1 || item.addr2 || '',
            description: item.title || '',
            target_age: '전 연령',
            registration_url: `https://search.naver.com/search.naver?query=${encodeURIComponent(item.title || '')}`,
            is_free: true, // API에서 제공하지 않으므로 기본값
            cost: null,
            source: 'api',
            confidence: 1.0,
            image_url: item.firstimage || item.firstimage2 || null,
            tel: item.tel || null
        }));

        res.json({
            success: true,
            total: events.length,
            region: region || '전국',
            period: `${eventStartDate} ~ ${eventEndDate}`,
            events
        });

    } catch (error: any) {
        console.error('[TourAPI Error]', error);
        res.status(500).json({
            success: false,
            error: error.message || 'API 호출 중 오류가 발생했습니다.'
        });
    }
});

// 날짜 포맷 변환 (YYYYMMDD -> YYYY-MM-DD)
function formatDate(dateStr: string | undefined): string {
    if (!dateStr || dateStr.length !== 8) return '';
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
}

// 헬스 체크
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🚀 TourAPI Proxy Server running on http://localhost:${PORT}`);
    console.log(`📅 Events API: http://localhost:${PORT}/api/events?region=충청남도`);
});
