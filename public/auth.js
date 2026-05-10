/* ============================================================
   SAIMO Real Estate - Authentication Module (Login / Register)
   Final Project: Native HTML/CSS/JS Website (No Frameworks)
   Features: Login/Register Tabs, Form Validation, JWT Storage
   ============================================================ */

// ── ١. اختيار عناصر DOM (مفهوم أساسي في DOM) ─────────────────
const tabs = document.querySelectorAll(".auth-tab");
const formLogin = document.getElementById("form-login");
const formRegister = document.getElementById("form-register");
const msg = document.getElementById("auth-msg");

// ── ٢. منطق التبديل بين التبويبات (مثال على Event Listener) ───
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("is-active"));
    tab.classList.add("is-active");
    const tabName = tab.dataset.tab;
    if (tabName === "login") {
      formLogin.hidden = false;
      formRegister.hidden = true;
    } else {
      formLogin.hidden = true;
      formRegister.hidden = false;
    }
    msg.hidden = true;
    if (typeof gsap !== "undefined") {
      gsap.from(".auth-card", { y: 12, duration: 0.35, ease: "power2.out" });
    }
  });
});

// ── ٣. دالة عرض الرسائل (تعديل DOM ديناميكياً) ───────────────
function showMsg(text, isError = false) {
  msg.textContent = text;
  msg.hidden = false;
  msg.style.color = isError ? "#f44336" : "var(--gold-bright)";
  if (typeof gsap !== "undefined") {
    gsap.from(msg, { opacity: 0, y: 8, duration: 0.4 });
  }
}

// ── ٤. دوال التحقق من البيانات (Validation) ───────────────────
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePassword(password) {
  return password.length >= 6;
}

function validateName(name) {
  const nameRegex = /^[a-zA-Z\s]{2,50}$/;
  return nameRegex.test(name);
}

// ── ٥. إعادة التوجيه التلقائي إذا كان المستخدم مسجل دخوله ────
const token = localStorage.getItem("saimo_token");
const userStr = localStorage.getItem("saimo_user");

if (token && userStr) {
  const user = JSON.parse(userStr);
  if (user.role === "admin") {
    window.location.href = "admin.html";
  } else {
    window.location.href = "browse.html";
  }
}

// ── ٦. معالج نموذج تسجيل الدخول (Event + Validation + API) ──
formLogin?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = formLogin.querySelector('[name="email"]').value.trim();
  const password = formLogin.querySelector('[name="password"]').value;
  const btn = formLogin.querySelector('[type="submit"]');

  // ── التحقق من جانب العميل (Client-side Validation) ──
  if (!email || !password) {
    showMsg("Please fill in all fields.", true);
    return;
  }
  if (!validateEmail(email)) {
    showMsg("Please enter a valid email address.", true);
    return;
  }
  if (!validatePassword(password)) {
    showMsg("Password must be at least 6 characters.", true);
    return;
  }

  btn.disabled = true;
  btn.textContent = "Signing in...";

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("saimo_token", data.token);
      localStorage.setItem("saimo_user", JSON.stringify(data.user));
      showMsg("Welcome back, " + data.user.name + "! Redirecting...");
      setTimeout(() => {
        if (data.user.role === "admin") {
          window.location.href = "admin.html";
        } else {
          window.location.href = "browse.html";
        }
      }, 1000);
    } else {
      showMsg(data.error || "Login failed. Check email and password.", true);
    }
  } catch (err) {
    showMsg("Server error. Make sure the server is running (npm start).", true);
    console.error("Login Error:", err);
  } finally {
    btn.disabled = false;
    btn.textContent = "Sign In";
  }
});

// ── ٧. معالج نموذج التسجيل (Event + Validation + API) ────────
formRegister?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = formRegister.querySelector('[name="name"]').value.trim();
  const email = formRegister.querySelector('[name="email"]').value.trim();
  const password = formRegister.querySelector('[name="password"]').value;
  const btn = formRegister.querySelector('[type="submit"]');

  // ── التحقق من جانب العميل ──
  if (!name || !email || !password) {
    showMsg("Please fill in all fields.", true);
    return;
  }
  if (!validateName(name)) {
    showMsg("Name must be 2-50 letters only.", true);
    return;
  }
  if (!validateEmail(email)) {
    showMsg("Please enter a valid email address.", true);
    return;
  }
  if (!validatePassword(password)) {
    showMsg("Password must be at least 6 characters.", true);
    return;
  }

  btn.disabled = true;
  btn.textContent = "Creating account...";

  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (data.success) {
      showMsg("Account created! You can now sign in.");
      setTimeout(() => {
        document.querySelector('[data-tab="login"]').click();
      }, 1500);
    } else {
      showMsg(data.error || "Registration failed.", true);
    }
  } catch (err) {
    showMsg("Server error. Make sure the server is running.", true);
    console.error("Register Error:", err);
  } finally {
    btn.disabled = false;
    btn.textContent = "Register";
  }
});

// ── ٨. حركات عند تحميل الصفحة (GSAP + DOM Ready) ────────────
if (typeof gsap !== "undefined") {
  gsap.from(".auth-card", { 
    opacity: 0, y: 40, duration: 0.9, ease: "power3.out", delay: 0.1 
  });
  gsap.from(".auth-tabs button", { 
    opacity: 0, y: -12, stagger: 0.1, duration: 0.5, ease: "power2.out", delay: 0.2 
  });
}
