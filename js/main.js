/**
 * main.js — 진입점
 * defer 스크립트는 HTML 순서대로 실행되므로, 이 파일이 실행될 때는
 * 다른 파일의 함수들이 모두 준비되어 있고 DOM 파싱도 끝난 상태다.
 */

const initFooterYear = () => {
  $(".footer__year").textContent = new Date().getFullYear();
};

const init = () => {
  initTheme();
  initNav();
  initTyping();
  initForm();
  initProjects();
  initFooterYear();
  observeReveals();
};

init();
