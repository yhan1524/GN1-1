/**
 * projects.js — GitHub API 연동 + 언어 필터
 *
 * [상태 → 렌더링 흐름 ②]
 *   페이지 로드 / 재시도 click → fetch 시작
 *     → status: 'loading'  → 스피너 표시
 *     → status: 'success'  → 카드 리스트 렌더링
 *     → status: 'empty'    → "표시할 프로젝트가 없습니다"
 *     → status: 'error'    → "프로젝트를 불러올 수 없습니다" + 재시도 버튼
 *
 * [상태 → 렌더링 흐름 ④ (보너스)]
 *   필터 버튼 click → activeFilter 변경 → filter()로 걸러서 카드 목록 다시 렌더링
 */

const ALL = "All";

const projectState = {
  status: "idle", // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  repos: [],
  activeFilter: ALL,
  errorMessage: "",
};

// 상태를 바꾸는 유일한 함수: 바꾸고 → 바로 렌더
const setProjectState = (patch) => {
  Object.assign(projectState, patch);
  renderProjects();
};

/* ---------------- 데이터 가져오기 ---------------- */

// GitHub 응답 객체에서 필요한 값만 구조분해 할당으로 꺼내 가벼운 객체로 만든다
const toProject = ({
  id,
  name,
  description,
  html_url: url,
  homepage,
  language,
  stargazers_count: stars,
  forks_count: forks,
  updated_at: updatedAt,
  topics = [],
}) => ({ id, name, description, url, homepage, language, stars, forks, updatedAt, topics });

// HTTP 상태 코드별로 사용자에게 보여줄 설명
const getErrorDetail = (response) => {
  const { status, headers } = response;

  if (status === 403 || status === 429) {
    const reset = headers.get("x-ratelimit-reset");
    const resetTime = reset
      ? new Date(Number(reset) * 1000).toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : null;
    return resetTime
      ? `GitHub API 요청 한도(시간당 60회)를 초과했습니다. ${resetTime} 이후 다시 시도해주세요.`
      : "GitHub API 요청 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해주세요.";
  }
  if (status === 404) {
    return `GitHub 사용자 "${CONFIG.githubUsername}"을(를) 찾을 수 없습니다. js/config.js의 아이디를 확인해주세요.`;
  }
  return `서버 응답 오류 (HTTP ${status})`;
};

const fetchRepos = async () => {
  setProjectState({ status: "loading", errorMessage: "" });

  const { githubUsername, reposPerPage, hideForks } = CONFIG;
  const endpoint = `https://api.github.com/users/${encodeURIComponent(
    githubUsername
  )}/repos?sort=updated&per_page=${reposPerPage}`;

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/vnd.github+json" },
    });

    // fetch는 4xx/5xx에서도 reject하지 않으므로 직접 확인해서 throw
    if (!response.ok) throw new Error(getErrorDetail(response));

    const data = await response.json();

    const repos = data
      .filter((repo) => !(hideForks && repo.fork)) // 포크 제외
      .map(toProject);

    setProjectState({
      status: repos.length > 0 ? "success" : "empty",
      repos,
      activeFilter: ALL,
    });
  } catch (error) {
    // 네트워크 끊김(TypeError)도 여기로 들어온다
    const message =
      error instanceof TypeError
        ? "네트워크 연결을 확인해주세요."
        : error.message;
    console.error("[Projects]", error);
    setProjectState({ status: "error", errorMessage: message });
  }
};

/* ---------------- 렌더링 ---------------- */

// 현재 필터 상태에 맞는 프로젝트만 반환 (array.filter)
const getVisibleRepos = () => {
  const { repos, activeFilter } = projectState;
  return activeFilter === ALL
    ? repos
    : repos.filter(({ language }) => language === activeFilter);
};

// 저장소 데이터에 존재하는 언어 목록 (중복 제거)
const getLanguages = () => {
  const languages = projectState.repos
    .map(({ language }) => language)
    .filter(Boolean);
  return [ALL, ...new Set(languages)];
};

// 상태 박스 템플릿
const statusTemplates = {
  loading: () => `
    <div class="status-box">
      <div class="spinner" aria-hidden="true"></div>
      <p class="status-box__title">로딩 중...</p>
    </div>`,

  error: (message) => `
    <div class="status-box status-box--error" role="alert">
      <i class="fa-solid fa-triangle-exclamation status-box__icon" aria-hidden="true"></i>
      <p class="status-box__title">프로젝트를 불러올 수 없습니다</p>
      <p class="status-box__detail">${escapeHTML(message)}</p>
      <button class="btn btn--primary" type="button" data-action="retry">
        <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> 다시 시도
      </button>
    </div>`,

  empty: () => `
    <div class="status-box">
      <i class="fa-regular fa-folder-open status-box__icon" aria-hidden="true"></i>
      <p class="status-box__title">표시할 프로젝트가 없습니다</p>
    </div>`,
};

// 프로젝트 1개 → 카드 HTML (템플릿 리터럴)
const projectCardTemplate = ({
  name,
  description,
  url,
  homepage,
  language,
  stars,
  forks,
  updatedAt,
  topics,
}) => `
  <article class="project-card reveal">
    <h3 class="project-card__title">
      <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
    </h3>
    <p class="project-card__desc">${escapeHTML(description || "설명이 없는 저장소입니다.")}</p>
    ${
      topics.length > 0
        ? `<ul class="project-card__topics">
            ${topics.slice(0, 4).map((topic) => `<li class="topic">#${escapeHTML(topic)}</li>`).join("")}
          </ul>`
        : ""
    }
    <div class="project-card__meta">
      ${
        language
          ? `<span><span class="lang-dot" data-lang="${escapeHTML(language)}"></span>${escapeHTML(language)}</span>`
          : ""
      }
      <span><i class="fa-regular fa-star" aria-hidden="true"></i> ${stars}<span class="sr-only"> stars</span></span>
      <span><i class="fa-solid fa-code-fork" aria-hidden="true"></i> ${forks}</span>
      <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${formatDate(updatedAt)}</span>
    </div>
    <div class="project-card__links">
      <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
        <i class="fa-brands fa-github" aria-hidden="true"></i> Code
      </a>
      ${
        homepage
          ? `<a href="${escapeHTML(homepage)}" target="_blank" rel="noopener noreferrer">
              <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Demo
            </a>`
          : ""
      }
    </div>
  </article>`;

const renderFilters = () => {
  const container = $(".filters");
  const { status, activeFilter } = projectState;

  // 성공 상태에서 언어가 2개 이상일 때만 필터를 보여준다
  const languages = getLanguages();
  if (status !== "success" || languages.length <= 2) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = languages
    .map(
      (lang) => `
        <button
          class="filter-btn ${lang === activeFilter ? "is-active" : ""}"
          type="button"
          data-filter="${escapeHTML(lang)}"
          aria-pressed="${lang === activeFilter}"
        >${escapeHTML(lang)}</button>`
    )
    .join("");
};

const renderProjects = () => {
  const { status, errorMessage } = projectState;
  const statusBox = $(".projects__status");
  const grid = $(".projects__grid");

  renderFilters();

  if (status === "loading") {
    statusBox.innerHTML = statusTemplates.loading();
    grid.innerHTML = "";
    return;
  }

  if (status === "error") {
    statusBox.innerHTML = statusTemplates.error(errorMessage);
    grid.innerHTML = "";
    return;
  }

  const visibleRepos = getVisibleRepos();

  if (status === "empty" || visibleRepos.length === 0) {
    statusBox.innerHTML = statusTemplates.empty();
    grid.innerHTML = "";
    return;
  }

  // success: 배열 → map → HTML 문자열 → 한 번에 삽입
  statusBox.innerHTML = "";
  grid.innerHTML = visibleRepos.map(projectCardTemplate).join("");
  observeReveals(grid); // 새로 생긴 카드에 스크롤 애니메이션 연결
};

/* ---------------- 초기화 ---------------- */
const initProjects = () => {
  // 이벤트 위임: 나중에 생기는 버튼도 부모 하나에서 처리
  $(".projects__status").addEventListener("click", (event) => {
    if (event.target.closest('[data-action="retry"]')) fetchRepos();
  });

  $(".filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    setProjectState({ activeFilter: button.dataset.filter });
  });

  fetchRepos();
};
