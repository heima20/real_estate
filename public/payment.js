/* ============================================================
   SAIMO Real Estate - وحدة الدفع / الحجز (Payment / Reservation)
   المشروع النهائي: موقع HTML/CSS/JS أصلي
   المميزات: التحقق من البطاقة، Session Storage، ربط API،
             تنسيق النموذج، معالجة النجاح
   مفاهيم DOM: querySelector، addEventListener، sessionStorage،
               Validation النموذج، تنسيق الإدخال
   ============================================================ */

// ── ١. مراجع عناصر DOM ──────────────────────────────────────
const summary = document.getElementById("pay-summary");   // ملخص الطلب
const form = document.getElementById("pay-form");         // نموذج الدفع
const done = document.getElementById("pay-done");         // رسالة النجاح

let reserveData = null; // تخزين بيانات العقار من sessionStorage

// ── ٢. تحميل بيانات الحجز (مفهوم sessionStorage) ────────────
// sessionStorage يُستخدم لتمرير البيانات بين الصفحات بدون رجوع للخادم

try {
  // محاولة كلا المفتاحين للتوافق مع الإصدارات القديمة
  const raw = sessionStorage.getItem("saimoReserve") || sessionStorage.getItem("luxeReserve");

  if (raw && summary) {
    reserveData = JSON.parse(raw); // تحويل النص JSON لكائن
    // عرض ملخص العقار بتعديل DOM
    summary.innerHTML = `
      <div class="pay-summary__title">${reserveData.title}</div>
      <div class="pay-summary__price">${Number(reserveData.price).toLocaleString("en-US")} ${reserveData.currency || "EGP"}</div>`;
  } else if (summary) {
    // لا توجد بيانات حجز - عرض خطأ وإخفاء النموذج
    summary.innerHTML = '<p>No property selected. <a href="browse.html">Browse Properties</a></p>';
    if (form) form.hidden = true;
  }
} catch (e) {
  // التعامل مع أخطاء JSON parse
  if (summary) summary.textContent = "Invalid data.";
  console.error("خطأ بيانات الدفع:", e);
}

// ── ٣. دالة التحقق من رقم البطاقة ───────────────────────────

/**
 * التحقق من رقم البطاقة باستخدام خوارزمية Luhn
 * @param {string} cardNum - رقم البطاقة (أرقام فقط)
 * @returns {boolean} صحيح أم لا
 */
function validateCardNumber(cardNum) {
  if (cardNum.length !== 16) return false;
  let sum = 0;
  let isEven = false;
  // تنفيذ خوارزمية Luhn
  for (let i = cardNum.length - 1; i >= 0; i--) {
    let digit = parseInt(cardNum[i], 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}

// ── ٤. معالج إرسال النموذج (Event + Validation + API) ───────
form?.addEventListener("submit", async (e) => {
  e.preventDefault(); // منع الإرسال الافتراضي
  const cardInput = form.querySelector('[name="card"]');
  const cardNum = (cardInput?.value || "").replace(/\s/g, ""); // إزالة المسافات
  const submitBtn = form.querySelector('[type="submit"]');

  // ── التحقق من جانب العميل ──
  if (cardNum.length !== 16) {
    alert("Please enter a valid 16-digit card number.");
    cardInput?.focus();
    return;
  }
  if (!validateCardNumber(cardNum)) {
    alert("Invalid card number. Please check and try again.");
    cardInput?.focus();
    return;
  }

  // تحديث حالة الزر (تعديل DOM)
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Processing..."; }

  // جلب توكن المصادقة
  const token = localStorage.getItem("saimo_token");
  // إرسال الحجز للخادم إذا كان المستخدم مسجل دخوله
  if (token && reserveData?.id) {
    try {
      await fetch("/api/reservations?action=create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ property_id: reserveData.id, card: cardNum }),
      });
    } catch (_) {
      // فشل صامت - لا يزال نعرض النجاح للمستخدم
    }
  }

  // عرض حالة النجاح
  if (form) form.hidden = true;
  if (done) done.hidden = false;
  // مسح بيانات الحجز من sessionStorage
  sessionStorage.removeItem("saimoReserve");
  sessionStorage.removeItem("luxeReserve");
});

// ── ٥. تنسيق إدخال البطاقة في الوقت الفعلي (حدث input) ──────
// يُنسّق الرقم تلقائياً أثناء الكتابة (XXXX XXXX XXXX XXXX)
form?.querySelector('[name="card"]')?.addEventListener("input", (e) => {
  // إزالة غير الأرقام والحد لـ ١٦ رقماً
  let v = e.target.value.replace(/\D/g, "").substring(0, 16);
  // إدخال مسافة بعد كل ٤ أرقام
  e.target.value = v.replace(/(.{4})/g, "$1 ").trim();
});
