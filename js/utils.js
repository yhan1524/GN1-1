/**
 * utils.js — 여러 파일에서 공통으로 쓰는 작은 함수들
 */

// DOM 선택 단축 함수 (화살표 함수 + 기본 매개변수)
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => scope.querySelectorAll(selector);

/**
 * innerHTML에 외부 데이터(GitHub 설명 등)를 넣기 전에 특수문자를 이스케이프한다.
 * 저장소 설명에 <script> 같은 문자열이 있어도 HTML로 해석되지 않게 막는다 (XSS 방지).
 */
const escapeHTML = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// ISO 날짜 문자열 → "2026. 12. 8." 형식
const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

// 로컬스토리지는 사생활 보호 모드 등에서 에러가 날 수 있으므로 감싸서 사용
const storage = {
  get: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* 저장 실패는 무시 (기능은 계속 동작) */
    }
  },
};
