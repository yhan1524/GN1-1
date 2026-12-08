/**
 * effects.js — 스크롤 애니메이션(Intersection Observer)과 타이핑 효과
 */

/* ---------------- 스크롤 애니메이션 ---------------- */

// 한 번 만든 observer를 재사용 (프로젝트 카드처럼 나중에 생기는 요소도 관찰하기 위해)
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add("is-visible");
      observer.unobserve(target); // 한 번 나타나면 관찰 종료
    });
  },
  { threshold: CONFIG.revealThreshold }
);

// scope 안의 .reveal 요소 중 아직 보이지 않은 것만 관찰 시작
const observeReveals = (scope = document) => {
  $$(".reveal:not(.is-visible)", scope).forEach((el) => revealObserver.observe(el));
};

/* ---------------- 타이핑 효과 (보너스) ---------------- */
const initTyping = () => {
  const target = $(".typing-text");
  const phrases = CONFIG.typingPhrases;
  if (!target || phrases.length === 0) return;

  // 움직임 최소화 설정이면 첫 문구만 바로 보여준다
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    target.textContent = phrases[0];
    return;
  }

  const typingState = { phraseIndex: 0, charIndex: 0, isDeleting: false };

  const tick = () => {
    const { phraseIndex, charIndex, isDeleting } = typingState;
    const phrase = phrases[phraseIndex];

    // 상태 → 화면
    target.textContent = phrase.slice(0, charIndex);

    // 다음 상태 계산
    let delay = isDeleting ? 50 : 110;

    if (!isDeleting && charIndex === phrase.length) {
      typingState.isDeleting = true;
      delay = 1600; // 다 쓴 뒤 잠시 멈춤
    } else if (isDeleting && charIndex === 0) {
      typingState.isDeleting = false;
      typingState.phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    } else {
      typingState.charIndex += isDeleting ? -1 : 1;
    }

    setTimeout(tick, delay);
  };

  tick();
};
