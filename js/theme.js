/**
 * theme.js — 다크 모드
 *
 * [상태 → 렌더링 흐름 ①]
 *   토글 버튼 click        →  themeState.theme 변경  →  renderTheme()로 <html data-theme> 갱신
 *   시스템 다크 모드 change →  themeState.theme 변경  →  renderTheme()
 *                                                  →  로컬스토리지에 저장 (새로고침 후 유지)
 *
 * 규칙: "가장 마지막에 일어난 변경"이 이긴다.
 *   - 버튼으로 고르면 → 그 값 유지
 *   - 그 뒤 시스템 설정이 바뀌면 → 시스템 설정을 따름 (사이트를 닫아둔 사이에 바뀐 경우도 포함)
 */

const SYSTEM_THEME_KEY = `${CONFIG.themeStorageKey}-system`; // 저장 당시의 시스템 테마
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const themeState = {
  theme: "light", // 'light' | 'dark'
};

const getSystemTheme = () => (darkQuery.matches ? "dark" : "light");

// 초기 테마 결정
//  ① 저장된 값이 있고, 저장할 때의 시스템 테마가 지금과 같다 → 저장된 값
//  ② 저장된 값이 없거나, 그 사이 시스템 테마가 바뀌었다     → 시스템 테마
const getInitialTheme = () => {
  const saved = storage.get(CONFIG.themeStorageKey);
  const savedSystem = storage.get(SYSTEM_THEME_KEY);
  const currentSystem = getSystemTheme();

  const isValid = saved === "light" || saved === "dark";
  const systemUnchanged = savedSystem === currentSystem;

  return isValid && systemUnchanged ? saved : currentSystem;
};

// 상태를 화면에 반영하는 함수 (상태만 보고 DOM을 그린다)
const renderTheme = () => {
  const { theme } = themeState;
  const isDark = theme === "dark";
  const toggleBtn = $(".theme-toggle");
  const icon = $(".theme-toggle i");

  document.documentElement.setAttribute("data-theme", theme);

  icon.classList.toggle("fa-moon", !isDark);
  icon.classList.toggle("fa-sun", isDark);
  toggleBtn.setAttribute(
    "aria-label",
    isDark ? "라이트 모드로 전환" : "다크 모드로 전환"
  );
};

// 상태를 바꾸는 유일한 통로: 변경 → 저장 → 렌더
// 테마와 함께 "그때의 시스템 테마"도 저장해 두어, 다음 방문 때 시스템이 바뀌었는지 비교한다
const setTheme = (nextTheme) => {
  themeState.theme = nextTheme;
  storage.set(CONFIG.themeStorageKey, nextTheme);
  storage.set(SYSTEM_THEME_KEY, getSystemTheme());
  renderTheme();
};

const initTheme = () => {
  // 1) 초기 상태 반영
  setTheme(getInitialTheme());

  // 2) 사용자 이벤트: 버튼 클릭
  $(".theme-toggle").addEventListener("click", () => {
    const next = themeState.theme === "dark" ? "light" : "dark";
    setTheme(next);
  });

  // 3) 시스템 이벤트: OS 다크 모드가 바뀌면 사용자 선택과 상관없이 시스템을 따름
  darkQuery.addEventListener("change", () => {
    setTheme(getSystemTheme());
  });
};