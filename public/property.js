/* ============================================================
   SAIMO Real Estate - وحدة تفاصيل العقار (Property Detail)
   المشروع النهائي: موقع HTML/CSS/JS أصلي
   المميزات: قراءة معاملات URL، حقن محتوى ديناميكي،
             بناء معرض صور، التنقل للدفع، حركات Scroll
   مفاهيم DOM: URLSearchParams، createElement، innerHTML،
               Event Listeners، Template Literals
   ============================================================ */

// تسجيل ScrollTrigger لحركات الصفحة
gsap.registerPlugin(ScrollTrigger);

// ── ١. قراءة معاملات URL (مفهوم أساسي في JS) ───────────────
const params = new URLSearchParams(window.location.search);
const id = params.get("id"); // جلب ID العقار من الرابط ?id=...

// مراجع عناصر DOM
const root = document.getElementById("property-content");     // حاوية المحتوى
const loading = document.getElementById("property-loading");  // مؤشر التحميل

// ── ٢. دوال مساعدة ──────────────────────────────────────────

/**
 * تحويل نوع العقار لاسم معروض
 * @param {string} t - كود النوع
 * @returns {string} الاسم المعروض
 */
function typeLabel(t) {
  return t === "villa" ? "Villa" : "Apartment";
}

/**
 * تخزين بيانات العقار في sessionStorage والانتقال للدفع
 * @param {Object} p - كائن العقار
 */
function goPayment(p) {
  // تخزين العقار المختار لصفحة الدفع
  sessionStorage.setItem(
    "saimoReserve",
    JSON.stringify({ id: p.id, title: p.title, price: p.price, currency: p.currency || "EGP" })
  );
  window.location.href = "payment.html";
}

// ── ٣. التعامل مع ID مفقود ──────────────────────────────────
if (!id || !root) {
  if (loading) loading.textContent = "Invalid ID.";
} else {
  // ── ٤. جلب بيانات العقار (Promise.all لطلبات متوازية) ────
  Promise.all([
    fetch("/api/governorates").then((r) => r.json()),
    fetch("/api/properties/" + encodeURIComponent(id)).then((r) => r.json()),
  ])
    .then(([govs, p]) => {
      // بناء خريطة البحث للمحافظات
      const govMap = {};
      govs.forEach(({ value, label }) => { govMap[value] = label; });
      // التعامل مع خطأ "غير موجود"
      if (!p || p.error) {
        loading.textContent = "Property not found.";
        return;
      }
      // جلب اسم المحافظة
      const govAr = govMap[p.governorate || p.location] || p.governorate_label || p.location || "";
      // إخفاء التحميل وإظهار المحتوى
      loading.hidden = true;
      root.hidden = false;

      // ── ٥. بناء HTML المعرض ديناميكياً ──
      const galleryHtml = [p.cover, ...(p.gallery || [])]
        .map((src, i) =>
          `<div class="pd-gallery__cell${i === 0 ? " pd-gallery__cell--hero" : ""}"><img src="${src}" alt="" loading="${i < 2 ? "eager" : "lazy"}" width="1200" height="780"></div>`
        )
        .join("");

      // ── ٦. حقن محتوى العقار (innerHTML - مفهوم DOM) ──
      root.innerHTML = `
        <section class="pd-hero">
          <div class="pd-hero__media"><img src="${p.cover}" alt="" width="1600" height="900"></div>
          <div class="pd-hero__panel">
            <span class="pd-badge">${typeLabel(p.type)} · ${govAr} · ${p.area_name || p.areaName || ""}</span>
            <h1 class="pd-title font-display">${p.title}</h1>
            <p class="pd-brief">${p.brief}</p>
            <ul class="pd-facts">
              <li><strong>${p.beds}</strong> Bedrooms</li>
              <li><strong>${p.baths}</strong> Bathrooms</li>
              <li><strong>${p.sqm}</strong> m² built area</li>
              <li>${p.area_name || p.areaName || ""}</li>
            </ul>
            <div class="pd-price">${p.price.toLocaleString("en-US")} <span>${p.currency || "EGP"}</span></div>
            <button type="button" class="btn btn--solid btn--wide" id="pd-pay">Proceed to Reservation</button>
            <a href="browse.html" class="pd-back">← Back to Listings</a>
          </div>
        </section>
        <section class="pd-gallery">
          <h2 class="font-display pd-section-title">Photo Gallery</h2>
          <div class="pd-gallery__grid">${galleryHtml}</div>
        </section>
        <section class="pd-info section alt">
          <h2 class="font-display pd-section-title">About the Location</h2>
          <p class="pd-info__text">${govAr} — ${p.area_name || p.areaName || ""}. SAIMO residences emphasize privacy, natural views, and refined finishes. Schedule a visit after sign-in or via the contact form on the Story page.</p>
        </section>`;

      // ── ٧. ربط Event Listener بزر الدفع ──
      document.getElementById("pd-pay")?.addEventListener("click", () => goPayment(p));

      // ── ٨. حركات الدخول ──
      gsap.from(".pd-hero__media", { scale: 1.08, opacity: 0, duration: 1.4, ease: "power2.out" });
      gsap.from(".pd-hero__panel > *", { y: 36, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out", delay: 0.2 });
      // حركات المعرض المرتبطة بالتمرير
      gsap.utils.toArray(".pd-gallery__cell").forEach((cell, i) => {
        gsap.from(cell, { opacity: 0, y: 50, duration: 0.8, delay: i * 0.06, ease: "power2.out",
          scrollTrigger: { trigger: cell, start: "top 90%", once: true },
        });
      });
    })
    .catch(() => { loading.textContent = "Failed to load data."; });
}
