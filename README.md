# 🧑‍💻 yhan1524 포트폴리오

https://yhan1524.github.io/GN1-1/

---

## 📸 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| :---: | :---: | :---: |
| ![데스크톱 화면](images/screenshots/desktop.png) | ![모바일 화면](images/screenshots/mobile.png) | ![다크 모드 화면](images/screenshots/dark.png) |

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

모든 기능은 같은 패턴을 따릅니다. **상태는 객체 하나에 모으고, 상태를 바꾸는 함수가 곧바로 render 함수를 호출합니다.**
render 함수는 현재 상태만 보고 화면을 그립니다. React의 `setState → 리렌더링`과 같은 구조입니다.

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

## 📚 학습 정리 (과제 목표)

### 1. 시맨틱 태그를 사용한 이유와 구조 설계 기준
- 시맨틱 태그: HTML 요소가 담고 있는 콘텐츠의 의미과 역할을 명확히 드러내는 태그
- `<dev>`나 `<span>`처럼 이름만으론 기능을 알 수 없는 태그 대신 구조와 목적을 바로 파악할 수 있어요

![HTML 구조설명](images/screenshots/tlaosxlr.png)

| 태그명 | 목적 |
| --- | --- |
| `<nav>` | 주요 내비게이션 메뉴나 링크 묶음 |
| `<main>` | 문서의 핵심 콘텐츠 |
| `<article>` | 독립적으로 배포하거나 재사용할 수 있는 콘텐츠 |
| `<section>` | 주제별로 내용을 묶는 논리적 구획 |
| `<aside>` | 본문과 간접적으로 관련된 사이드바나 부가 정보 |
| `<footer>` | 페이지 하단 바닥글 |

- 설계 기준
  - 모든 페이지에 반복되는 상단·하단은 `header` / `footer`
  - 주요 메뉴는 `nav`, 페이지 고유 내용은 `main` 하나로 감쌈
  - 제목(`h2`)을 가진 주제 단위는 `section` (각 섹션에 `aria-labelledby`로 제목 연결)
  - 그 자체로 독립적인 콘텐츠(프로젝트 카드, 자기소개 본문)는 `article`
  - 제목은 `h1`(이름) → `h2`(섹션) → `h3`(카드) 순서를 지킴

스크린리더는 nav, section 같은 landmark를 목록으로 보여주고 그 사이를 이동할 수 있게 해 주는데, aria-label이나 aria-labelledby로 이름을 붙여 두면 같은 종류의 영역이 여러 개여도 "주요 메뉴", "Projects"처럼 구분되어 원하는 곳으로 바로 이동할 수 있습니다.

---

### 2. Flexbox vs Grid

![비교설명](images/screenshots/fbg.png)

|       | **Flexbox** | **Grid** |
| --- | --- | --- |
| 차원도 | 1차원 | 2차원 |
| 방식 |가로 또는 세로 한 축 | 행과 열 |
| 강점 | 자동 크기 조정, 간격 분배 | 명시적 배치, 정확한 위치 지정 |
| 선택 | 한방향 레이아웃 구성<br> 정렬 및 간격분배가 균등해야할 때<br> 콘텐츠에 따라 크기가 자연스럽게 조정 | 복잡한 레이아웃 구성시<br> 전체 페이지 레이아웃 직관성<br> 요소의 정확한 위치지정 |
| 사용 | 내비게이션바, 버튼그룹, 카드 내부요소 정렬 | 페이지 전체 틀, 대시보드, 갤러리 |

---

### 3. querySelector → addEventListener 흐름

#### 3-1. 기본 흐름

```js
// ① 요소 선택
const button = document.querySelector(".theme-toggle");

// ② 이벤트 등록: "이 요소에 click이 일어나면 이 함수를 실행해"
button.addEventListener("click", (event) => {
  // ③ 클릭할 때마다 브라우저가 이 함수를 호출하고, event 객체를 넘겨줌
  console.log(event.target);
});
```

| 단계 | 코드 | 역할 |
|---|---|---|
| ① 선택 | `querySelector(".선택자")` | CSS 선택자로 조건에 맞는 **첫 번째** 요소를 찾음 (없으면 `null`) |
| ② 등록 | `addEventListener("이벤트", 함수)` | 이벤트 종류와 실행할 함수를 연결 (이 시점에는 실행되지 않음) |
| ③ 실행 | 사용자 행동 → 브라우저가 함수 호출 | `event` 객체에 어떤 요소에서 무슨 일이 있었는지가 담김 |

함수를 **지금 실행하는 것이 아니라 나중에 실행되도록 맡겨 두는 것**이 핵심입니다. 그래서 `setTheme()`처럼 괄호를 붙여 넘기지 않고, 함수 자체를 넘깁니다.



#### 3-2. 프로젝트에서 쓴 방식

##### ① 요소 하나: 다크 모드 버튼 (`theme.js`)

```js
$(".theme-toggle").addEventListener("click", () => {
  setTheme(themeState.theme === "dark" ? "light" : "dark");
});
```

`$`는 `utils.js`에 만든 `document.querySelector`의 줄임 함수입니다.

##### ② 요소 여러 개: 메뉴 링크 전체 (`nav.js`)

```js
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();                       // 기본 동작(순간 이동) 막기
    scrollToSection(link.getAttribute("href"));   // 부드러운 스크롤
  });
});
```

`querySelectorAll`은 조건에 맞는 요소를 모두 찾아 목록(NodeList)으로 돌려줍니다. 목록 자체에는 이벤트를 걸 수 없어서 `forEach`로 하나씩 등록합니다.

##### ③ 이벤트 위임: 나중에 생기는 버튼 (`projects.js`)

```js
$(".filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");  // 실제 클릭된 버튼 찾기
  if (!button) return;                                   // 버튼 바깥 클릭은 무시
  setProjectState({ activeFilter: button.dataset.filter });
});
```

필터 버튼은 API 응답 뒤에 JS가 만들기 때문에 페이지가 처음 열릴 때는 없습니다. 그래서 항상 있는 부모(`.filters`)에 한 번만 등록하고, 이벤트가 부모까지 올라오는 성질(버블링)을 이용한다. 재시도 버튼도 같은 방식입니다.

##### ④ 폼: submit과 input (`form.js`)

```js
const form = $(".contact-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();          // 페이지 새로고침 막기
  // 검증 → 전송
});

form.addEventListener("input", (event) => {
  const { name, value } = event.target;   // 어느 입력칸인지, 무엇을 입력했는지
  formState.values[name] = value;
});
```

##### ⑤ 문서와 창 전체: scroll, keydown

```js
window.addEventListener("scroll", updateScrollState, { passive: true });

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});
```

세 번째 인자로 옵션을 줄 수 있습니다. `passive: true`는 이 핸들러가 스크롤을 막지 않는다고 브라우저에 알려서 스크롤 성능을 높입니다



#### 3-3. 프로젝트에서 다룬 이벤트

| 이벤트 | 대상 | 용도 |
|---|---|---|
| `click` | 버튼, 링크 | 테마 전환, 메뉴 열기, 필터, 재시도, 맨 위로 |
| `submit` | form | 폼 검증과 전송 |
| `input` | form | 입력할 때마다 검증 |
| `focusout` | form | 입력칸을 벗어나면 에러 표시 시작 |
| `scroll` | window | 헤더 배경, 맨 위로 버튼 |
| `keydown` | document | Esc로 메뉴 닫기 |
| `change` | `matchMedia` | 시스템 다크 모드 변경 감지 |



#### 3-4. 왜 HTML의 onclick 대신 addEventListener인가

```html
<!-- ❌ 과제에서 금지 -->
<button onclick="toggleTheme()">🌙</button>
```

- **역할 분리:** HTML은 구조만 담당하고, 동작은 JS 파일에 모입니다.
- **여러 개 등록:** 한 요소에 여러 함수를 걸 수 있습니다. `onclick`은 하나만 걸리고 새로 넣으면 덮어씁니다.
- **옵션 사용:** `passive`, `once` 같은 옵션을 줄 수 있습니다.
- **전역 함수가 필요 없음:** `onclick`은 함수가 전역에 있어야 찾을 수 있습니다.



#### 3-5. defer와의 관계

```html
<script src="js/main.js" defer></script>
```

`querySelector`는 이미 화면에 만들어진 요소만 찾을 수 있습니다. 스크립트가 HTML보다 먼저 실행되면 `null`이 나와서 `addEventListener`에서 에러가 납니다. `defer`를 붙이면 HTML을 다 읽은 뒤에 실행되므로 요소를 항상 찾을 수 있습니다.

---

### 4. js 화살표 함수, 구조분해 할당, 배열 메서드
- **화살표 함수**: 짧은 콜백을 간결하게 씁니다.
```js
// 일반 함수
function add(a, b) {
  return a + b;
}

// 화살표 함수
const add = (a, b) => {
  return a + b;
};

// 한 줄이면 {}와 return 생략 가능
const add = (a, b) => a + b;
```
- **구조분해 할당**: 필요한 값만 꺼내 이름을 붙입니다. GitHub 응답의 `stargazers_count`를 `stars`로 바꿔 받는 등 데이터 형태를 정리할 때 유용합니다.
  ```js
  const toProject = ({ name, html_url: url, stargazers_count: stars }) => ({ name, url, stars });
  ```
- **map**: 데이터 배열 → HTML 문자열 배열 (`repos.map(projectCardTemplate).join('')`)
```js
const nums = [1, 2, 3];
const doubled = nums.map((n) => n * 2);   // [2, 4, 6]
```
- **filter**: 조건에 맞는 것만 남김 (포크 제외, 언어 필터)
```js
const nums = [1, 2, 3, 4];
const evens = nums.filter((n) => n % 2 === 0);   // [2, 4]
```
- **forEach**: 결과가 필요 없는 반복 작업 (관찰 대상 등록, 메뉴 링크 순회)

|	  | 결과 길이 |	콜백이 돌려주는 값 | 용도 |
| --- | --- | --- | --- |
| map |	원본과 같음 |	바뀐 값	| 변환 |
| filter |	같거나 짧음 |	true / false	| 선택 |
| forEach |	결과 없음 |	없음 |	반복 작업만 |
- 반복문 대신 이 메서드를 쓰면 “무엇을 하려는지”가 코드에 드러나고, 원본 배열을 바꾸지 않습니다.

---

### 5. fetch + async/await와 상태 UI
- 전체흐름
```bash
페이지 로드 / 재시도 클릭
        ↓
status: 'loading'  → 스피너 + "로딩 중..."
        ↓  await fetch(...)
   ┌────┴────────────┐
 응답 성공          응답 실패 / 네트워크 오류
   ↓                  ↓
데이터 있음? ─ 없음 → status: 'empty'  → "표시할 프로젝트가 없습니다"
   ↓ 있음             status: 'error'  → "프로젝트를 불러올 수 없습니다" + 재시도 버튼
status: 'success' → 카드 목록
```
#### 5-1. 상태정의

```js
const projectState = {
  status: "idle",   // 'loading' | 'success' | 'empty' | 'error'
  repos: [],
  activeFilter: "All",
  errorMessage: "",
};

// 상태를 바꾸면 곧바로 화면을 다시 그림
const setProjectState = (patch) => {
  Object.assign(projectState, patch);
  renderProjects();
};
```

#### 5-2. fetch + async/await로 데이터 가져오기
```js
const fetchRepos = async () => {
  setProjectState({ status: "loading" });              // ① 로딩 시작

  try {
    const response = await fetch(endpoint);           // ② 응답이 올 때까지 기다림

    if (!response.ok) throw new Error(getErrorDetail(response)); // ③ 4xx/5xx는 직접 에러 처리

    const data = await response.json();               // ④ JSON 변환도 비동기
    const repos = data.filter((r) => !r.fork).map(toProject);

    setProjectState({ status: repos.length ? "success" : "empty", repos }); // ⑤ 성공 / 빈 상태
  } catch (error) {
    setProjectState({ status: "error", errorMessage: error.message });    // ⑥ 실패
  }
};
```

#### 5-3. `fetch`는 404·403 응답이어도 실패(reject)하지 않기 때문에 `response.ok`를 직접 확인해야 합니다.
```js
const getErrorDetail = ({ status }) => {
  if (status === 403) return "GitHub API 요청 한도(시간당 60회)를 초과했습니다.";
  if (status === 404) return "GitHub 사용자를 찾을 수 없습니다.";
  return `서버 응답 오류 (HTTP ${status})`;
};
```
- fetch: 네트워크가 끊겼을 때만 에러로 받습니다.
- 403(레이트 리밋)일 때는 응답 헤더 `x-ratelimit-reset`을 읽어 언제 다시 시도할 수 있는지 안내합니다.
- 404 요청한 페이지를 찾지 못할 때 반환됩니다.

#### 5-4. 상태 → UI 렌더링
```js
const renderProjects = () => {
  const { status, errorMessage } = projectState;

  if (status === "loading") { statusBox.innerHTML = statusTemplates.loading(); grid.innerHTML = ""; return; }
  if (status === "error")   { statusBox.innerHTML = statusTemplates.error(errorMessage); grid.innerHTML = ""; return; }
  if (status === "empty")   { statusBox.innerHTML = statusTemplates.empty(); grid.innerHTML = ""; return; }

  statusBox.innerHTML = "";
  grid.innerHTML = getVisibleRepos().map(projectCardTemplate).join("");
};
```

#### 5-5. 재시도버튼
```js
$(".projects__status").addEventListener("click", (event) => {
  if (event.target.closest('[data-action="retry"]')) fetchRepos();
});
```
- 에러 화면의 버튼은 나중에 생기는 요소라서, 부모 요소에 이벤트를 한 번만 걸었습니다(이벤트 위임).
- 버튼을 누르면 fetchRepos()가 다시 실행되어 loading부터 흐름이 반복됩니다.

#### 5-6. 기타
- XSS 방지: 저장소 설명 같은 외부 데이터는 escapeHTML()로 특수문자를 바꾼 뒤 innerHTML에 넣습니다.
- 네트워크 오류 구분: catch에서 TypeError가 오면 "네트워크 연결을 확인해주세요"로 바꿔서 보여줍니다.
- 접근성: 상태 영역에 aria-live="polite"를 달아서 스크린리더가 로딩이나 에러 상태 변화를 읽어줍니다.

---

### 6. 이벤트 → 상태 변경 → DOM 업데이트

| 단계 | 	        하는 일          | 하지 않는 일 |
| --- | --- | --- |
| 이벤트 |	사용자 행동을 감지 (addEventListener)	| 화면을 직접 고치지 않음 |
| 상태 변경	| 무엇이 바뀌었는지 데이터로 기록	| DOM을 건드리지 않음 |
| DOM 업데이트 |	상태를 보고 화면을 그림 (render) |	상태를 바꾸지 않음 |

![흐름도](images/screenshots/gmfma.png)

```js
// ── 상태: 지금 테마는 무엇인가?
const themeState = { theme: "light" };   // 'light' | 'dark'

// ── DOM 업데이트: 상태를 보고 화면을 그림
const renderTheme = () => {
  const { theme } = themeState;
  const isDark = theme === "dark";

  document.documentElement.setAttribute("data-theme", theme); // <html data-theme="dark">
  $(".theme-toggle i").classList.toggle("fa-moon", !isDark);   // 아이콘 🌙 ↔ ☀️
  $(".theme-toggle i").classList.toggle("fa-sun", isDark);
  $(".theme-toggle").setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
};

// ── 상태 변경: 바꾸고 → 저장하고 → 렌더
const setTheme = (nextTheme) => {
  themeState.theme = nextTheme;                              // 상태 변경
  storage.set(CONFIG.themeStorageKey, nextTheme);            // 테마 저장
  storage.set(SYSTEM_THEME_KEY, getSystemTheme());           // 그때의 시스템 테마도 저장
  renderTheme();                                             // DOM 업데이트
};

// ── 이벤트: 상태 변경 함수만 호출
const initTheme = () => {
  setTheme(getInitialTheme());                              // 이벤트 ①: 페이지 로드

  $(".theme-toggle").addEventListener("click", () => {       // 이벤트 ②: 버튼 클릭
    setTheme(themeState.theme === "dark" ? "light" : "dark");
  });

  darkQuery.addEventListener("change", () => {               // 이벤트 ③: 시스템 변경
    setTheme(getSystemTheme());
  });
};

```

### React
```jsx
const [theme, setTheme] = useState(getInitialTheme);          // 상태 (페이지 로드)

useEffect(() => {                                             // 시스템 change 구독
  const onChange = () => setTheme(getSystemTheme());
  darkQuery.addEventListener("change", onChange);
  return () => darkQuery.removeEventListener("change", onChange);
}, []);

useEffect(() => {                                             // 상태 → DOM, 저장
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("portfolio-theme", theme);
  localStorage.setItem("portfolio-theme-system", getSystemTheme());
}, [theme]);

<button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />  // 버튼 click
```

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
   (저장소 이름을 `<아이디>.github.io`로 하면 `https://<아이디>.github.io/`가 됩니다)

### 주의
- 인증 없는 GitHub API는 **시간당 60회**로 제한됩니다. 짧은 시간에 새로고침을 반복하면 에러 화면이 나오며, 이는 의도된 처리입니다.
