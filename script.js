const USERS_KEY = "skyliteUsers";
const SESSION_KEY = "skyliteUser";

function getUsers() {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

function saveUsers(list) {
  localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

if (getUsers().length === 0) {
  saveUsers([
    { email: "student@test.com", password: "password123", name: "Student" },
    { email: "admin@test.com", password: "admin12345", name: "Admin" }
  ]);
}

const views = {
  options: document.getElementById("view-options"),
  email: document.getElementById("view-email"),
  forgot: document.getElementById("view-forgot"),
  signup: document.getElementById("view-signup"),
  success: document.getElementById("view-success")
};

const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passInput = document.getElementById("password");
const loginBtn = document.getElementById("login-btn");
const errorBox = document.getElementById("error-box");
const togglePass = document.getElementById("toggle-pass");

const signupForm = document.getElementById("signup-form");
const suName = document.getElementById("su-name");
const suEmail = document.getElementById("su-email");
const suPass = document.getElementById("su-password");
const suConfirm = document.getElementById("su-confirm");
const signupBtn = document.getElementById("signup-btn");
const signupErrorBox = document.getElementById("signup-error-box");

let failedAttempts = 0;

function showView(name) {
  for (const key in views) {
    views[key].classList.add("hidden");
  }
  views[name].classList.remove("hidden");
}

function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

function setFieldError(input, errorId, message) {
  document.getElementById(errorId).textContent = message;
  if (input) {
    if (message) {
      input.classList.add("invalid");
    } else {
      input.classList.remove("invalid");
    }
  }
}

function showFormError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideFormError() {
  errorBox.classList.add("hidden");
}

function loginSuccess(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, name: user.name }));
  document.getElementById("welcome-text").textContent = "Welcome back, " + user.name + " (" + user.email + ")";
  showView("success");
}

function togglePassword(input, button) {
  if (input.type === "password") {
    input.type = "text";
    button.textContent = "Hide";
  } else {
    input.type = "password";
    button.textContent = "Show";
  }
}

document.getElementById("show-email").addEventListener("click", function () {
  showView("email");
  emailInput.focus();
});

document.getElementById("go-forgot").addEventListener("click", function (e) {
  e.preventDefault();
  document.getElementById("forgot-email").value = emailInput.value;
  showView("forgot");
});

document.getElementById("back-from-email").addEventListener("click", function () {
  showView("options");
});

document.getElementById("back-from-forgot").addEventListener("click", function () {
  document.getElementById("forgot-success").classList.add("hidden");
  showView("email");
});

function openSignup(e) {
  e.preventDefault();
  showView("signup");
  suName.focus();
}

document.getElementById("go-signup").addEventListener("click", openSignup);
document.getElementById("go-signup-2").addEventListener("click", openSignup);

document.getElementById("go-login").addEventListener("click", function (e) {
  e.preventDefault();
  showView("email");
  emailInput.focus();
});

togglePass.addEventListener("click", function () {
  togglePassword(passInput, togglePass);
});

document.getElementById("toggle-su-pass").addEventListener("click", function () {
  togglePassword(suPass, document.getElementById("toggle-su-pass"));
});

emailInput.addEventListener("input", function () {
  setFieldError(emailInput, "email-error", "");
  hideFormError();
});
passInput.addEventListener("input", function () {
  setFieldError(passInput, "password-error", "");
  hideFormError();
});

loginForm.addEventListener("submit", function (e) {
  e.preventDefault();
  hideFormError();

  const email = emailInput.value.trim();
  const password = passInput.value;
  let valid = true;

  if (email === "") {
    setFieldError(emailInput, "email-error", "Email is required.");
    valid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(emailInput, "email-error", "Enter a valid email address.");
    valid = false;
  } else {
    setFieldError(emailInput, "email-error", "");
  }

  if (password === "") {
    setFieldError(passInput, "password-error", "Password is required.");
    valid = false;
  } else {
    setFieldError(passInput, "password-error", "");
  }

  if (!valid) return;

  if (failedAttempts >= 5) {
    showFormError("Too many failed attempts. Please wait a minute and try again.");
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";

  setTimeout(function () {
    const user = getUsers().find(function (u) {
      return u.email.toLowerCase() === email.toLowerCase() && u.password === password;
    });

    loginBtn.disabled = false;
    loginBtn.textContent = "Log in";

    if (user) {
      failedAttempts = 0;

      loginSuccess(user);
    } else {
      failedAttempts++;
      passInput.value = "";
      showFormError("Incorrect email or password. Attempts left: " + (5 - failedAttempts));
    }
  }, 900);
});

suPass.addEventListener("input", function () {
  setFieldError(suPass, "su-password-error", "");
});

[suName, suEmail, suConfirm].forEach(function (input) {
  input.addEventListener("input", function () {
    setFieldError(input, input.id + "-error", "");
    signupErrorBox.classList.add("hidden");
  });
});

signupForm.addEventListener("submit", function (e) {
  e.preventDefault();
  signupErrorBox.classList.add("hidden");

  const name = suName.value.trim();
  const email = suEmail.value.trim();
  const password = suPass.value;
  const confirm = suConfirm.value;
  let valid = true;

  if (name.length < 2) {
    setFieldError(suName, "su-name-error", "Enter your name (at least 2 letters).");
    valid = false;
  }

  if (email === "") {
    setFieldError(suEmail, "su-email-error", "Email is required.");
    valid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(suEmail, "su-email-error", "Enter a valid email address.");
    valid = false;
  }

  if (password.length < 8) {
    setFieldError(suPass, "su-password-error", "Password must be at least 8 characters.");
    valid = false;
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    setFieldError(suPass, "su-password-error", "Use at least one letter and one number.");
    valid = false;
  }

  if (confirm !== password) {
    setFieldError(suConfirm, "su-confirm-error", "Passwords do not match.");
    valid = false;
  }

  if (!valid) return;

  const users = getUsers();
  const exists = users.some(function (u) {
    return u.email.toLowerCase() === email.toLowerCase();
  });

  if (exists) {
    signupErrorBox.textContent = "An account with this email already exists. Try logging in instead.";
    signupErrorBox.classList.remove("hidden");
    return;
  }

  signupBtn.disabled = true;
  signupBtn.textContent = "Creating account...";

  setTimeout(function () {
    const newUser = { email: email, password: password, name: name };
    users.push(newUser);
    saveUsers(users);

    signupBtn.disabled = false;
    signupBtn.textContent = "Sign up";
    signupForm.reset();

    loginSuccess(newUser);
    document.getElementById("welcome-text").textContent = "Account created. Welcome, " + newUser.name + " (" + newUser.email + ")";
  }, 900);
});

document.getElementById("forgot-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("forgot-email");
  const email = input.value.trim();
  const msg = document.getElementById("forgot-success");

  if (!isValidEmail(email)) {
    setFieldError(input, "forgot-error", "Enter a valid email address.");
    msg.classList.add("hidden");
    return;
  }

  setFieldError(input, "forgot-error", "");
  msg.textContent = "If an account exists for " + email + ", a reset link has been sent.";
  msg.classList.remove("hidden");
});

document.getElementById("logout-btn").addEventListener("click", function () {
  localStorage.removeItem(SESSION_KEY);
  loginForm.reset();
  togglePass.textContent = "Show";
  passInput.type = "password";
  showView("options");
});

window.addEventListener("load", function () {
  const saved = localStorage.getItem(SESSION_KEY);
  if (saved) {
    const user = JSON.parse(saved);
    document.getElementById("welcome-text").textContent = "Welcome back, " + user.name + " (" + user.email + ")";
    showView("success");
    return;
  }
});

const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("netlifyTheme", theme);
  themeToggle.textContent = theme === "dark" ? "\u2600 Light mode" : "\u263E Dark mode";
}

applyTheme(document.documentElement.getAttribute("data-theme"));

themeToggle.addEventListener("click", function () {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});
