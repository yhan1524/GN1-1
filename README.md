# 🧑‍💻 yhan1524 포트폴리오

https://yhan1524.github.io/GN1-1/

---
![동작영상](images/screenshots/webv.gif)
---

## 🛠 사용 기술

- **HTML5**: 시맨틱 마크업 (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`)
- **CSS3**: CSS 변수, Flexbox, Grid, 미디어 쿼리(모바일 퍼스트), transition / animation
- **JavaScript (ES6+)**: DOM API, 이벤트, `fetch` + `async/await`, Intersection Observer, localStorage
- **외부 리소스 (허용 범위)**: Google Fonts (Noto Sans KR, JetBrains Mono), Font Awesome 아이콘
- **API**: GitHub REST API `GET /users/{username}/repos`
- **배포**: GitHub Pages

---

## 📁 폴더 구조

```
GN1-1/
├── index.html          # 메인 페이지 (시맨틱 구조)
├── css/
│   └── style.css       # 전체 스타일 (변수 → 리셋 → 컴포넌트 → 미디어 쿼리)
├── js/                 # 모두 defer로 연결, 아래 순서대로 실행
│   ├── config.js       # 설정값 (GitHub 아이디, 스크롤 기준값 등)
│   ├── utils.js        # $, $$, escapeHTML, formatDate, storage
│   ├── theme.js        # 다크 모드
│   ├── nav.js          # 햄버거 메뉴, 부드러운 스크롤, 스크롤 UI
│   ├── effects.js      # 스크롤 애니메이션, 타이핑 효과
│   ├── projects.js     # GitHub API 연동 + 언어 필터
│   ├── form.js         # 폼 유효성 검사
│   └── main.js         # 진입점 (init 호출)
├── images/
│   ├── profile.svg     # 프로필 이미지
│   ├── favicon.svg
│   └── screenshots/    # README용 스크린샷
└── README.md
```

---

## ⚙️ 기준값

| 항목 | 값 | 설정 위치 |
| --- | --- | --- |
| 스크롤 탑 버튼 표시 | **300px** 이상 스크롤 | `CONFIG.scrollTopThreshold` |
| 네비게이션 배경 변경 | **60px** 이상 스크롤 | `CONFIG.navScrollThreshold` |
| 스크롤 애니메이션 임계값 | **0.2** (요소의 20%가 보일 때) | `CONFIG.revealThreshold` |
| 반응형 브레이크포인트 | 768px(태블릿), 1024px(데스크톱) | `css/style.css` |
| 폼 성공 메시지 표시 시간 | 5초 | `CONFIG.successMessageDuration` |

---

## ✨ 주요 기능

### 필수 기능
- **반응형 레이아웃**: 모바일 퍼스트, 768px / 1024px 브레이크포인트
- **햄버거 메뉴**: 모바일에서 `classList.toggle('active')`로 열고 닫음 (메뉴 바깥 클릭, Esc로도 닫힘)
- **부드러운 스크롤**: 앵커 클릭 시 `preventDefault()` 후 `scrollIntoView({ behavior: 'smooth' })`
- **스크롤 탑 버튼**: 300px 이상에서 표시, 클릭 시 맨 위로 이동
- **네비게이션 스타일 변경**: 60px 이상에서 헤더 배경과 그림자 적용
- **다크 모드**: 토글 시 `<html data-theme="dark">` 전환, localStorage에 저장
- **스크롤 애니메이션**: Intersection Observer(threshold 0.2)로 섹션이 나타날 때 fade-up
- **폼 유효성 검사**: 필수값, 이메일 형식, 메시지 최소 길이 검증, 입력 필드 바로 아래 에러 표시
- **GitHub API 연동**: 로딩 / 성공 / 에러(+재시도) / 빈 상태를 모두 UI로 표현, 403(레이트 리밋) 처리

### 보너스 기능
- **언어별 프로젝트 필터링**: `array.filter()` 사용
- **타이핑 효과**: Hero 섹션 문구가 한 글자씩 써지고 지워짐
- **시스템 다크 모드 감지**: 저장된 설정이 없으면 `prefers-color-scheme`를 따름
- 현재 보고 있는 섹션의 메뉴 강조, `prefers-reduced-motion` 대응

---

## 🔁 상태 → 렌더링 흐름

모든 기능은 같은 패턴을 따름  **상태는 객체 하나에 모으고, 상태를 바꾸는 함수가 곧바로 render 함수를 호출**
render 함수는 현재 상태만 보고 화면을 그린다 React의 `setState → 리렌더링`과 같은 구조

| # | 이벤트 | 상태 | 렌더링 |
| --- | --- | --- | --- |
| 1 | 다크 모드 버튼 `click` | `themeState.theme` | `renderTheme()`가 `data-theme`와 아이콘 변경 |
| 2 | 페이지 로드 / 재시도 `click` | `projectState.status` (`loading`→`success`/`empty`/`error`) | `renderProjects()`가 스피너·카드·메시지 전환 |
| 3 | 폼 `input` / `submit` | `formState.values`, `errors`, `touched` | `renderFormErrors()`가 에러 메시지 표시·숨김 |
| 4 | 필터 버튼 `click` | `projectState.activeFilter` | `renderProjects()`가 걸러진 카드만 표시 |
| 5 | 햄버거 `click` | `menuState.isOpen` | `renderMenu()`가 `.active` 토글 |
| 6 | `scroll` | `scrollState.isScrolled`, `showScrollTop` | `renderScrollUI()`가 헤더·버튼 클래스 변경 |

```js
// projects.js: 상태를 바꾸는 유일한 통로
const setProjectState = (patch) => {
  Object.assign(projectState, patch); // 1) 상태 변경
  renderProjects();                   // 2) 화면 업데이트
};
```

---

# 📚 학습 정리

이 포트폴리오를 만들며 익힌 내용을 과제 목표 순서대로 정리했다.

---

## 1. 시맨틱 태그를 사용한 이유와 구조 설계 기준

![태그 비교](images/screenshots/tlaosxlr.png)

### 왜 시맨틱 태그인가

`div`는 "상자"라는 뜻밖에 없지만, 시맨틱 태그는 그 영역이 **무슨 역할인지**를 알려준다.

- **접근성:** 스크린리더는 `header`, `nav`, `main`, `footer` 같은 랜드마크를 목록으로 보여주고, 사용자는 원하는 영역으로 바로 이동할 수 있다.
- **검색 엔진(SEO):** `main`, `article`, 제목 태그를 보고 페이지의 핵심 내용을 파악한다.
- **유지보수:** 코드를 읽는 사람이 클래스 이름을 보지 않아도 구조를 바로 이해한다.

### 전체 구조

```html
<body>
  <a class="skip-link" href="#main">본문으로 바로가기</a>

  <header>                                   <!-- 사이트 공통 상단 -->
    <nav aria-label="주요 메뉴">...</nav>    <!-- 섹션 이동 메뉴 -->
  </header>

  <main id="main">                           <!-- 이 페이지만의 핵심 내용 -->
    <section id="hero" aria-labelledby="hero-title">...</section>
    <section id="about" aria-labelledby="about-title">
      <figure><img alt="..."></figure>
      <article>...</article>                 <!-- 독립적인 자기소개 글 -->
    </section>
    <section id="skills">...</section>
    <section id="projects">
      <article class="project-card">...</article>  <!-- JS가 생성 -->
    </section>
    <section id="contact"><form>...</form></section>
  </main>

  <footer>...</footer>                       <!-- 저작권, 소셜 링크 -->
</body>
```

### 설계 기준

| 기준 | 적용 |
|---|---|
| 모든 페이지에 반복되는 영역 | `header`, `footer` |
| 사이트 안을 이동하는 링크 묶음 | `nav` (+ `aria-label="주요 메뉴"`) |
| 페이지 고유 내용 | `main` 하나로 감쌈 |
| 제목을 가진 주제 단위 | `section` (+ `aria-labelledby`로 제목 연결) |
| 따로 떼어내도 의미가 통하는 콘텐츠 | `article` (프로젝트 카드, 자기소개 본문) |
| 이미지와 그 설명 | `figure` |
| 제목 순서 | `h1`(이름) → `h2`(섹션) → `h3`(카드), 단계 건너뛰지 않기 |

### 접근성 보완

- 모든 이미지에 의미 있는 `alt`를 달았다. 아이콘처럼 장식용인 것은 `aria-hidden="true"`로 숨겼다.
- 폼의 `<label for="email">`과 `<input id="email">`을 짝지어, 라벨을 클릭하면 입력칸이 선택되고 스크린리더가 라벨을 읽게 했다.
- `nav`, `section`에 `aria-label` / `aria-labelledby`로 이름을 붙여, 같은 종류의 영역이 여러 개여도 스크린리더 사용자가 구분해서 이동할 수 있게 했다.

---

## 2. Flexbox와 Grid

![비교](images/screenshots/fbg.png)

### 차이

| | Flexbox | Grid |
|---|---|---|
| 방향 | **1차원** (가로 한 줄 또는 세로 한 줄) | **2차원** (행과 열 동시에) |
| 기준 | 내용물 크기에 맞춰 공간을 나눔 | 미리 정한 칸에 내용물을 배치 |
| 잘 맞는 곳 | 메뉴, 버튼 묶음, 카드 안쪽 정렬 | 카드 목록, 페이지 레이아웃 |

### Flexbox: 네비게이션 (로고 왼쪽, 메뉴 오른쪽)

```css
.nav {
  display: flex;
  align-items: center;             /* 세로 가운데 정렬 */
  justify-content: space-between;  /* 양 끝으로 벌리기 */
}
```

메뉴 항목 수가 바뀌어도 한 줄 안에서 알아서 간격이 맞춰진다. 버튼 묶음(`.hero__cta`), 카드 안의 세로 배치(`.project-card`)도 Flexbox로 했다.

### Grid: 프로젝트 카드 목록

```css
.projects__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}
```

- `minmax(280px, 1fr)`: 칸은 최소 280px, 남는 공간은 똑같이 나눠 가진다.
- `auto-fit`: 화면 너비에 들어가는 만큼 칸 수를 자동으로 정한다.
- 결과적으로 **미디어 쿼리 없이도** 모바일 1열 → 태블릿 2열 → 데스크톱 3열로 바뀐다.

Skills 목록과 About의 이미지/글 2열도 Grid로 했다.

### 선택 기준

- **한 방향으로 나열하고 정렬**하면 → Flexbox
- **행과 열을 맞춰 바둑판처럼 배치**하면 → Grid
- 둘은 함께 쓴다. 카드 **목록**은 Grid, 카드 **안쪽**은 Flexbox처럼 바깥 배치와 안쪽 정렬을 나눠 맡긴다.

---

## 3. querySelector → addEventListener 흐름

### 기본 흐름

```js
// ① 요소 선택
const button = document.querySelector(".theme-toggle");

// ② 이벤트 등록: "click이 일어나면 이 함수를 실행해"
button.addEventListener("click", (event) => {
  // ③ 클릭할 때마다 브라우저가 이 함수를 호출하고 event 객체를 넘겨줌
});
```

| 단계 | 역할 |
|---|---|
| ① `querySelector` | CSS 선택자로 첫 번째 요소를 찾는다 (없으면 `null`) |
| ② `addEventListener` | 이벤트 종류와 실행할 함수를 연결한다 (이 시점엔 실행 안 됨) |
| ③ 브라우저 호출 | 사용자가 행동하면 `event` 객체와 함께 함수를 실행한다 |

함수를 **지금 실행하는 게 아니라 나중에 실행되도록 맡겨 두는 것**이 핵심이다.

### 프로젝트에서 쓴 방식

```js
// 요소 하나
$(".theme-toggle").addEventListener("click", () => { ... });

// 요소 여러 개: querySelectorAll + forEach
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();              // 기본 동작(순간 이동) 막기
    scrollToSection(link.getAttribute("href"));
  });
});

// 이벤트 위임: 나중에 JS가 만드는 필터 버튼
$(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  setProjectState({ activeFilter: button.dataset.filter });
});
```

- `$`, `$$`는 `utils.js`에 만든 `querySelector`, `querySelectorAll`의 줄임 함수다.
- 필터 버튼과 재시도 버튼은 페이지가 처음 열릴 때 없으므로, 항상 있는 부모에 한 번만 등록하고 이벤트 버블링을 이용했다.

### 다룬 이벤트

`click`(버튼, 링크), `submit`/`input`/`focusout`(폼), `scroll`(창), `keydown`(Esc로 메뉴 닫기), `change`(시스템 다크 모드 변경)

### onclick 대신 addEventListener를 쓴 이유

- HTML은 구조, JS는 동작으로 역할이 나뉜다.
- 한 요소에 여러 함수를 등록할 수 있다 (`onclick`은 덮어씀).
- `{ passive: true }` 같은 옵션을 줄 수 있다.

`<script defer>`로 HTML을 다 읽은 뒤 실행되게 해서, `querySelector`가 요소를 못 찾는 일이 없게 했다.

---

## 4. 화살표 함수, 구조분해 할당, map / filter

### 화살표 함수

```js
function double(n) { return n * 2; }   // 일반 함수
const double = (n) => n * 2;            // 화살표 함수 (한 줄이면 return 생략)
const toObj = (name) => ({ name });     // 객체를 바로 돌려줄 땐 ()로 감싸기
```

- **왜:** 콜백(`addEventListener`, `map`, `filter`)을 짧고 읽기 쉽게 쓸 수 있다.
- **주의:** 자기만의 `this`가 없다. 그래서 이벤트 핸들러에서는 `this` 대신 `event.target`을 썼다.

### 구조분해 할당

객체나 배열에서 필요한 값만 꺼내 변수로 만든다.

```js
// 객체에서 꺼내기
const { theme } = themeState;                 // const theme = themeState.theme;
const { name, value } = event.target;         // 폼에서 어느 칸에 무엇을 입력했는지

// 꺼내면서 이름 바꾸기 + 함수 매개변수에서 바로 꺼내기
const toProject = ({ name, html_url: url, stargazers_count: stars }) => ({ name, url, stars });

// 기본값 주기
const { message = "" } = JSON.parse(text);
```

- **왜:** `repo.stargazers_count`처럼 길고 반복되는 접근을 줄이고, GitHub의 긴 속성 이름을 쓰기 편한 이름으로 바꿔 데이터 모양을 정리할 수 있다. React에서 `const [state, setState] = useState()`, `({ title }) => ...`처럼 늘 쓰는 문법이다.

### map: 변환 (같은 길이의 새 배열)

```js
// GitHub 응답 → 필요한 값만 가진 객체
const repos = data.map(toProject);

// 데이터 → HTML 카드 문자열 → 한 번에 삽입
grid.innerHTML = repos.map(projectCardTemplate).join("");
```

### filter: 선택 (조건이 true인 것만)

```js
data.filter((repo) => !repo.fork);                                    // 포크 제외
repos.filter(({ language }) => language === activeFilter);           // 언어 필터
repos.map(({ language }) => language).filter(Boolean);               // null 제거
```

### 왜 for문 대신 쓰나

- **의도가 드러난다:** `map`은 "바꾼다", `filter`는 "고른다".
- **원본을 바꾸지 않는다:** 항상 새 배열을 돌려준다. 그래서 필터를 `All`로 되돌리면 원래 목록으로 바로 돌아온다.
- **React와 같다:** React는 `{items.map((item) => <Card />)}`로 목록을 그린다.

| | 결과 | 용도 |
|---|---|---|
| `map` | 같은 길이의 새 배열 | 변환 |
| `filter` | 같거나 짧은 새 배열 | 선택 |
| `forEach` | 없음 | 반복 작업만 |

---

## 5. fetch + async/await와 로딩/성공/실패 UI

### 상태 정의

```js
const projectState = {
  status: "idle",    // 'loading' | 'success' | 'empty' | 'error'
  repos: [],
  activeFilter: "All",
  errorMessage: "",
};

const setProjectState = (patch) => {
  Object.assign(projectState, patch);   // 상태 변경
  renderProjects();                     // 화면 업데이트
};
```

### 데이터 가져오기

```js
const fetchRepos = async () => {
  setProjectState({ status: "loading" });                       // ① 스피너

  try {
    const response = await fetch(endpoint);                    // ② 응답 기다림
    if (!response.ok) throw new Error(await getErrorDetail(response)); // ③ 4xx/5xx 처리

    const data = await response.json();                        // ④ JSON 변환
    const repos = data.filter((r) => !r.fork).map(toProject);

    setProjectState({ status: repos.length ? "success" : "empty", repos }); // ⑤
  } catch (error) {
    setProjectState({ status: "error", errorMessage: error.message });     // ⑥
  }
};
```

- `async` 함수 안에서 `await`을 쓰면 비동기 코드를 위에서 아래로 읽히게 쓸 수 있다.
- `try/catch`로 어느 단계에서 실패하든 한 곳에서 에러 상태로 보낸다.
- **`fetch`는 404·403 응답에서도 실패하지 않는다.** 네트워크가 끊겼을 때만 에러를 던지므로 `response.ok`를 직접 확인했다.

### 오류 구분 (`getErrorDetail`)

1. **403 + `x-ratelimit-remaining: "0"`** → 시간당 60회 한도 초과. `x-ratelimit-reset`으로 다시 시도할 시각을 알려준다.
2. 그 외에는 **응답 본문의 `message`를 읽어** 판단한다.
3. **429, 또는 403 + `retry-after` / "rate limit" 문구** → 짧은 시간 요청이 몰린 2차 제한.
4. 나머지는 상태 코드별 안내(404 사용자 없음, 5xx 서버 문제 등) + GitHub 원문 메시지.

### 상태별 UI

| 상태 | 화면 |
|---|---|
| `loading` | 회전하는 스피너 + "로딩 중..." |
| `success` | 카드 목록 + 언어 필터 버튼 |
| `empty` | "표시할 프로젝트가 없습니다" |
| `error` | "프로젝트를 불러올 수 없습니다" + 이유 + **다시 시도** 버튼 |

- 재시도 버튼은 이벤트 위임으로 연결해서, 누르면 `fetchRepos()`가 `loading`부터 다시 시작한다.
- 외부 데이터는 `escapeHTML()`을 거쳐 `innerHTML`에 넣어 XSS를 막았다.
- 상태 영역에 `aria-live="polite"`를 달아 스크린리더가 상태 변화를 읽어준다.

---

## 6. 이벤트 → 상태 변경 → DOM 업데이트 (다크 모드 예시)

### 세 단계의 역할

| 단계 | 하는 일 | 하지 않는 일 |
|---|---|---|
| 이벤트 | 사용자·시스템의 변화를 감지 | 화면을 직접 고치지 않음 |
| 상태 변경 | 무엇이 바뀌었는지 데이터로 기록 | DOM을 건드리지 않음 |
| DOM 업데이트 | 상태를 보고 화면을 그림 | 상태를 바꾸지 않음 |

### 코드

```js
// 상태
const themeState = { theme: "light" };

// DOM 업데이트: 상태만 보고 화면을 그림
const renderTheme = () => {
  const isDark = themeState.theme === "dark";
  document.documentElement.setAttribute("data-theme", themeState.theme);
  $(".theme-toggle i").classList.toggle("fa-moon", !isDark);
  $(".theme-toggle i").classList.toggle("fa-sun", isDark);
};

// 상태 변경: 바꾸고 → 저장하고 → 렌더
const setTheme = (nextTheme) => {
  themeState.theme = nextTheme;
  storage.set("portfolio-theme", nextTheme);
  storage.set("portfolio-theme-system", getSystemTheme()); // 그때의 시스템 테마도 기록
  renderTheme();
};

// 이벤트 세 가지 → 모두 setTheme()으로
setTheme(getInitialTheme());                                    // ① 페이지 로드
$(".theme-toggle").addEventListener("click", () =>              // ② 버튼 클릭
  setTheme(themeState.theme === "dark" ? "light" : "dark"));
darkQuery.addEventListener("change", () =>                      // ③ 시스템 설정 변경
  setTheme(getSystemTheme()));
```

CSS는 `[data-theme="dark"]`에서 CSS 변수 값만 바꿔 두었기 때문에, JS가 속성 하나만 바꾸면 페이지 전체 색이 바뀐다.

### 버튼을 누르면

1. **이벤트:** 🌙 버튼 `click`
2. **상태 변경:** `setTheme("dark")` → `themeState.theme = "dark"`, localStorage 저장
3. **DOM 업데이트:** `renderTheme()` → `<html data-theme="dark">`, 아이콘 ☀️
4. CSS 변수가 바뀌어 전체 색 변경

### 규칙: 마지막 변경이 이긴다

- 버튼으로 고르면 그 값을 유지한다 (새로고침해도 유지).
- 그 뒤 OS 다크 모드가 바뀌면 시스템 설정을 따른다.
- 사이트를 닫아 둔 사이 바뀐 경우는, 로드할 때 "저장 당시 시스템 테마"와 "지금 시스템 테마"를 비교해서 알아낸다.

### 왜 이렇게 나눴나

이벤트에서 DOM을 직접 고치면, 화면을 바꾸는 코드가 클릭·새로고침·시스템 변경마다 흩어져서 하나를 빠뜨리면 화면이 어긋난다(예: 다크인데 🌙 아이콘). 상태를 바꾸는 통로(`setTheme`)와 화면을 그리는 곳(`renderTheme`)을 하나씩만 두면, 어떤 경로로 바뀌든 **화면은 항상 상태와 일치**한다.

같은 패턴을 햄버거 메뉴(`menuState` → `renderMenu`), 스크롤 UI, 프로젝트 목록, 언어 필터, 폼 검증에도 똑같이 적용했다.

### React와의 연결

| Vanilla JS (이 프로젝트) | React |
|---|---|
| `themeState.theme` | `const [theme, setTheme] = useState()` |
| `setTheme()` | `setTheme()` |
| `renderTheme()`를 직접 호출 | 상태가 바뀌면 React가 자동으로 다시 그림 |
| `classList.toggle`로 DOM 수정 | JSX로 "이 상태면 이렇게 보인다"고 선언 |

React의 `useState`는 이 프로젝트에서 손으로 만든 "상태 변경 → render 호출"을 자동으로 해주는 도구다.

![다크 모드 세 가지 이벤트 흐름](images/screenshots/gmfma.png)

---

## 🚀 실행 & 배포

### 로컬 실행
1. VS Code에서 폴더 열기
2. Live Server 확장 설치 → `index.html` 우클릭 → **Open with Live Server**

### 내 정보로 바꾸기
- `js/config.js`의 `githubUsername`을 본인 GitHub 아이디로 변경
- `index.html`의 이름, 자기소개, 소셜 링크, `images/profile.svg` 교체

### GitHub Pages 배포
1. GitHub에 새 저장소를 만들고 이 폴더를 push
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<아이디>/<저장소>.git
   git push -u origin main
   ```
2. 저장소 **Settings → Pages → Build and deployment**
3. Source: **Deploy from a branch**, Branch: **main / (root)** → Save
4. 1~2분 뒤 `https://<아이디>.github.io/<저장소>/`에서 확인

---

## 📸 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| :---: | :---: | :---: |
| ![데스크톱 화면](images/screenshots/desktop.png) | ![모바일 화면](images/screenshots/mobile.png) | ![다크 모드 화면](images/screenshots/dark.png) |

---
