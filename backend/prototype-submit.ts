/**
 * ════════════════════════════════════════════════════════════════════════════════════════════
 * 백엔드 개발자용 — 반납 피드백 '의견 보내기'가 서버로 보낼 요청 (2026-12-04 정리, 아래 예시는 지금 화면에서 실제로 모은 값)
 * ════════════════════════════════════════════════════════════════════════════════════════════
 *
 * ■ 지금 상태
 *   프로토타입에는 아직 받을 서버가 없어 **실제로 보내지 않는다** — 보낼 주소(아래 SUBMIT_URLS 의 NEXT_PUBLIC_RETURN_FEEDBACK_URL)가 비어 있으면
 *   본문만 만들어 콘솔에 남긴다. 공유 사이트(socar-baker GitHub Pages)도 이 값 없이 만들어져 보내지 않고, 오른쪽 '보낸 내용' 칸에
 *   '의견 보내기'를 누를 때마다 만들어진 본문을 그대로 보여 준다 — 서버가 받을 모양을 거기서 바로 확인할 수 있다.
 *
 * ■ 요청
 *   POST <NEXT_PUBLIC_RETURN_FEEDBACK_URL>   Content-Type: application/json   (fetch keepalive — 화면을 떠나도 끝까지 보낸다)
 *
 * ■ 본문 필드
 *   form         string   양식 이름. 반납 피드백은 늘 'return-feedback'
 *   screen       string   보낸 프로토타입 화면 이름(예: '피드백 선틱 및 입력 · 라벨형 목록 (276:22388)'). 시안 구분용 — 서버 로직에 쓰지 않는다
 *   rating       number   별 수 1~5. 1~3 이면 '아쉬웠던 점' 목록, 4~5 이면 '좋았던 점' 목록이 화면에 보이고 그 목록의 값만 실린다
 *   items[]               고른 태그 — 화면 순서대로
 *     group      string   '아쉬웠던 점' | '좋았던 점'. 별 4~5 화면 맨 아래 '아쉬운 점이 있다면 알려주세요' 펼침에서 고른 태그는 '아쉬웠던 점'
 *     section    string   화면에 보이는 구역 제목 그대로. **분류 키로 쓰지 않는다** — 같은 구역도 목록마다 문구가 다르다
 *                         (별 1~3: '차량 내부 상태' / 별 4~5 펼침 안: '차량 내부 청결 상태는 어땠나요?'). 분류는 tags 로 한다
 *     label      string   태그 이름(예: '흙∙먼지') — 항목을 가리키는 고정 값. 같은 이름이 두 group 에 있을 수 있어(에어컨∙히터) group 과 함께 본다
 *     text       string   입력필드에 들어간 그 태그의 문장(예: '차 안에 먼지나 흙이 많았어요') — 사용자가 고쳐 쓸 수 있다
 *     edited     boolean  text 가 처음 문장과 다르면 true
 *     tags       string[] 서버 태그 이름 목록(화면 태그 버튼의 data-proto-tags 를 '|' 로 나눈 것 — 아래 대응표). 좋았던 점 태그에는
 *                         서버 태그가 달려 있지 않아 [] 이다
 *   etc[]                 입력필드 아래 직접 입력 칸에 쓴 글 — 비어 있으면 [] (앞뒤 공백 제거)
 *     group      string   '아쉬웠던 점' | '좋았던 점'
 *     text       string
 *   photos[]              (사진 첨부 칸이 있는 화면만 — 칸이 있으면 사진이 없어도 [] 로 실린다) 첨부한 사진, 최대 8장
 *     group      string   '아쉬웠던 점'
 *     section    string   그 사진을 붙인 태그의 구역 제목, 태그 없이 붙인 '그 밖의 사진'이면 ''
 *     label      string   그 사진을 붙인 태그 이름(items[].label 과 같은 값), '그 밖의 사진'이면 ''
 *     file       string   파일 이름
 *     size       number   바이트 수(흐름 띠 상태 보기에 미리 넣은 예시 사진은 0)
 *                         프로토타입은 이름 · 크기만 싣는다 — 사진 파일을 어떻게 올릴지(본문과 함께 · 먼저 올리고 주소만)는 서버를 만들 때 정한다
 *   submittedAt  string   보낸 시각(ISO 8601 · UTC). 다시 보낼 때(아래 '응답 처리')도 같은 값이다
 *
 * ■ 화면이 미리 막는 것 — 서버 검증 기준으로 쓸 수 있다
 *   · 글자 수: 입력필드 하나마다 그 안의 태그 문장(text)들 + 직접 입력 글(etc)을 합해 300자까지(아쉬웠던 점 · 좋았던 점 입력필드 모두
 *     data-proto-limit-total="300", lib/prototype-fill.ts)
 *   · 사진: 8장까지(data-proto-photo-max="8", lib/prototype-photo.ts)
 *   · 보이는 목록에서 고른 태그도, 직접 입력 글도 없으면 '의견 보내기'가 꺼져 있어 보내지 않는다(버튼의 data-proto-enable-when —
 *     별 4~5 의 '아쉬운 점' 펼침 안 태그만 고른 경우는 켜지지 않는다)
 *   · 숨은 목록(별 수로 가려진 목록)에서 고른 태그 · 쓴 글은 싣지 않는다 — 별 2개에서 쓴 글이 별 4개로 바꾼 뒤 보낸 본문에 섞이지 않는다
 *
 * ■ 응답 처리(실제 앱 기준 — 프로토타입은 결과와 상관없이 '잘 받았어요' 팝업만 띄운다)
 *   · 2xx → 성공('소중한 의견, 잘 받았어요' 팝업)
 *   · 연결 끊김 · 408 · 429 · 5xx → 1초 · 3초 뒤 같은 본문을 다시 보낸다(모두 세 번). 세 번 다 실패하면 '전송 실패' 팝업
 *     → 서버가 저장하고도 5xx 로 답하면 **같은 본문이 다시 온다**(submittedAt 까지 같다) — 중복 처리가 필요하면 서버에서 거른다
 *   · 그 밖의 4xx → 다시 보내지 않고 바로 '전송 실패' 팝업
 *
 * ■ 예시 ① 별 2개 · 태그 2개 · 직접 입력(사진 첨부 칸이 있는 화면이라 photos: [])
 *   { "form": "return-feedback", "screen": "피드백 선틱 및 입력 · 라벨형 목록 (276:22388)", "rating": 2,
 *     "items": [
 *       { "group": "아쉬웠던 점", "section": "차량 내부 상태", "label": "흙∙먼지", "text": "차 안에 먼지나 흙이 많았어요", "edited": false,
 *         "tags": ["먼지·흙·모래", "차 내부 · 기타"] },
 *       { "group": "아쉬웠던 점", "section": "차량 정비 상태", "label": "긁힌 자국", "text": "긁힌 자국이 있었어요", "edited": false,
 *         "tags": ["흠집", "흠집·파손", "차 외부 · 기타"] } ],
 *     "etc": [{ "group": "아쉬웠던 점", "text": "트렁크 문이 잘 안 닫혔어요" }],
 *     "photos": [],
 *     "submittedAt": "2026-12-04T02:20:26.205Z" }
 * ■ 예시 ② 사진 — 태그에 붙인 사진과 그 밖의 사진(흐름 띠 '2-9 사진 첨부' 상태에서 보낸 것 중 2장)
 *     "photos": [
 *       { "group": "아쉬웠던 점", "section": "차량 정비 상태", "label": "긁힌 자국", "file": "mid-k5.png", "size": 0 },
 *       { "group": "아쉬웠던 점", "section": "", "label": "", "file": "compact-avante-n.png", "size": 0 } ]
 * ■ 예시 ③ 별 4개 — 좋았던 점 태그(서버 태그 없음) + 아쉬운 점 펼침 태그(group 은 아쉬웠던 점)
 *     "rating": 4,
 *     "items": [
 *       { "group": "좋았던 점", "section": "차량 내부 상태", "label": "실내 청결", "text": "차 안이 깨끗했어요", "edited": false, "tags": [] },
 *       { "group": "아쉬웠던 점", "section": "차량 내부 청결 상태는 어땠나요?", "label": "담배 냄새", "text": "담배 냄새가 났어요",
 *         "edited": false, "tags": ["담배", "차 내부 · 기타"] } ]
 *
 * ■ 아쉬웠던 점 태그 → 서버 태그(tags) — 정본은 화면 HTML(ds-site/data/prototype-screens.json 의 9000000000027) 각 태그 버튼의
 *   data-proto-tags. 이 표는 2026-12-04 그 값을 옮긴 것이다(화면 값이 바뀌면 이 표도 고친다). 별 4~5 펼침 안 태그도 같은 값이다.
 *   (따옴표 하나가 서버 태그 하나다 — '차 내부 · 기타'처럼 이름 안에 가운뎃점이 든 태그가 있다)
 *   차량 내부 상태
 *     흙∙먼지            → ['먼지·흙·모래', '차 내부 · 기타']
 *     담배 냄새          → ['담배', '차 내부 · 기타']
 *     쓰레기             → ['쓰레기', '차 내부 · 기타']
 *     불쾌한 냄새        → ['악취', '구토·악취·동물 털', '차 내부 · 기타']
 *     방향제∙음식 냄새   → ['냄새', '차 내부 · 기타']
 *     얼룩∙오염          → ['오염', '차 내부 · 기타']
 *     구토 흔적          → ['구토', '구토·악취·동물 털', '차 내부 · 기타']
 *     동물 털            → ['동물털', '구토·악취·동물 털', '차 내부 · 기타']
 *   차량 정비 상태
 *     정비 필요          → ['차량 정비 필요', '차 외부 · 기타']
 *     파손∙찌그러짐      → ['파손', '흠집·파손', '차 외부 · 기타']
 *     긁힌 자국          → ['흠집', '흠집·파손', '차 외부 · 기타']
 *     주행 중 소음∙떨림  → ['소음·떨림', '차 외부 · 기타']
 *     계기판 경고등      → ['경고등 점등', '차 외부 · 기타']
 *     타이어∙휠          → ['타이어·휠', '차 외부 · 기타']
 *     에어컨∙히터        → ['에어컨·히터', '차 외부 · 기타']
 *     와이퍼             → ['와이퍼', '차 외부 · 기타']
 *   주차장 상태
 *     쏘카존 찾기        → ['쏘카존을 찾기 어려움', '쏘카존(주차장) · 기타']
 *     입∙출차            → ['입출차가 어려움', '쏘카존(주차장) · 기타']
 *   좋았던 점 태그 7개(실내 청결 · 쾌적함 · 외관 청결 · 차 관리 · 연료(충전) · 핸들∙브레이크 조작 · 에어컨∙히터) → [] (서버 태그 없음)
 *
 * ════════════════════════════════════════════════════════════════════════════════════════════
 * 아래는 화면 쪽 구현 메모(프론트엔드)
 * ════════════════════════════════════════════════════════════════════════════════════════════
 *
 * 프로토타입 '보내기'(2026-11-24 사용자 지시 — 반납 피드백 큰 버튼 '의견 보내기'를 누르면 그 화면에서 선택된 항목·입력된 글이 서버로
 * 올라가야 한다. 아직 서버가 없어 보낼 준비만 한다). 시안에는 스크립트를 넣을 수 없어 동작은 여기, 무엇을 모을지는 시안이 정한다:
 *   button[data-proto-submit="양식 이름"]   누르면(꺼져 있으면 아무것도 안 한다) 지금 보이는 내용을 모아 보낸다. 같은 클릭의 다른 동작
 *                                          (팝업 등)은 그대로 — 그래서 처리했다고 알리지 않는다(false)
 *     data-proto-submit-url="주소"          (선택) 보낼 곳. 없으면 아래 SUBMIT_URLS(환경 변수). 둘 다 없으면 보내지 않고 콘솔에 남긴다
 *     data-proto-submit-fail="팝업 이름"    (선택) 보내기가 실패했을 때 띄울 팝업(2026-11-25 반납 피드백 '전송 실패 팝업', Figma 221:12093).
 *       ▶ 언제 뜨나(실제 앱 — 아래 send() 의 '실패 팝업' 주석 두 곳이 그 자리다):
 *         ① 연결 끊김 · 408 · 429 · 5xx 로 답해 1초 · 3초 뒤 두 번 더 보냈는데도(모두 세 번) 실패했을 때 — 마지막 실패 뒤에
 *         ② 그 밖의 4xx 로 답했을 때 — 다시 보내도 같은 답이라 첫 실패 바로 뒤에
 *         보낸 곳이 2xx 로 답하면 '잘 받았어요'(feedback-sent). 실패 팝업의 '다시 시도'는 같은 내용을 처음부터(①의 재시도 포함) 다시 보내고,
 *         '닫기'는 팝업만 닫는다 — 고른 항목·적은 글은 화면에 그대로 남는다(팝업 문구 '남긴 내용은 그대로 있으니 다시 시도해주세요.')
 *       ▶ 프로토타입에서는 띄우지 않는다(2026-11-25 사용자 결정) — '의견 보내기'는 보낸 결과와 상관없이 '잘 받았어요'만 띄운다. 실패 팝업은
 *         흐름 띠 상태 보기 '2-7 전송 실패 팝업'에서 직접 골라 본다 — 그때 이 버튼을 연 것으로 삼고, 팝업의 '다시 시도'(data-proto-again)가
 *         이 버튼을 다시 누른다(lib/prototype-views.ts · lib/prototype-popup.ts)
 *   [data-proto-submit-group="이름"]        모을 묶음(예: '아쉬웠던 점' · '좋았던 점'). 안쪽 묶음이 이긴다(좋았던 점 목록 안 '아쉬운 점 펼침' =
 *                                          아쉬웠던 점). 숨은 묶음(hidden 조상)은 모으지 않는다 — 별 수에 따라 보이는 목록만
 *     [data-proto-edit-open][data-selected] 선택된 항목(lib/prototype-edit-select.ts) — 구역 이름은 항목 목록 바로 앞 제목(청결 상태 · 정비 상태)
 *       data-proto-tags="태그|태그"         그 항목의 서버 태그('|' 로 나눈다, 2026-11-24 사용자 지시 — 반납 피드백 아쉬웠던 점: 항목 태그 + 청결 상태는
 *                                          '차 내부 · 기타' · 정비 상태는 '차 외부 · 기타' · 주차장 상태는 '쏘카존(주차장) · 기타' — 서버 태그 목록의
 *                                          이름 그대로). 없으면 빈 목록
 *     textarea[data-proto-counted]          '기타' 글 — 비어 있으면 뺀다. 지금 보이는 목록의 칸만(2026-11-24 사용자 지시 — 보내는 것은 그 화면 상태의
 *                                          목록에서 선택되었거나 새로 입력된 값뿐이다. 별 2개일 때 아쉬웠던 점 '기타'에 쓴 글은 별 4개 이상에서 보내면 안 된다)
 * 보낼 곳이 실패로 답하면(연결 끊김 · 408 · 429 · 5xx) 1초 · 3초 뒤 두 번 더 보낸다(같은 날 사용자 지시). 그 밖의 4xx 는 다시 보내도 같아 멈춘다.
 *   [data-proto-rating]                     별 수
 *   [data-proto-photos]                     사진 첨부 칸(lib/prototype-photo.ts, 2026-11-25 반납 피드백 사진 첨부 예시안) — 화면에 이 칸이 있을 때만
 *                                          photos 를 싣는다(없는 화면의 보내는 형식은 그대로). 숨은 칸의 사진은 빼고, 선택이 풀린 항목의 사진은 이미 지워져 있다
 * 보낸 뒤(또는 보내지 않은 뒤) 버튼에서 'proto-submit' 이벤트(detail = { form, payload, url })가 올라간다 — 나중에 화면에 결과를 붙일 자리.
 *
 * 보내는 형식(JSON, POST) — 필드 · 예시 · 서버 태그 대응은 맨 위 '백엔드 개발자용' 절이 정본이다(지금 화면 276:22388 에서 모은 값).
 *   화면 쪽 구현에서 알아 둘 것: label = 항목의 처음 문구(라벨형 목록은 태그 이름 = data-inspect) · text = 지금 문구 · edited = 둘이 다르면 true.
 *   태그를 입력필드 줄로 옮긴 화면(라벨형 목록, lib/prototype-fill.ts)은 text = 그 줄의 지금 글 · edited = 처음 문장(data-proto-fill-text)과 다르면 true.
 *   사진 첨부 칸이 있는 화면은 submittedAt 앞에 photos 가 붙는다(lib/prototype-photo.ts photoEntries).
 */

import { defaultTextOf } from './prototype-edit-select';
import { fillTextOf } from './prototype-fill';
import { photoEntries } from './prototype-photo';

/** 양식별 보낼 곳 — 서버가 준비되면 환경 변수만 채운다(빌드 때 들어간다). 비어 있으면 보내지 않는다.
 *  백엔드: 반납 피드백 받는 주소를 NEXT_PUBLIC_RETURN_FEEDBACK_URL 로 알려 주면 된다 — 지금은 어디에도 설정돼 있지 않다(공유 사이트 포함). */
const SUBMIT_URLS: Record<string, string | undefined> = {
  'return-feedback': process.env.NEXT_PUBLIC_RETURN_FEEDBACK_URL,
};

export const SUBMIT_EVENT = 'proto-submit';

/** 고른 태그 하나 — 필드 설명 · 예시는 맨 위 '백엔드 개발자용' 절. */
export interface SubmitItem {
  /** '아쉬웠던 점' | '좋았던 점' (별 4~5 의 '아쉬운 점' 펼침 안 태그는 '아쉬웠던 점'). */
  group: string;
  /** 화면 구역 제목 그대로 — 목록마다 문구가 달라 분류 키로 쓰지 않는다(분류는 tags). */
  section: string;
  /** 태그 이름(예: '흙∙먼지') — 항목의 고정 값. group 과 함께 보면 하나로 정해진다. */
  label: string;
  /** 입력필드에 들어간 그 태그의 문장 — 사용자가 고쳐 쓸 수 있다. */
  text: string;
  /** text 가 처음 문장과 다르면 true. */
  edited: boolean;
  /** 서버 태그(`data-proto-tags`) — 없으면 빈 목록(좋았던 점 태그는 지금 모두 빈 목록). */
  tags: string[];
}

/** 첨부한 사진 한 장(lib/prototype-photo.ts) — label 은 항목의 처음 문구, 그 밖의 사진이면 ''. */
export interface SubmitPhoto {
  /** 사진 첨부 칸이 든 목록 — 지금 화면은 '아쉬웠던 점'. */
  group: string;
  /** 사진을 붙인 태그의 구역 제목, 그 밖의 사진이면 ''. */
  section: string;
  /** 사진을 붙인 태그 이름(SubmitItem.label 과 같은 값), 그 밖의 사진이면 ''. */
  label: string;
  /** 파일 이름 — 프로토타입은 파일 자체를 싣지 않는다(올리는 방식은 서버를 만들 때 정한다). */
  file: string;
  /** 바이트 수 — 흐름 띠 상태 보기에 미리 넣은 예시 사진은 0. */
  size: number;
}

/** '의견 보내기' 요청 본문(POST · JSON) — 서버가 받을 모양. 맨 위 '백엔드 개발자용' 절 참고. */
export interface SubmitPayload {
  /** 양식 이름 — 반납 피드백은 'return-feedback'. */
  form: string;
  /** 보낸 프로토타입 화면 이름 — 시안 구분용, 서버 로직에 쓰지 않는다. */
  screen: string;
  /** 별 수 1~5. */
  rating: number;
  /** 고른 태그 — 화면 순서대로, 지금 보이는 목록의 것만. */
  items: SubmitItem[];
  /** 직접 입력 칸에 쓴 글 — 빈 칸은 빠진다. */
  etc: { group: string; text: string }[];
  /** 사진 첨부 칸이 있는 화면만(칸이 있으면 사진이 없어도 []). 최대 8장. */
  photos?: SubmitPhoto[];
  /** 보낸 시각(ISO 8601 · UTC) — 다시 보낼 때도 같은 값. */
  submittedAt: string;
}

const visible = (el: Element) => !el.closest('[hidden]');
const groupOf = (el: Element) => el.closest<HTMLElement>('[data-proto-submit-group]')?.dataset.protoSubmitGroup ?? '';
/** 항목의 구역 이름 — 항목 목록 바로 앞 제목(청결 상태 · 정비 상태). */
const sectionOf = (row: HTMLElement) => row.parentElement?.previousElementSibling?.textContent?.trim() ?? '';

/** `root` 화면에서 지금 보이는 선택 · 글을 모은다. */
export function collectSubmit(root: HTMLElement, form: string): SubmitPayload {
  const items = [...root.querySelectorAll<HTMLElement>('[data-proto-submit-group] [data-proto-edit-open][data-selected]')]
    .filter(visible)
    .map((row) => {
      const label = defaultTextOf(row);
      // 태그를 '기타' 칸 줄로 옮겼으면(lib/prototype-fill.ts — 라벨형 목록 시안) 그 줄의 지금 글이 사용자가 쓴 글이다
      const filled = fillTextOf(row);
      const text = filled ?? row.querySelector('[data-proto-edit-text]')?.textContent?.trim() ?? '';
      const section = sectionOf(row);
      const tags = (row.dataset.protoTags ?? '').split('|').map((t) => t.trim()).filter(Boolean);
      return { group: groupOf(row), section, label, text, edited: filled !== null ? filled !== row.dataset.protoFillText : text !== label, tags };
    });
  const etc = [...root.querySelectorAll<HTMLTextAreaElement>('[data-proto-submit-group] textarea[data-proto-counted]')]
    .filter((t) => visible(t) && t.value.trim())
    .map((t) => ({ group: groupOf(t), text: t.value.trim() }));
  const rating = root.querySelector('[data-proto-rating]')?.querySelectorAll(':scope > [data-on]').length ?? 0;
  // 화면 이름 — 화면 맨 바깥 이름표(마운트 루트에 없으면 처음 나오는 이름표)
  const named = root.matches('[data-inspect]') ? root : root.querySelector('[data-inspect]');
  const screen = named?.getAttribute('data-inspect') ?? '';
  const photos = photoEntries(root)?.map(({ group, row, photo }) => ({
    group,
    section: row ? sectionOf(row) : '',
    label: photo.key,
    file: photo.name,
    size: photo.size,
  }));
  return { form, screen, rating, items, etc, ...(photos ? { photos } : {}), submittedAt: new Date().toISOString() };
}

/** 실패했을 때 다시 보내기까지 기다리는 시간 — 처음 한 번 + 이만큼 더(2026-11-24 사용자 지시). */
const RETRY_DELAYS_MS = [1000, 3000];
/** 다시 보내면 나아질 수 있는 답 — 그 밖의 4xx 는 같은 내용이면 또 거절된다.
 *  백엔드: 다시 보내는 본문은 처음과 글자까지 같다(submittedAt 포함) — 저장하고도 5xx 로 답하면 같은 피드백이 두 번 이상 온다. */
const retryable = (status: number) => status === 408 || status === 429 || status >= 500;

function send(url: string, form: string, payload: SubmitPayload, attempt = 0) {
  const again = (why: string) => {
    if (attempt < RETRY_DELAYS_MS.length) {
      console.warn(`[프로토타입 보내기] ${form} — ${why}, ${RETRY_DELAYS_MS[attempt] / 1000}초 뒤 다시 보냅니다(${attempt + 2}번째)`);
      setTimeout(() => send(url, form, payload, attempt + 1), RETRY_DELAYS_MS[attempt]);
    } else {
      // 실패 팝업 ① — 실제 앱은 여기서 전송 실패 팝업(data-proto-submit-fail)을 띄운다. 프로토타입은 띄우지 않는다(머리 주석)
      console.warn(`[프로토타입 보내기] ${form} — ${why}, ${attempt + 1}번 보냈지만 실패했습니다`, payload);
    }
  };
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true })
    .then((res) => {
      if (res.ok) return;
      if (retryable(res.status)) again(`${url} 가 ${res.status} 로 답했습니다`);
      // 실패 팝업 ② — 실제 앱은 여기서도 전송 실패 팝업을 띄운다(그 밖의 4xx). 프로토타입은 띄우지 않는다(머리 주석)
      else console.warn(`[프로토타입 보내기] ${form} — ${url} 가 ${res.status} 로 답했습니다(다시 보내지 않습니다)`, payload);
    })
    .catch((e) => again(`${url} 에 보내지 못했습니다(${e instanceof Error ? e.message : String(e)})`));
}

/**
 * 화면 클릭 — 연결이 없는 클릭일 때 부른다(PrototypeWorkspace, 팝업보다 먼저). 보내기 버튼이면 모아서 보내고(주소가 없으면 콘솔에만) **false** —
 * 같은 클릭으로 팝업(의견 접수 '잘 받았어요')도 떠야 한다. 보낸 결과를 기다리지 않는다 — 프로토타입은 늘 '잘 받았어요'(머리 주석 data-proto-submit-fail).
 */
export function handleSubmit(root: HTMLElement, target: HTMLElement): false {
  const btn = target.closest<HTMLElement>('[data-proto-submit]');
  if (!btn || !root.contains(btn) || btn.matches(':disabled')) return false;
  const form = btn.dataset.protoSubmit ?? '';
  const payload = collectSubmit(root, form);
  const url = btn.dataset.protoSubmitUrl || SUBMIT_URLS[form] || '';
  if (url) {
    send(url, form, payload);
  } else {
    console.info(`[프로토타입 보내기] ${form} — 보낼 서버가 아직 없어 보내지 않았습니다(보낼 내용):`, payload);
  }
  btn.dispatchEvent(new CustomEvent(SUBMIT_EVENT, { bubbles: true, detail: { form, payload, url } }));
  return false;
}
