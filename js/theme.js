/**
 * theme.js — 다크 모드
 *
 * [상태 → 렌더링 흐름 ①]
 *   토글 버튼 click  →  themeState.theme 변경  →  renderTheme()로 <html data-theme> 갱신
 *                                              →  로컬스토리지에 저장 (새로고침 후 유지)
 */

const themeState = {
  theme: "light", // 'light' | 'dark'
};

// 초기 테마 결정: ① 저장된 값 → ② 시스템 설정(prefers-color-scheme) → ③ light
const getInitialTheme = () => {
  const saved = storage.get(CONFIG.themeStorageKey);
  if (saved === "light" || saved === "dark") return saved;

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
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
const setTheme = (nextTheme, { save = true } = {}) => {
  themeState.theme = nextTheme;
  if (save) storage.set(CONFIG.themeStorageKey, nextTheme);
  renderTheme();
};

const initTheme = () => {
  // 1) 초기 상태 반영 (저장은 하지 않음: 사용자가 직접 고른 값만 저장)
  setTheme(getInitialTheme(), { save: false });

  // 2) 사용자 이벤트 연결
  $(".theme-toggle").addEventListener("click", () => {
    const next = themeState.theme === "dark" ? "light" : "dark";
    setTheme(next);
  });

  // 3) (보너스) 사용자가 직접 고른 적이 없다면 시스템 설정 변경을 따라감
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (event) => {
      const hasUserChoice = storage.get(CONFIG.themeStorageKey) !== null;
      if (!hasUserChoice) setTheme(event.matches ? "dark" : "light", { save: false });
    });
};
