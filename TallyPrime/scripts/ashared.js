// =====================================
// LANGUAGE TOGGLE (EN / HINGLISH)
// =====================================

const LANG_STORAGE_KEY = "tallyNotesLang";

function getStoredLang() {
    try {
        return localStorage.getItem(LANG_STORAGE_KEY) === "hi" ? "hi" : "en";
    } catch {
        return "en";
    }
}

function applyNotesLang(lang, announce = false) {
    const normalized = lang === "hi" ? "hi" : "en";
    document.documentElement.setAttribute("data-notes-lang", normalized);
    document.documentElement.setAttribute("lang", normalized === "hi" ? "hi-Latn" : "en");
    try {
        localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {}

    document.querySelectorAll(".lang-btn[data-set-lang]").forEach(btn => {
        const isActive = btn.getAttribute("data-set-lang") === normalized;
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    const main = document.querySelector("main");
    if (main) {
        const hasHi = main.querySelector('[data-lang="hi"]') !== null;
        let notice = main.querySelector(".lang-notice");
        if (normalized === "hi" && !hasHi) {
            if (!notice) {
                notice = document.createElement("div");
                notice.className = "lang-notice";
                notice.setAttribute("role", "status");
                notice.innerHTML = '<i class="fa-solid fa-language" aria-hidden="true"></i><span>Is topic ka Hinglish version abhi prepare ho raha hai — core accounting terms aur Tally steps English mein dikhaye gaye hain.</span>';
                const h1 = main.querySelector("h1");
                if (h1 && h1.nextSibling) {
                    h1.parentNode.insertBefore(notice, h1.nextSibling);
                } else {
                    main.prepend(notice);
                }
            }
            notice.hidden = false;
        } else if (notice) {
            notice.hidden = true;
        }
    }

    if (announce) {
        let announcer = document.getElementById("langAnnouncer");
        if (!announcer) {
            announcer = document.createElement("span");
            announcer.id = "langAnnouncer";
            announcer.className = "visually-hidden";
            announcer.setAttribute("aria-live", "polite");
            document.body.appendChild(announcer);
        }
        announcer.textContent = normalized === "hi" ? "Switched notes to Hinglish" : "Switched notes to English";
    }
}

applyNotesLang(getStoredLang(), false);

document.addEventListener("click", (e) => {
    const btn = e.target.closest(".lang-btn[data-set-lang]");
    if (!btn) return;
    applyNotesLang(btn.getAttribute("data-set-lang"), true);
});

const mainElement = document.getElementsByTagName("main")[0];
if (mainElement) {
    mainElement.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        alert("Right-click is disabled");
    });
}

// =====================================
// HELPER FUNCTIONS
// =====================================

const TITLE_ACRONYMS = new Set(["gst", "itc", "tds", "sac", "hsn", "po", "so", "urd", "mrp", "mis", "erp", "bom", "pos", "pan", "tan"]);

// Converts hyphenated filenames into clean, Title-Cased headings
function toTitleCase(str) {
    if (!str) return "";
    return str
        .replaceAll("-", " ")
        .replace(/&/g, " & ")
        .replace(/\s+/g, " ")
        .replace(/\w\S*/g, txt => {
            const lower = txt.toLowerCase();
            if (TITLE_ACRONYMS.has(lower)) return lower.toUpperCase();
            return txt.charAt(0).toUpperCase() + txt.slice(1);
        });
}

function safeDecodePath(str) {
    try {
        return decodeURIComponent(str || "");
    } catch {
        return str || "";
    }
}

// Safely compare relative URLs across local dev servers and production (incl. %26 -> &)
function normalizePath(path) {
    return safeDecodePath(path)
        .toLowerCase()
        .replace(/\.html$/i, "")
        .replace(/\/$/, ""); // Remove trailing slash
}

// Get correct data object (fallback to advancedTallyCourse or acourseData if globally defined)
function getCourseData() {
    return window.acourseData || window.advancedTallyCourseData || window.advancedTallyCourse || null;
}

// =====================================
// HEADER & FOOTER ASYNC FETCH
// =====================================

fetch("/TallyPrime/assets/aheader.html")
    .then(res => res.text())
    .then(data => {
        const header = document.getElementById("header");
        if (header) {
            header.innerHTML = data;
            applyNotesLang(getStoredLang(), false);
        }
    })
    .catch(err => console.error("Error loading header:", err));

fetch("/TallyPrime/assets/footer.html")
    .then(res => res.text())
    .then(data => {
        const footer = document.getElementById("footer");
        if (footer) footer.innerHTML = data;
    })
    .catch(err => console.error("Error loading footer:", err));

function ensureHeadPolish() {
    if (!document.querySelector('link[rel*="icon"]')) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        icon.type = "image/svg+xml";
        icon.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230284c7'/%3E%3Ctext x='32' y='43' font-family='Arial,sans-serif' font-size='32' font-weight='700' fill='white' text-anchor='middle'%3ET%3C/text%3E%3C/svg%3E";
        document.head.appendChild(icon);
    }
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp && !vp.content.includes("viewport-fit")) {
        vp.content = vp.content + ", viewport-fit=cover";
    }
}
ensureHeadPolish();

// =====================================
// SIDEBAR RENDERER
// =====================================

const sidebar = document.getElementById("sidebar");

function renderSidebar() {
    const courseData = getCourseData();
    if (!sidebar || !courseData) return;

    let html = `
        <div class="drawer-header">
            <span class="drawer-title"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Advanced Tally Topics</span>
            <button type="button" class="drawer-close" id="drawerClose" aria-label="Close topics sidebar">
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
        </div>
    `;

    courseData.forEach(module => {
        html += `
            <details>
                <summary>${module.module}</summary>
                <ul>
        `;

        module.topics.forEach(topic => {
            const title = toTitleCase(topic);

            html += `
                <li>
                    <a href="/TallyPrime/advance-tally/${module.folder}/${topic}.html">
                        ${title}
                    </a>
                </li>
            `;
        });

        html += `
                </ul>
            </details>
        `;
    });

    sidebar.innerHTML = html;
    highlightCurrentPage();
}

// =====================================
// ACTIVE PAGE HIGHLIGHTER
// =====================================

function highlightCurrentPage() {
    const currentPath = normalizePath(location.pathname);

    document.querySelectorAll("#sidebar a").forEach(link => {
        const url = new URL(link.href);

        if (normalizePath(url.pathname) === currentPath) {
            link.classList.add("active");

            const details = link.closest("details");
            if (details) {
                details.open = true;
            }
        }
    });
}

// =====================================
// TOPIC TITLE & DOCUMENT TITLE
// =====================================

function setTopicTitle() {
    const h1 = document.getElementById("topicTitle");
    
    // Extract filename from path and decode URL-encoded characters (%26 -> &)
    const rawFileName = safeDecodePath(
        location.pathname
            .split("/")
            .pop()
            .replace(/\.html$/i, "")
    );

    if (!rawFileName) return;

    const formattedTitle = toTitleCase(rawFileName);

    if (h1) h1.textContent = formattedTitle;
    document.title = formattedTitle;
}

// =====================================
// DATA LOOKUP HELPER
// =====================================

function getCurrentTopicData() {
    const courseData = getCourseData();
    if (!courseData) return null;
    
    const currentPath = normalizePath(location.pathname);

    for (const module of courseData) {
        for (let i = 0; i < module.topics.length; i++) {
            const topic = module.topics[i];
            const url = `/TallyPrime/advance-tally/${module.folder}/${topic}.html`;

            if (normalizePath(url) === currentPath) {
                return {
                    module,
                    topic,
                    index: i
                };
            }
        }
    }
    return null;
}

// =====================================
// BREADCRUMBS
// =====================================

function renderBreadcrumbs() {
    const container = document.getElementById("breadcrumbs");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    container.innerHTML = `
        <a href="/index.html">Home</a>
        <span>›</span>
        <a href="/Pages/advanced-tally.html">Advanced Tally</a>
        <span>›</span>
        <span>${current.module.module}</span>
        <span>›</span>
        <strong>${toTitleCase(current.topic)}</strong>
    `;
}

// =====================================
// MODULE PROGRESS LIST WITH PERCENTAGE BAR
// =====================================

function renderModuleProgress() {
    const container = document.getElementById("moduleProgress");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    const totalTopics = current.module.topics.length;
    const currentIndex = current.index; // 0-based index

    // Calculate percentage based on current progress
    const progressPercent = Math.round(((currentIndex + 1) / totalTopics) * 100);

    let html = `
        <div class="module-progress-card">
            <h3>${current.module.module}</h3>
            <p>Completed (${currentIndex + 1} of ${totalTopics})</p>
            
            <div class="thin-progress-wrapper">
                <div class="progress-tooltip" style="left: ${progressPercent}%">
                    ${progressPercent}%
                </div>
                <div class="percentage-bar-container">
                    <div class="percentage-bar-fill" style="width: ${progressPercent}%;"></div>
                </div>
            </div>

            <ol>
    `;

    current.module.topics.forEach((topic, index) => {
        const active = index === current.index ? "current-topic" : "";

        html += `
            <li class="${active}">
                <a href="/TallyPrime/advance-tally/${current.module.folder}/${topic}.html">
                    ${toTitleCase(topic)}
                </a>
            </li>
        `;
    });

    html += `
            </ol>
        </div>
    `;

    container.innerHTML = html;
}

// =====================================
// STEP NAVIGATION BAR
// =====================================

function renderTopicProgress() {
    const container = document.getElementById("topicProgress");
    if (!container) return;

    const current = getCurrentTopicData();
    if (!current) return;

    const topics = current.module.topics;
    let html = "";

    html += `
        <a class="step-control" href="/TallyPrime/advance-tally/${current.module.folder}/${topics[0]}.html" title="First Topic">«</a>
    `;

    if (current.index > 0) {
        html += `
            <a class="step-control" href="/TallyPrime/advance-tally/${current.module.folder}/${topics[current.index - 1]}.html" title="Previous Topic">‹</a>
        `;
    }

    topics.forEach((topic, index) => {
        const active = index === current.index ? "active" : "";

        html += `
            <a class="topic-step ${active}" 
               title="${toTitleCase(topic)}" 
               href="/TallyPrime/advance-tally/${current.module.folder}/${topic}.html">
                ${index + 1}
            </a>
        `;
    });

    if (current.index < topics.length - 1) {
        html += `
            <a class="step-control" href="/TallyPrime/advance-tally/${current.module.folder}/${topics[current.index + 1]}.html" title="Next Topic">›</a>
        `;
    }

    html += `
        <a class="step-control" href="/TallyPrime/advance-tally/${current.module.folder}/${topics[topics.length - 1]}.html" title="Last Topic">»</a>
    `;

    container.innerHTML = html;
}

// =====================================
// PREVIOUS / NEXT BUTTONS
// =====================================

function renderPrevNext() {
    const containers = document.querySelectorAll("#prev-next");
    if (!containers.length) return;

    const current = getCurrentTopicData();
    if (!current) return;

    let html = "";

    if (current.index > 0) {
        const prev = current.module.topics[current.index - 1];
        html += `
            <a class="prev-topic" href="/TallyPrime/advance-tally/${current.module.folder}/${prev}.html">
                ← ${toTitleCase(prev)}
            </a>
        `;
    }

    if (current.index < current.module.topics.length - 1) {
        const next = current.module.topics[current.index + 1];
        html += `
            <a class="next-topic" href="/TallyPrime/advance-tally/${current.module.folder}/${next}.html">
                ${toTitleCase(next)} →
            </a>
        `;
    }

    containers.forEach(container => {
        container.innerHTML = html;
    });
}

// =====================================
// MOBILE NAVIGATION & OVERLAY TOGGLE
// =====================================

function initMobileNavigation() {
    const nav = document.getElementById("sidebar");
    if (!nav) return;

    let overlay = document.querySelector(".nav-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "nav-overlay";
        document.body.appendChild(overlay);
    }

    function setDrawerOpen(open, returnFocus = false) {
        nav.classList.toggle("active", open);
        overlay.classList.toggle("active", open);
        document.body.classList.toggle("drawer-open", open);

        const navToggle = document.getElementById("navToggle");
        if (navToggle) {
            navToggle.setAttribute("aria-expanded", open ? "true" : "false");
            if (!open && returnFocus) navToggle.focus();
        }
        if (open) {
            const closeBtn = document.getElementById("drawerClose");
            if (closeBtn) closeBtn.focus();
        }
    }

    document.addEventListener("click", e => {
        const navToggle = e.target.closest("#navToggle");
        const closeBtn = e.target.closest("#drawerClose");
        const navLink = e.target.closest("#sidebar a");
        const isOverlay = e.target.classList.contains("nav-overlay");

        if (navToggle) {
            e.stopPropagation();
            setDrawerOpen(!nav.classList.contains("active"), false);
        } else if (closeBtn) {
            setDrawerOpen(false, true);
        } else if (isOverlay) {
            setDrawerOpen(false, false);
        } else if (navLink && window.innerWidth <= 768) {
            setDrawerOpen(false, false);
        }
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && nav.classList.contains("active")) {
            setDrawerOpen(false, true);
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768 && nav.classList.contains("active")) {
            setDrawerOpen(false, false);
        }
    });
}

// =====================================
// ACCESSIBLE TABLES & DIAGRAMS + SWIPE HINT
// =====================================

function enhanceScrollRegions() {
    const regions = document.querySelectorAll(".table-responsive, .diagram-card");
    const pairs = [];

    regions.forEach((el, idx) => {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
        if (!el.hasAttribute("role")) el.setAttribute("role", "region");
        if (!el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")) {
            const caption = el.querySelector("caption, .diagram-caption, svg title");
            const label = caption ? caption.textContent.trim() : `Scrollable content ${idx + 1}`;
            el.setAttribute("aria-label", label);
        }

        if (el.classList.contains("table-responsive") && !el.previousElementSibling?.classList.contains("table-scroll-hint")) {
            const hint = document.createElement("div");
            hint.className = "table-scroll-hint";
            hint.setAttribute("aria-hidden", "true");
            hint.innerHTML = '<i class="fa-solid fa-arrows-left-right"></i><span>Swipe to view full table</span>';
            el.parentNode.insertBefore(hint, el);
            pairs.push([el, hint]);
        }
    });

    function updateHints() {
        pairs.forEach(([el, hint]) => {
            hint.classList.toggle("is-visible", el.scrollWidth > el.clientWidth + 4);
        });
    }

    updateHints();
    window.addEventListener("resize", updateHints, { passive: true });
}

// =====================================
// READING PROGRESS BAR & BACK TO TOP
// =====================================

function initScrollUX() {
    const progressWrap = document.createElement("div");
    progressWrap.className = "reading-progress";
    progressWrap.setAttribute("aria-hidden", "true");
    progressWrap.innerHTML = '<div class="reading-progress-bar"></div>';
    document.body.appendChild(progressWrap);
    const bar = progressWrap.querySelector(".reading-progress-bar");

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "back-to-top";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(topBtn);

    topBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    function onScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        bar.style.width = `${pct}%`;
        topBtn.classList.toggle("visible", scrollTop > 320);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
}

// =====================================
// DOM INITIALIZATION
// =====================================

document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    setTopicTitle();
    renderBreadcrumbs();
    renderModuleProgress();
    renderTopicProgress();
    renderPrevNext();
    initMobileNavigation();
    enhanceScrollRegions();
    initScrollUX();
});