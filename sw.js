/* 스릴러 서비스 워커
 * - 앱 껍데기(index.html·manifest·아이콘)는 캐시해 두고 바로 띄운다.
 * - data/videos.json 은 네트워크 우선: 새 목록을 먼저 받고, 네트워크가 없을 때만 마지막 목록을 쓴다.
 * - 유튜브 영상(iframe)·썸네일은 캐시하지 않는다. 원본은 항상 유튜브에서 직접 재생된다.
 */
const CACHE_NAME = 'danceshorts-v76'; // v76: 실화 범죄·미제사건 20편 추가(285→305편), 새 편이 목록 위쪽에 · v75: 쿠팡 파트너스 링크를 공식 딥링크(link.coupang.com/re/AFFSRP?pageKey={q}&lptag=AF1925764)로 원상복구 · v73: 중앙 house_ads 자사 정예 앱 7종(서식왕·세모판·운명·루미·모찌 캣 머지·별빛 용병단·스팟ON) + 쿠팡 카드 교차 배치(영상→쿠팡→서식왕→…)·카드 프레임 정리 · v72: 실화 범죄·미제사건 20편 추가(265→285편), 새 편이 목록 위쪽에 · v71: 실화 범죄·미제사건 20편 추가(245→265편), 새 편이 목록 위쪽에 · v70: 실화 범죄·미제사건 20편 추가(225→245편), 새 편이 목록 위쪽에 · v69: 실화 범죄·미제사건 20편 추가(205→225편), 새 편이 목록 위쪽에 · v68: 실화 범죄·미제사건 20편 추가(204→205편, 미제의 끝 19편은 채널 비공개로 제외), 새 편이 목록 위쪽에 · v67: 실화 범죄·미제사건 20편 추가(184→204편), 새 편이 목록 위쪽에 · v66: 실화 범죄·미제사건 20편 추가(164→184편), 새 편이 목록 위쪽에 · v65: 상단 구글 로그인 버튼 제거 · v64: 목록 아래 쿠팡 파트너스(AF1925764) 장르별 한 줄 배너 ·  // v63: 목록 머리줄에 👀 오늘 방문자 수 추가 ·  // v62: 실화 범죄·미제사건 20편 추가(144→164편), 새 편이 목록 위쪽에 · v61: 표지 업그레이드 — 장르 일러스트 표지·새 스플래시(탭으로 닫기) · v60: 광고 링크를 중앙 스위치(ads.json)에서 읽어 스토어 출시 시 자동 전환 · v59: 크로스 광고 6개 앱(서식왕·급똥·오늘도 심장ON·세모판·고기없소·자재SOS) 순환 — 아이콘 4개 추가 · // v58: 실화 범죄·미제사건 20편 추가(124→144편), 새 편이 목록 위쪽에 · // v57: 실화 범죄·미제사건 20편 추가(104→124편), 새 편이 목록 위쪽에 · // v56: 실화 범죄·미제사건 20편 추가(84→104편), 새 편이 목록 위쪽에 · // v55: 새로고침 뒤 보던 지점에서 이어 볼 때 '보던 곳 n분 n초부터 이어 볼게요' 한 줄 // v54: 새 버전이 깔려도 보는 중에는 새로고침하지 않음(앱을 벗어날 때 조용히 적용) + 새로고침 뒤 보던 영상·보던 지점 이어보기 + 유튜브가 스스로 멈추면 다시 걸기 // v53: 영상 안 시간 시크 바(유튜브 빨간 타임라인) — 하단 줄을 영상 속 위치 바로 바꿈(끌거나 눌러 그 지점으로, 0:22 / 15:03), 분할은 영상 아래 띠·전체화면은 광고 '건너뛰기' 자리를 비움 // v52: 10초 뒤로·앞으로 버튼(◀10·10▶) — 하단 진행 바 왼쪽, 분할·전체화면은 영상 아래 왼쪽, 재생 상태 유지·0초/끝 클램프 // v51: 급똥 광고 문구를 새 긴급 모드에 맞춤 — 카드·배너·전체화면 한 줄에 화장실·편의점·약국·카페·로또판매점 // v50: 목록에서 영상으로 들어가면 처음부터 분할(위 영상·아래 목록) + 가로 전체화면 아래 급똥·서식왕 한 줄 광고 // v49: 역대 인기(조회수 상위) 영상 15편 추가 // v48: 스킵 구멍 — 재생기 기준에 더해 살짝 잘린 가로 영상(4:3 등)은 화면 가장자리 기준으로도 비운다
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './privacy.html',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './splash.webp',
  './icons/ad-geupddong.png',
  './icons/ad-seosikwang.png',
  './icons/ad-simjangon.png',
  './icons/ad-semopan.png',
  './icons/ad-gogieopso.png',
  './icons/ad-jajaesos.png',
  './pkl-rate.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // 유튜브·카카오 등 다른 사이트는 그대로 둔다 (영상은 절대 캐시하지 않음)
  if (url.origin !== self.location.origin) return;

  // 페이지 이동: 네트워크 우선(브라우저 캐시도 건너뛰어 항상 최신 HTML), 실패하면 캐시된 앱 껍데기
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 영상 목록: 네트워크 우선, 실패 시 캐시
  if (url.pathname.endsWith('/data/videos.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // 그 밖의 같은 사이트 자원: 캐시 우선
  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request))
  );
});
