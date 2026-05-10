/* ============================================================
   SAIMO Real Estate - وحدة تصفح العقارات (Browse / Listing)
   المشروع النهائي: موقع HTML/CSS/JS أصلي
   المميزات: فلترة ديناميكية، بحث، ربط API، حركات Animation
   مفاهيم DOM: querySelector، createElement، innerHTML، Event Listeners
   ============================================================ */

// ── ١. متغيرات الحالة (إدارة البيانات) ──────────────────────
let allProps = [];
let govMap = {};

// ── ٢. مراجع عناصر DOM (مفهوم أساسي في DOM) ─────────────────
const grid = document.getElementById("cards-grid");
const countEl = document.getElementById("browse-count");
const qInput = document.getElementById("q");
const locSelect = document.getElementById("loc");
let typeFilter = "";

// ── ٣. دوال مساعدة (تنسيق البيانات) ─────────────────────────

/**
 * تحويل كود نوع العقار إلى اسم عرض
 * @param {string} t - نوع العقار ('villa' أو 'apartment')
 * @returns {string} الاسم المعروض
 */
function typeLabel(t) {
  return t === "villa" ? "Villa" : "Apartment";
}

/**
 * جلب اسم المحافظة من الكود
 * @param {string} key - كود المحافظة
 * @returns {string} الاسم المعروض أو الكود نفسه
 */
function govLabel(key) {
  return govMap[key] || key || "";
}

/**
 * تنسيق السعر مع العملة
 * @param {Object} p - كائن العقار
 * @returns {string} نص السعر المنسق
 */
function formatPrice(p) {
  return `${p.price.toLocaleString("en-US")} ${p.currency || "EGP"}`;
}

// ── ٤. دالة العرض (تعديل DOM ديناميكياً) ────────────────────

/**
 * عرض بطاقات العقارات في الشبكة
 * يوضح createElement و innerHTML و appendChild - مفاهيم DOM أساسية
 * @param {Array} list - مصفوفة كائنات العقارات
 */
function render(list) {
  if (!grid) return;
  grid.innerHTML = "";
  countEl.textContent = list.length ? `${list.length} properties` : "No results found";
  list.forEach((p) => {
    const gov = govLabel(p.governorate || p.location);
    const el = document.createElement("article");
    el.className = "prop-card";
    el.innerHTML = `
      <a href="property.html?id=${encodeURIComponent(p.id)}" class="prop-card__link">
        <div class="prop-card__media"><img src="${p.cover}" alt="" loading="lazy" width="640" height="400"></div>
        <div class="prop-card__body">
          <span class="prop-card__badge">${typeLabel(p.type)} · ${gov} · ${p.area_name || p.areaName || ""}</span>
          <h2 class="prop-card__title font-display">${p.title}</h2>
          <p class="prop-card__brief">${p.brief}</p>
          <div class="prop-card__meta">${p.beds} beds · ${p.sqm} m²</div>
          <div class="prop-card__price">${formatPrice(p)}</div>
        </div>
      </a>`;
    grid.appendChild(el);
  });
  if (typeof gsap !== "undefined") {
    gsap.from(".prop-card", {
      y: 40,
      opacity: 0,
      stagger: 0.06,
      duration: 0.65,
      ease: "power2.out",
    });
  }
}

// ── ٥. دالة الفلترة (برمجة Event-Driven) ────────────────────

/**
 * فلترة العقارات حسب البحث والموقع والنوع
 * توضح Array.filter() والبرمجة المبنية على الأحداث
 */
function filter() {
  const q = (qInput?.value || "").trim();
  const gov = locSelect?.value || "";
  const list = allProps.filter((p) => {
    const g = p.governorate || p.location;
    if (typeFilter && p.type !== typeFilter) return false;
    if (gov && g !== gov) return false;
    if (!q) return true;
    const hay = `${p.title} ${g} ${p.areaName || ""} ${p.brief || ""}`;
    const low = hay.toLowerCase();
    const qq = q.toLowerCase();
    return hay.includes(q) || low.includes(qq);
  });
  render(list);
}

// ── ٦. تعبئة قائمة المحافظات (DOM ديناميكي) ─────────────────

/**
 * ملء قائمة اختيار المحافظات
 * @param {Array} list - مصفوفة {value, label}
 */
function fillGovernorates(list) {
  if (!locSelect) return;
  while (locSelect.options.length > 1) locSelect.remove(1);
  list.forEach(({ value, label }) => {
    govMap[value] = label;
    const o = document.createElement("option");
    o.value = value;
    o.textContent = label;
    locSelect.appendChild(o);
  });
}

// ── ٧. مستمعي الأحداث (مفهوم أساسي في Events) ───────────────

document.querySelectorAll(".chip[data-type]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    typeFilter = btn.dataset.type || "";
    filter();
  });
});

qInput?.addEventListener("input", filter);
locSelect?.addEventListener("change", filter);

// ── ٨. تحميل البيانات (Fetch API + Promise.all) ─────────────

/**
 * تحميل المحافظات والعقارات من API الخلفي
 * يستخدم Promise.all لجلب كلا الطرفين بالتوازي
 */
Promise.all([
  fetch("/api/governorates").then((r) => r.json()),
  fetch("/api/properties?limit=100").then((r) => r.json()),
])
  .then(([govs, propsData]) => {
    fillGovernorates(govs);
    allProps = Array.isArray(propsData) ? propsData : (propsData.data || []);
    filter();
  })
  .catch((err) => {
    console.error("خطأ API:", err);
    if (grid) grid.innerHTML = '<p class="browse-hero__sub">Failed to load data. Make sure XAMPP is running and the database is set up.</p>';
  });
