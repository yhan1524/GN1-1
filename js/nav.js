/**
 * nav.js — 햄버거 메뉴, 부드러운 스크롤, 스크롤 기반 UI
 *
 * [상태 → 렌더링 흐름]
 *   햄버거 click → menuState.isOpen 변경 → renderMenu()로 .active 토글
 *   window scroll → scrollState 변경   → renderScrollUI()로 헤더 배경 / 맨 위로 버튼 갱신
 */

/* ---------------- 햄버거 메뉴 ---------------- */
const menuState = { isOpen: false };

const renderMenu = () => {
  const { isOpen } = menuState;
  const toggleBtn = $(".nav__toggle");

  // classList.toggle(이름, 강제값): 상태와 클래스를 항상 일치시킨다
  $(".nav__menu").classList.toggle("active", isOpen);
  toggleBtn.classList.toggle("active", isOpen);
  toggleBtn.setAttribute("aria-expanded", String(isOpen));
  toggleBtn.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

const setMenuOpen = (isOpen) => {
  menuState.isOpen = isOpen;
  renderMenu();
};

/* ---------------- 부드러운 스크롤 ---------------- */
const scrollToSection = (hash) => {
  const target = $(hash);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  history.pushState(null, "", hash); // 주소창 해시도 갱신
};

/* ---------------- 스크롤 기반 UI ---------------- */
const scrollState = {
  isScrolled: false, // 60px 이상 → 헤더 배경
  showScrollTop: false, // 300px 이상 → 맨 위로 버튼
};

const renderScrollUI = () => {
  const { isScrolled, showScrollTop } = scrollState;
  $(".site-header").classList.toggle("is-scrolled", isScrolled);
  $(".scroll-top").classList.toggle("is-visible", showScrollTop);
};

const updateScrollState = () => {
  const y = window.scrollY;
  const next = {
    isScrolled: y >= CONFIG.navScrollThreshold,
    showScrollTop: y >= CONFIG.scrollTopThreshold,
  };

  // 상태가 실제로 바뀐 경우에만 렌더 (불필요한 DOM 작업 줄이기)
  const changed = Object.keys(next).some((key) => next[key] !== scrollState[key]);
  if (!changed) return;

  Object.assign(scrollState, next);
  renderScrollUI();
};

/* ---------------- 현재 섹션 메뉴 강조 ---------------- */
const highlightCurrentSection = () => {
  const links = $$(".nav__link");
  const sections = $$("main section[id]");

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }) => {
          links.forEach((link) => {
            const isCurrent = link.getAttribute("href") === `#${target.id}`;
            link.classList.toggle("is-current", isCurrent);
          });
        });
    },
    { rootMargin: "-45% 0px -50% 0px" } // 화면 가운데 띠에 들어온 섹션을 "현재"로 본다
  );

  sections.forEach((section) => observer.observe(section));
};

/* ---------------- 초기화 ---------------- */
const initNav = () => {
  // 햄버거 버튼
  $(".nav__toggle").addEventListener("click", () => {
    setMenuOpen(!menuState.isOpen);
  });

  // 페이지 내부 앵커(#...) 클릭 → 기본 점프 막고 부드럽게 이동
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const hash = link.getAttribute("href");
      if (hash.length < 2) return;
      event.preventDefault();
      scrollToSection(hash);
      setMenuOpen(false); // 모바일 메뉴는 이동 후 닫기
    });
  });

  // 메뉴 바깥 클릭 / Esc 키로 닫기
  document.addEventListener("click", (event) => {
    if (menuState.isOpen && !event.target.closest(".nav")) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuState.isOpen) setMenuOpen(false);
  });

  // 태블릿 이상으로 화면이 커지면 모바일 메뉴 상태 초기화
  window.matchMedia("(min-width: 768px)").addEventListener("change", (event) => {
    if (event.matches) setMenuOpen(false);
  });

  // 스크롤 이벤트: requestAnimationFrame으로 프레임당 한 번만 처리
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        updateScrollState();
        ticking = false;
      });
    },
    { passive: true }
  );

  // 맨 위로 버튼
  $(".scroll-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  updateScrollState(); // 새로고침 시 이미 스크롤된 위치 반영
  highlightCurrentSection();
};
