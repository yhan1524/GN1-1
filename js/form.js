/**
 * form.js — Contact 폼 유효성 검사
 *
 * [상태 → 렌더링 흐름 ③]
 *   input 이벤트 → formState.values / errors 변경 → renderFormErrors()로 에러 메시지 표시/숨김
 *   submit 이벤트 → preventDefault → 전체 검증 → 통과 시 성공 메시지 표시
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MIN_LENGTH = 10;

const formState = {
  values: { name: "", email: "", message: "" },
  errors: { name: "", email: "", message: "" },
  touched: { name: false, email: false, message: false }, // 한 번이라도 건드린 필드만 에러 표시
  isSubmitted: false,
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

const renderSuccess = () => {
  const successEl = $(".form-success");
  successEl.hidden = !formState.isSubmitted;

  clearTimeout(successTimer);
  if (formState.isSubmitted) {
    successTimer = setTimeout(() => {
      formState.isSubmitted = false;
      renderSuccess();
    }, CONFIG.successMessageDuration);
  }
};

const resetFormState = () => {
  Object.keys(formState.values).forEach((field) => {
    formState.values[field] = "";
    formState.errors[field] = "";
    formState.touched[field] = false;
  });
};

/* ---------------- 초기화 ---------------- */
const initForm = () => {
  const form = $(".contact-form");

  // input: 입력할 때마다 값 저장 → (건드린 필드라면) 즉시 재검증
  form.addEventListener("input", (event) => {
    const { name, value } = event.target;
    if (!(name in formState.values)) return;

    formState.values[name] = value;
    formState.errors[name] = validateField(name);

    if (formState.isSubmitted) {
      formState.isSubmitted = false;
      renderSuccess();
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

  // submit: 기본 동작(페이지 새로고침) 막기 → 전체 검증
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    Object.keys(formState.touched).forEach((field) => {
      formState.touched[field] = true;
    });

    const isValid = validateAll();
    renderFormErrors();

    if (!isValid) {
      // 첫 번째 에러 필드로 포커스 이동
      const firstInvalid = Object.keys(formState.errors).find(
        (field) => formState.errors[field] !== ""
      );
      $(`#${firstInvalid}`).focus();
      return;
    }

    // ※ 실제 전송은 하지 않는다 (Formspree/EmailJS 연동은 README 참고)
    console.log("[Contact] 전송 데이터:", { ...formState.values });

    form.reset();
    resetFormState();
    formState.isSubmitted = true;
    renderFormErrors();
    renderSuccess();
  });
};
