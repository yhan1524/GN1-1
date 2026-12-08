/**
 * form.js — Contact 폼 유효성 검사 + Formspree 전송
 *
 * [상태 → 렌더링 흐름 ③]
 *   input 이벤트  → formState.values / errors 변경 → renderFormErrors()로 에러 메시지 표시/숨김
 *   submit 이벤트 → preventDefault → 전체 검증
 *                 → submitStatus: 'sending' → 'success' | 'error' → renderSubmitStatus()
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MIN_LENGTH = 10;

const formState = {
  values: { name: "", email: "", message: "" },
  errors: { name: "", email: "", message: "" },
  touched: { name: false, email: false, message: false }, // 한 번이라도 건드린 필드만 에러 표시
  submitStatus: "idle", // 'idle' | 'sending' | 'success' | 'error'
  submitError: "",
};

// 필드별 검증 규칙: 값 → 에러 메시지("" 이면 통과)
const validators = {
  name: (value) => {
    if (!value.trim()) return "이름을 입력해주세요.";
    if (value.trim().length < 2) return "이름은 2자 이상 입력해주세요.";
    return "";
  },
  email: (value) => {
    if (!value.trim()) return "이메일을 입력해주세요.";
    if (!EMAIL_PATTERN.test(value.trim())) return "올바른 이메일 형식이 아닙니다. (예: you@example.com)";
    return "";
  },
  message: (value) => {
    if (!value.trim()) return "메시지를 입력해주세요.";
    if (value.trim().length < MESSAGE_MIN_LENGTH)
      return `메시지는 ${MESSAGE_MIN_LENGTH}자 이상 입력해주세요. (현재 ${value.trim().length}자)`;
    return "";
  },
};

const validateField = (field) => validators[field](formState.values[field]);

const validateAll = () => {
  Object.keys(validators).forEach((field) => {
    formState.errors[field] = validateField(field);
  });
  return Object.values(formState.errors).every((message) => message === "");
};

/* ---------------- 렌더링 ---------------- */
const renderFormErrors = () => {
  const { errors, touched, values } = formState;

  Object.keys(errors).forEach((field) => {
    const input = $(`#${field}`);
    const errorEl = $(`#${field}-error`);
    const showError = touched[field] && errors[field] !== "";
    const showValid = touched[field] && errors[field] === "" && values[field] !== "";

    errorEl.textContent = showError ? errors[field] : "";
    input.classList.toggle("is-invalid", showError);
    input.classList.toggle("is-valid", showValid);
    input.setAttribute("aria-invalid", String(showError));
  });
};

let successTimer = null;

const renderSubmitStatus = () => {
  const { submitStatus, submitError } = formState;
  const button = $(".form-submit");
  const isSending = submitStatus === "sending";

  // 전송 중: 버튼 비활성화 + 문구 변경 (중복 전송 방지)
  button.disabled = isSending;
  button.innerHTML = isSending
    ? '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> 전송 중...'
    : '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> 보내기';

  $(".form-success").hidden = submitStatus !== "success";

  const failEl = $(".form-fail");
  failEl.hidden = submitStatus !== "error";
  $(".form-fail__text").textContent = submitError;

  // 성공 메시지는 일정 시간 뒤 자동으로 숨김
  clearTimeout(successTimer);
  if (submitStatus === "success") {
    successTimer = setTimeout(() => setSubmitStatus("idle"), CONFIG.successMessageDuration);
  }
};

const setSubmitStatus = (submitStatus, submitError = "") => {
  formState.submitStatus = submitStatus;
  formState.submitError = submitError;
  renderSubmitStatus();
};

const resetFormState = () => {
  Object.keys(formState.values).forEach((field) => {
    formState.values[field] = "";
    formState.errors[field] = "";
    formState.touched[field] = false;
  });
};

/* ---------------- 전송 ---------------- */

// Formspree로 전송. 엔드포인트가 비어 있으면 전송 없이 성공 처리(데모 모드)
const sendMessage = async (values) => {
  const { formspreeEndpoint } = CONFIG;

  if (!formspreeEndpoint) {
    console.warn("[Contact] CONFIG.formspreeEndpoint가 비어 있어 실제 전송은 하지 않았습니다.", values);
    return;
  }

  const response = await fetch(formspreeEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json", // 이 헤더가 있어야 Formspree가 페이지 이동 대신 JSON으로 응답
    },
    body: JSON.stringify({
      ...values,
      _subject: `[포트폴리오] ${values.name}님의 문의`, // 받는 메일 제목
    }),
  });

  if (!response.ok) {
    // Formspree는 실패 이유를 { errors: [{ message }] } 형태로 돌려준다
    const data = await response.json().catch(() => ({}));
    const detail = data.errors?.map(({ message }) => message).join(", ");
    throw new Error(detail || `전송 실패 (HTTP ${response.status})`);
  }
};

/* ---------------- 초기화 ---------------- */
const initForm = () => {
  const form = $(".contact-form");

  // input: 입력할 때마다 값 저장 → 즉시 재검증
  form.addEventListener("input", (event) => {
    const { name, value } = event.target;
    if (!(name in formState.values)) return;

    formState.values[name] = value;
    formState.errors[name] = validateField(name);

    // 다시 입력을 시작하면 이전 성공/실패 메시지는 숨김
    if (formState.submitStatus === "success" || formState.submitStatus === "error") {
      setSubmitStatus("idle");
    }
    renderFormErrors();
  });

  // focusout: 필드를 벗어나면 "건드린 필드"로 표시 → 그때부터 에러 표시
  form.addEventListener("focusout", (event) => {
    const { name } = event.target;
    if (!(name in formState.touched)) return;

    formState.touched[name] = true;
    formState.errors[name] = validateField(name);
    renderFormErrors();
  });

  // submit: 기본 동작(페이지 이동) 막기 → 검증 → 전송
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (formState.submitStatus === "sending") return;

    Object.keys(formState.touched).forEach((field) => {
      formState.touched[field] = true;
    });

    const isValid = validateAll();
    renderFormErrors();

    if (!isValid) {
      const firstInvalid = Object.keys(formState.errors).find(
        (field) => formState.errors[field] !== ""
      );
      $(`#${firstInvalid}`).focus();
      return;
    }

    setSubmitStatus("sending");

    try {
      await sendMessage({ ...formState.values });
      form.reset();
      resetFormState();
      renderFormErrors();
      setSubmitStatus("success");
    } catch (error) {
      console.error("[Contact]", error);
      const message =
        error instanceof TypeError
          ? "네트워크 연결을 확인한 뒤 다시 시도해주세요."
          : error.message;
      setSubmitStatus("error", message); // 실패 시 입력값은 그대로 유지
    }
  });
};
