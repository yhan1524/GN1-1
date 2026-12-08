/**
 * config.js — 사이트 전체 설정값
 * 기준값을 바꾸면 README의 "기준값" 표도 함께 수정하세요.
 */
const CONFIG = {

  githubUsername: "yhan1524",

  // GitHub API에서 가져올 저장소 수 (최대 100)
  reposPerPage: 100,

  // 포크한 저장소를 숨길지 여부
  hideForks: true,

  // 스크롤 기준값 (px)
  scrollTopThreshold: 300, // 이 값 이상 스크롤하면 "맨 위로" 버튼 표시
  navScrollThreshold: 60, // 이 값 이상 스크롤하면 네비게이션 배경 변경

  // Intersection Observer 임계값 (요소가 20% 보이면 애니메이션 시작)
  revealThreshold: 0.2,

  // 다크 모드 설정을 저장할 로컬스토리지 키
  themeStorageKey: "portfolio-theme",

  // Hero 타이핑 효과 문구
  typingPhrases: [
    "안녕하세요👋",
    "Hello!",
    "こんにちは !",
    "Bonjour"
  ],

  // 폼 성공 메시지 표시 시간 (ms)
  successMessageDuration: 5000,

  // 실제 이메일 보내기
  formspreeEndpoint: "https://formspree.io/f/xdezkljp",
};
