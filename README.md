# Dev Toolbox

Dev Toolbox는 43개 개발 도구를 여러 탭에서 사용하는 브라우저 워크벤치다. 텍스트·코드·날짜·파일·이미지 처리는 브라우저 안에서 실행된다. 정적 파일을 배포하면 사용할 수 있다.

## 시작하기

### 브라우저에서 열거나 앱으로 설치

[Dev Toolbox 열기](https://cafealpa.github.io/dev-toolbox/). 처음에는 인터넷에 연결한 상태로 열어 앱과 43개 도구를 브라우저에 저장한다. Chrome·Edge에서는 주소창이나 브라우저 메뉴의 앱 설치 기능을 사용한다. 하단에 **Offline ready**가 표시되면 인터넷을 끊고 설치한 앱 아이콘으로 다시 열 수 있다.

### ZIP을 내려받아 오프라인에서 실행

[최신 릴리스](https://github.com/cafealpa/dev-toolbox/releases/latest)에서 실행용 ZIP을 내려받아 압축을 풀고 **DevToolbox.html**을 브라우저로 연다. 앱, 도구, 글꼴이 HTML에 포함되어 있어서 처음부터 오프라인으로 사용할 수 있다. 로컬 파일의 작업 저장 방식은 브라우저에 따라 다르다. 중요한 결과는 복사하거나 파일로 내려받는다.

### 소스로 개발 서버 실행

Node.js 24와 npm 11을 권장한다. 패키지의 Node.js 지원 범위는 22.12 이상인 22.x 또는 24 이상이다. macOS, Windows, Linux의 터미널에서 `package.json`이 있는 `dev-toolbox` 디렉터리로 이동해 실행한다.

```sh
npm install
npm run dev
```

터미널에 표시된 개발 서버 주소를 연다. 처음에는 **Case Converter** 탭이 열리며, 편집기 위에서 출력 형식을 선택할 수 있다. 동일한 의존성으로 다시 설치할 때는 잠금 파일을 사용하는 `npm ci`를 실행한다.

실제 워크벤치 화면을 두 테마로 확인할 수 있다. [밝은 테마](docs/screenshots/workbench-light.png) · [어두운 테마](docs/screenshots/workbench-dark.png)

## 도구 사용법

| 도구 | 사용법 |
| --- | --- |
| Case Converter | `getUserProfileData`를 입력하고 상단에서 `snake_case`를 선택하면 오른쪽 결과 편집기에 `get_user_profile_data`가 표시된다. 각 줄은 독립적으로 변환되고 빈 줄도 유지된다. Copy result로 전체 결과를 복사한다. |
| URL Encoder / Decoder | URL 전체를 다룰 때는 URI 모드, 단일 쿼리 값처럼 구분자까지 변환하려면 Component 모드를 선택한다. Swap은 결과를 입력으로 옮기고 작업 방향을 바꾼다. 주소를 입력해도 해당 사이트에 접속하지 않는다. |
| Base64 Encoder / Decoder | 한글·이모지를 포함한 텍스트를 UTF-8로 처리한다. URL에 넣을 값은 Base64URL을 선택한다. 디코딩 시 알파벳·패딩·UTF-8을 검사하고 잘못된 입력은 편집기 옆에 표시한다. |

- 처음 열면 왼쪽 탐색 패널에 카테고리 목록이 보인다. 카테고리를 펼치고 도구를 누르면 새 탭이 열리며, 이미 열린 도구는 기존 탭으로 이동한다. 패널 너비와 직접 접은 상태는 다음 방문에도 유지된다. 좁은 화면에서는 도구 선택 후 패널이 닫힌다. 별표로 즐겨찾기를 관리하고 Activity Bar에서 즐겨찾기와 최근 사용 목록을 연다.
- macOS는 `⌘K`, Windows·Linux는 `Ctrl+K`로 명령 팔레트를 연다. 이름, 설명, 카테고리, 키워드로 검색한 다음 `↑`·`↓`와 `Enter`로 선택한다. `Escape`로 닫는다.
- Settings에서 System, Light, Dark 테마를 선택한다. 초기값인 System에서는 운영체제의 색상 설정 변경도 반영된다.
- Case Converter는 두 편집기의 높이를 하단 경계에서 함께 조절할 수 있다. 좁은 화면에서는 형식을 드롭다운에서 선택하고 결과를 입력 아래에서 확인한다.
- Case Converter는 약어와 단어 경계, 숫자를 구분한다. 예를 들어 `HTTPServer2`의 snake_case는 `http_server_2`다. lowercase와 UPPERCASE는 원래 공백과 구분자를 보존한다.

## 7장 확장 도구 40개

상단의 **Search tools** 또는 `⌘K` / `Ctrl+K`에서 이름이나 키워드를 검색한다. 왼쪽 **All tools**를 열면 카테고리별로 찾아볼 수 있다. 입력 및 옵션을 채우고 실행 버튼을 누르면 결과를 복사하거나 파일로 내려받을 수 있다.

| 분류 | 추가된 도구 |
| --- | --- |
| Text · 5개 | 줄 단위 텍스트 비교, 캡처 그룹과 위치를 보여주는 정규식 테스터, 줄 정렬, 중복 줄 제거, 문자열 통계 |
| Encoding · 4개 | HTML 엔티티, Unicode 코드 포인트·UTF-16 이스케이프, UTF-8 HEX, 문자열 Escape / Unescape |
| Data · 6개 | JSON 포매터·압축·검증, XML 포매터, YAML ↔ JSON, CSV ↔ JSON |
| Development · 5개 | SQL 포매터, Cron 표현식의 다음 실행 시각, JSON → Java DTO, JSON → TypeScript 인터페이스, JSON → PostgreSQL INSERT |
| Security · 4개 | SHA 해시, HMAC, JWT 헤더·페이로드 디코딩, 암구문 기반 AES-256-GCM 암복호화 |
| Generator · 4개 | UUID v4, ULID, 비밀번호, 사용자 지정 문자 집합 기반 랜덤 문자열 |
| Date & Time · 3개 | Unix 초·밀리초 ↔ ISO 시각, 달력 날짜 덧셈·뺄셈·차이, IANA 시간대 변환 |
| Number / Color · 2개 | 2~36진 정수 변환, 알파 채널을 포함한 HEX / RGB / HSL 변환 |
| File & Image · 7개 | 파일 체크섬, 바이트 단위 파일 비교, 이미지 리사이즈·압축·포맷 변환, EXIF 조회, QR PNG 생성 |

- 보안 도구, 비밀번호 생성기, 파일·이미지 및 QR 도구는 메모리 전용이다. 선택한 파일과 생성한 결과를 새로고침 후에도 보관하려면 결과를 직접 복사하거나 내려받는다. JWT 디코더는 토큰을 열어 보는 용도이며 서명 검증은 수행하지 않는다.
- 파일 비교는 1 MiB 단위로 읽어 첫 차이의 바이트 위치를 표시한다. 체크섬은 Web Crypto로 계산하므로 파일 전체를 담을 브라우저 메모리가 필요하다. 이미지 변환 출력은 PNG·JPEG·WebP 정지 이미지이며 JPEG의 투명 영역은 흰색으로 처리한다.
- 암호화는 매번 새 salt와 IV를 생성한다. 복호화에는 동일한 암구문과 전체 `DT1` 암호문이 필요하다. 정규식 매칭은 전용 Worker에서 실행하고 제한 시간을 넘기면 종료한다.
- 날짜 계산은 달력 날짜를 기준으로 한다. 시간대 변환은 서머타임 전환으로 중복되거나 건너뛴 현지 시각에 대해 오류·이른 시각·늦은 시각 중 하나를 선택할 수 있다.

## 빌드와 테스트

```sh
npm run check
npm run test
npm run build
npm run preview
```

`check`는 strict TypeScript와 Svelte 진단을 실행한다. Vitest는 문자열 변환의 정상·오류·유니코드·왕복 사례와 저장소 회귀를 검사한다. `build`는 설치형 PWA를 `dist/`에 생성한다. `preview`로 로컬에서 설치와 오프라인 동작을 점검할 수 있다.

다운로드용 파일은 `npm run build:portable`로 빌드한다. 생성된 `dist-portable/DevToolbox.html`을 브라우저에서 직접 연다. ZIP을 만들 때는 Windows PowerShell에서 `.\scripts\release\package.ps1 -OutputZip ..\dev-toolbox-0.1.1.zip`을 실행한다.

```sh
npx playwright install chromium
npm run test:e2e
```

Playwright는 프로덕션 빌드 후 `127.0.0.1:4317`에 테스트 전용 미리보기 서버를 연다. 이미 설치한 Chromium 계열 브라우저를 지정하려면 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`에 실행 파일 경로를 설정한다. 테스트에는 가상의 문자열만 사용한다.

## 프로젝트 구조

```text
src/
  app/                 워크벤치 레이아웃과 탐색
  registry/            도구 자동 등록과 검색
  tools/<tool-id>/     메타데이터, UI, 순수 변환 함수, 단위 테스트
  shared/
    components/        공통 도구 UI와 shadcn-svelte 기반 컴포넌트
    editors/           CodeMirror 6 래퍼
    storage/           LocalStorage와 IndexedDB 접근
    types.ts           ToolMeta, ToolProps, ToolData 계약
  stores/              작업 탭, 테마, 저장 상태를 관리하는 Svelte 5 Runes
  themes/              워크벤치 스타일과 테마 토큰
tests/                 Playwright E2E 및 네트워크 검증
vite.config.ts         번들, CSP와 배포용 헤더 생성, Vitest 설정
```

Svelte 5와 TypeScript 기반의 모듈형 SPA이며 Vite로 빌드한다. 스타일은 Tailwind CSS와 테마 변수로 관리하고 아이콘은 Lucide를 사용한다. 편집기는 CodeMirror 6, 코드 글꼴은 로컬 번들에 포함한 JetBrains Mono를 사용한다.

버튼은 shadcn-svelte의 소스 포함 방식을 따라 `src/shared/components/ui/button`에서 관리한다. 워크벤치 토큰으로 버튼을 꾸미고, 검색 및 설정 대화상자는 Bits UI의 초점 관리와 키보드 처리 기능을 사용한다. 의존성 버전은 `package.json`과 `package-lock.json`에 고정했다. [shadcn-svelte Vite 설정](https://shadcn-svelte.com/docs/installation/vite) · [Button 구성 방식](https://shadcn-svelte.com/docs/components/button)

## 새 유틸리티 추가

문자열 입력·옵션·실행·복사 형태의 도구는 `src/shared/utility.ts`의 `defineUtility`를 사용한다. `fields`에 옵션과 기본값을 정의하고 `run: () => import('./logic').then(m => m.run)`으로 실행 함수를 연결한다. JSON·XML·YAML·SQL·Java·TypeScript는 `sourceLanguage`와 `resultLanguage`로 편집기의 구문 강조를 선택할 수 있다. 파일 입력과 다운로드에는 `src/shared/media/MediaWorkspace.svelte`를 사용한다.

1. `src/tools/<tool-id>/`를 만들고 `logic.ts`에 순수 TypeScript 변환 함수를 작성한다. `logic.test.ts`에 빈 입력, 오류, 유니코드와 경계 사례를 담는다.
2. `Tool.svelte`에서 `ToolProps`를 받는다. `data.input`과 `data.options`로 결과를 계산하고 편집할 때 `onchange({ input, options })`로 새 상태를 전달한다. 저장, 알림, 편집기, 버튼은 공통 경로를 재사용한다.
3. `meta.ts`에서 `ToolMeta`를 만족하는 객체를 기본 내보내기한다. 고유한 `id`, 표시용 `name`, `category`, `description`, Lucide `icon`, `keywords`, 숫자 `order`, `persistence`, 매번 새 초기값을 반환하는 `initial`과 `load: () => import('./Tool.svelte')`를 정의한다.
4. Registry는 `import.meta.glob`으로 메타데이터를 발견한다. 등록된 카테고리만 탐색에 표시되고, 도구를 열 때 해당 UI를 불러온다. 검색, 탭 복원, 즐겨찾기 동작을 확인하고 기존 테스트를 실행한다.

## 저장 및 초기화

| 위치 | 내용 |
| --- | --- |
| LocalStorage | 열린 탭과 활성 탭, 즐겨찾기, 최근 사용 기록, 테마, 탐색 너비와 접힘, 도구별 자동 저장 설정 |
| IndexedDB | 도구 ID별 마지막 입력과 옵션. 출력은 입력에서 다시 계산한다. |

자동 저장은 기본으로 켜져 있다. 마지막 편집에서 300ms가 지나면 저장하며 상태 표시줄에서 진행·완료·용량 부족 등을 확인할 수 있다. `Saved locally`가 표시된 뒤에는 탭을 닫아도 저장한 입력이 유지된다. 브라우저를 강제 종료하면 진행 중인 마지막 쓰기가 유실될 수 있다. 같은 브라우저 프로필과 같은 출처(프로토콜·호스트·포트)에서 다시 열면 복원된다.

설정에서 도구의 자동 저장을 끄면 그 도구의 저장된 초안을 지우고 현재 입력을 메모리에 유지한다. 도구 초기화는 해당 작업을 예제·기본 옵션으로 되돌린다. 전체 초기화는 이 앱의 작업 데이터와 설정을 지운다. 시크릿 모드 종료, 사이트 데이터 삭제, 브라우저 저장소 정리 시에도 데이터가 사라질 수 있다. 브라우저 저장소에는 앱 수준의 암호화가 적용되지 않으므로 비밀키 같은 민감한 도구를 추가한다면 `persistence: 'memory'`를 사용한다.

## 정적 배포와 보안 정책

1. `npm run build` 후 `dist/`의 내용을 정적 호스팅 디렉터리에 배포한다. Vite의 상대 경로 설정으로 하위 경로에서도 리소스를 불러온다.
   공개 PWA는 GitHub Pages의 `gh-pages` 브랜치에서 제공한다. 서비스 워커는 설치할 때 이 빌드의 HTML, 도구 번들, Worker, 글꼴과 아이콘을 캐시한다. 업데이트는 이전 버전의 앱 창과 탭을 모두 닫고 다시 열면 적용된다.
2. 빌드 시 HTML의 CSP 메타 태그와 `dist/_headers`가 생성된다. `_headers` 규칙을 지원하는 호스팅에서는 해당 파일도 함께 배포한다. Nginx·Apache 등에서는 파일에 생성된 값을 실제 HTTP 응답 헤더로 설정한다. `frame-ancestors`는 HTTP 헤더에 적용해야 한다.
3. 배포 후 HTML 응답의 `Content-Security-Policy`, `Referrer-Policy`, `X-Content-Type-Options`를 확인한다. 로컬 미리보기는 HTML 메타 정책을 사용하며 호스팅 서비스가 제공할 헤더는 배포 환경에서 확인한다.

프로덕션에서는 동일 출처의 스크립트·폰트를 사용하고 `connect-src 'none'`으로 fetch와 WebSocket 등의 연결을 제한한다. 편집기와 동적 레이아웃에 필요한 인라인 스타일은 허용한다. 개발 모드에는 Vite 모듈 갱신용 연결과 개발 스크립트가 허용된다. 이후 API나 CDN을 추가하면 필요한 지시문에 신뢰할 출처만 허용하고 버전 고정·SRI 적용 가능성을 검토한다. 사용자 입력이나 변환 결과를 전송하거나 로그에 기록하는 기능, 원격 분석과 오류 수집은 금지한다.

네트워크 E2E는 도구 번들을 미리 연 뒤 입력·변환·복사·자동 저장 도중 발생한 요청과 WebSocket을 검사한다. 클립보드 결과, IndexedDB 초안과 새로고침 후 결과를 함께 확인하고 요청 URL·헤더·본문을 가상 입력 및 출력과 대조한다. 이 검증은 테스트한 브라우저와 작업 흐름에 적용된다. CSP 허용 스크립트의 동작, 브라우저 확장과 운영체제의 클립보드 접근까지 통제하지는 못한다.

## 향후 확장

JSON·파일·이미지처럼 연산량이 큰 도구에는 측정 결과에 따라 Web Worker를 도입할 수 있다. 독립된 변환 함수는 향후 Utility Pipeline에서 재사용할 수 있다.
