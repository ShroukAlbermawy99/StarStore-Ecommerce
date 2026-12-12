"""Generate interviewer architecture-decision DOCX for StarStore (local only)."""

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "private"
OUT_PATH = OUT_DIR / "StarStore-Interview-Architecture-Decisions.docx"


def set_doc_defaults(doc: Document) -> None:
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")


def add_heading(doc: Document, text: str, level: int = 1) -> None:
    doc.add_heading(text, level=level)


def add_para(doc: Document, text: str, bold: bool = False) -> None:
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    p.paragraph_format.space_after = Pt(8)


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        doc.add_paragraph(item, style="List Bullet")


def decision(
    doc: Document,
    title: str,
    context: str,
    choice: str,
    why: str,
    rejected: list[tuple[str, str]],
    tradeoff: str,
) -> None:
    add_heading(doc, title, 2)
    add_para(doc, "Context", bold=True)
    add_para(doc, context)
    add_para(doc, "Choice", bold=True)
    add_para(doc, choice)
    add_para(doc, "Why this method", bold=True)
    add_para(doc, why)
    add_para(doc, "Alternatives considered (and rejected)", bold=True)
    for name, reason in rejected:
        doc.add_paragraph(f"{name}: {reason}", style="List Bullet")
    add_para(doc, "Trade-off / production note", bold=True)
    add_para(doc, tradeoff)


def build() -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    doc = Document()
    set_doc_defaults(doc)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run("StarStore — Architecture & Design Decision Guide")
    run.bold = True
    run.font.size = Pt(22)
    run.font.color.rgb = RGBColor(0x18, 0x16, 0x36)

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    s = sub.add_run(
        "Interview briefing document\n"
        "Explains why each major technical choice was made instead of common alternatives\n"
        "Private — not intended for GitHub publication"
    )
    s.font.size = Pt(11)
    s.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)

    add_para(
        doc,
        "Purpose: Walk an interviewer through StarStore section by section. "
        "For each decision you will see the context, the chosen approach, why it fits this project, "
        "what was rejected, and what you would change for a production system.",
    )

    add_heading(doc, "1. Product & architecture snapshot", 1)
    add_para(
        doc,
        "StarStore is an Angular 22 kids e-commerce demo with a festival-style landing page, "
        "cart, bank-transfer checkout, role-based order tracking, and a small Express API. "
        "The frontend prioritizes expressive UI and clear UX; the backend proves real request/response "
        "auth, payment validation, and persistence without over-engineering for a portfolio interview.",
    )
    add_bullets(
        doc,
        [
            "Frontend: Angular 22 standalone components, signals, router, HttpClient, Tailwind v4 + scoped CSS",
            "Backend: Express 5, JSON file store under server/data, Bearer token sessions",
            "Checkout: bank transfer only — IBAN MOD-97 validation on client and server, merchant details from API",
            "Demo auth: user@starstore.com / user123 and admin@starstore.com / admin123",
            "Cart stays client-side; orders, sessions, and bank payment records go through the API",
        ],
    )

    add_heading(doc, "2. Core platform decisions", 1)

    decision(
        doc,
        "2.1 Angular 22 standalone + signals (not NgModules / heavy RxJS state)",
        "Need a modern Angular app that is easy to explain in interviews and matches current Angular guidance.",
        "Standalone components everywhere; component/local UI state with signals; services with signals for shared state.",
        "Standalone removes NgModule boilerplate and matches Angular’s current default mental model. "
        "Signals give synchronous, readable UI state updates (cart count, auth user, order lists) without "
        "forcing every interaction through Observables. Interviewers can follow data flow: event → service signal → template.",
        [
            (
                "NgModules + classic ChangeDetection",
                "More ceremony for a demo; harder to justify when standalone is the platform default.",
            ),
            (
                "NgRx / global Redux store",
                "Excellent for large teams and complex async graphs, but disproportionate for cart/auth/orders of this size; "
                "adds actions/reducers/effects that distract from UI craft and API design.",
            ),
            (
                "BehaviorSubject everywhere",
                "Works, but signals are simpler for derived values (computed counts/totals) and pair naturally with zoneless-friendly Angular.",
            ),
        ],
        "In production with many remote streams, keep signals at the edge and use RxJS (or resource APIs) for HTTP pipelines, "
        "or introduce a store only when cross-feature complexity appears.",
    )

    decision(
        doc,
        "2.2 Feature components + thin pages (not one giant AppComponent)",
        "Landing page has many visually distinct sections (hero, catalog, movies, keepsakes, ring carousel, features).",
        "Home page composes section components; each section owns template + scoped CSS + local behavior.",
        "Composition keeps files reviewable, lets CSS stay scoped, and mirrors how product teams ship UI by feature. "
        "Pages (home/cart/pay/orders/login) orchestrate routes; services own business rules.",
        [
            (
                "Monolithic template in AppComponent",
                "Unmaintainable CSS/HTML; poor reuse; harder interview narrative about boundaries.",
            ),
            (
                "Micro-frontends",
                "Overkill for one demo app; deployment and shared-design complexity without team scale.",
            ),
        ],
        "At scale, lazy-load heavier routes/sections and extract a shared UI library for buttons/tokens.",
    )

    decision(
        doc,
        "2.3 Design tokens in styles.css + Tailwind utilities (not a full component library)",
        "Need a cohesive kids-festival look (indigo/coral/amber) across many sections without fighting Angular scoped CSS.",
        "CSS variables (--ss-*) for brand tokens; shared .ss-buy-btn / .ss-cart-btn; Tailwind for layout utility classes; "
        "scoped CSS for section-specific motion and composition.",
        "Tokens guarantee color/radius consistency. Shared action-row buttons keep Buy/Cart identical everywhere "
        "(including light vs dark surfaces via .ss-action-row--on-light). Tailwind speeds layout without replacing expressive section CSS.",
        [
            (
                "Material / Angular CDK UI kit as the visual system",
                "Fights the custom festival brand; generic look; heavier dependency footprint.",
            ),
            (
                "Tailwind-only with no shared button classes",
                "Duplicated utility soup across templates; inconsistent CTAs.",
            ),
            (
                "CSS-in-JS",
                "Not idiomatic for Angular templates; weaker story for this stack.",
            ),
        ],
        "Production would add a documented design system (Storybook) and stricter token usage linting.",
    )

    add_heading(doc, "3. Auth, cart, orders, and API", 1)

    decision(
        doc,
        "3.1 Express JSON API (not frontend-only localStorage for everything)",
        "Earlier versions stored auth/orders only in localStorage. Interviewers expect a real client↔server boundary.",
        "Express API for login/session, order create/list, admin status updates; Angular HttpClient + /api proxy in dev.",
        "Demonstrates HTTP contracts, auth headers, role filtering on the server, and persistence that survives browser clears. "
        "JSON files keep ops zero-cost for a portfolio (no Docker/Postgres required to run the demo).",
        [
            (
                "Keep everything in localStorage",
                "Fine for a pure UI prototype, but weak for discussing security boundaries and multi-user admin flows.",
            ),
            (
                "NestJS + TypeORM + Postgres",
                "Strong production stack, but slower to set up/explain; heavier for reviewers cloning the repo.",
            ),
            (
                "Firebase / Supabase BaaS",
                "Valid, but hides server logic you want to discuss (middleware, role checks, status transitions).",
            ),
        ],
        "Production: replace JSON files with a real DB, hashed passwords, JWT/refresh rotation, rate limits, and HTTPS-only cookies or hardened tokens.",
    )

    decision(
        doc,
        "3.2 Bearer token sessions in server/data/sessions.json (not JWT-only, not cookies yet)",
        "Need simple authenticated calls from a SPA without cookie CORS complexity in local demo.",
        "Login returns a random UUID token stored server-side and in localStorage; Authorization: Bearer on API calls.",
        "Server-side sessions are easy to revoke on logout and easy to explain. UUID tokens avoid rolling custom JWT crypto incorrectly in a demo.",
        [
            (
                "Unsigned JWT with secrets in the client",
                "Dangerous teaching moment; easy to get wrong.",
            ),
            (
                "HttpOnly cookie sessions immediately",
                "Better for XSS resistance, but needs careful CSRF/CORS setup; more moving parts for local Angular proxy demos.",
            ),
            (
                "OAuth / social login",
                "Out of scope for the interview narrative; distracts from store domain logic.",
            ),
        ],
        "Production preference: HttpOnly Secure SameSite cookies + server sessions or short-lived JWT + refresh, password hashing (argon2/bcrypt), lockouts.",
    )

    decision(
        doc,
        "3.3 Cart in localStorage; orders on the API",
        "Cart changes are frequent and UI-latency sensitive; orders are the durable business record.",
        "CartService persists lines locally; bank checkout POSTs /api/orders with bankPayment, then clears cart when mode is cart.",
        "Keeps browsing snappy offline-ish and avoids writing every +1 qty to the server. The durable truth (orders, status, bank reference) "
        "is server-owned, which matches how many storefronts separate anonymous cart UX from authenticated checkout.",
        [
            (
                "Server cart for every click",
                "More correct for multi-device sync, but adds latency/auth requirements before browse converts.",
            ),
            (
                "Orders only in localStorage",
                "Admin cannot truly manage shared state; weak multi-user story.",
            ),
        ],
        "Production: guest cart → merge on login; server cart optional after auth; inventory reservation at checkout.",
    )

    decision(
        doc,
        "3.4 authGuard on /pay and /orders (not hiding buttons only)",
        "Sensitive flows must not be reachable by URL alone.",
        "CanActivateFn authGuard redirects unauthenticated users to /login?returnUrl=…",
        "Route guards are the Angular-standard enforcement point. returnUrl preserves intent after login (buy → pay).",
        [
            (
                "UI-only hiding of links",
                "Trivial to bypass by typing /pay; fails a basic security interview question.",
            ),
            (
                "Server-rendered auth only",
                "Not applicable to this SPA architecture without SSR investment.",
            ),
        ],
        "Always pair client guards with server 401/403 checks (already required on API routes).",
    )

    decision(
        doc,
        "3.5 Role-based order visibility & status machine on the server",
        "Need a clear admin vs user story for interviews.",
        "Users see own orders; admins see all; status flow placed → packing → shipped → delivered with set/advance endpoints.",
        "Business rules live on the server so clients cannot escalate privileges by editing localStorage. "
        "A small explicit status flow is easier to test and explain than free-form strings.",
        [
            (
                "Client-only role checks",
                "Forgeable; fails trust-boundary discussion.",
            ),
            (
                "Generic workflow engine",
                "Too heavy for four statuses.",
            ),
        ],
        "Production: audit log, idempotent updates, notifications, and permission claims richer than a string role.",
    )

    decision(
        doc,
        "3.6 Bank-transfer-only checkout with shared IBAN validation (not card / PayPal / Apple Pay UI)",
        "Need a payment story that is real enough to validate and persist, without PCI or third-party SDKs.",
        "Single pay method: bank. Frontend loads merchant details from GET /api/payments/bank; payer submits account holder, "
        "bank name, and IBAN. Client and server both run ISO 13616 MOD-97 checks (bank.util.ts / server/bank.js). "
        "Orders reject non-bank payMethod; successful orders store masked IBAN + paymentReference.",
        "One clear rails path is easier to explain than fake multi-wallet buttons. Shared checksum logic proves the client "
        "is not the authority—the API re-validates. Masking + reference shows how you’d reconcile a real transfer later.",
        [
            (
                "Multi-method demo UI (card / PayPal / Apple Pay)",
                "Looks complete but teaches nothing about validation contracts; invites ‘where is Stripe?’ without answering it.",
            ),
            (
                "Stripe / Adyen test keys in the repo",
                "Key leakage risk and setup friction; not required to prove Angular↔Express design skills here.",
            ),
            (
                "Trust client-only ‘paid’ flag",
                "Fails any serious payment interview question; server must own acceptance rules.",
            ),
        ],
        "Production: real bank/open-banking or PSP webhooks, never mark paid until settlement confirmation; store full IBAN encrypted at rest if required.",
    )

    add_heading(doc, "4. Storefront UX & motion decisions", 1)

    decision(
        doc,
        "4.1 Bidirectional scroll reveal for the whole session (not one-shot enter-only)",
        "Want section/title motion while scrolling down and up, with exit animations that keep working after first paint—not only at the beginning.",
        "ssReveal marks wrappers; HomePageComponent afterNextRender syncs visibility on scroll/resize (rAF-throttled): "
        "add .ss-reveal--in in view, remove it when leaving. data-scroll=up|down parks the hidden transform so re-entry "
        "comes from above when scrolling up. CSS transitions handle enter/exit; prefers-reduced-motion forces visible.",
        "One-shot ‘add class and never remove’ felt broken once users scrolled back. Continuous toggle matches the requested "
        "session-long storytelling. A plain getBoundingClientRect listener stayed more reliable here than view() timelines "
        "or a heavy motion library.",
        [
            (
                "Enter-once IntersectionObserver",
                "Cheaper, but no exit / no scroll-up re-entry—exactly what product feedback asked to fix.",
            ),
            (
                "AOS / GSAP ScrollTrigger",
                "Powerful, but adds dependency weight and another API to defend for a portfolio demo.",
            ),
            (
                "CSS-only view() timelines",
                "Elegant where fully supported; here it did not produce reliable opacity progression in the tested environment.",
            ),
        ],
        "Production: IntersectionObserver with rootMargin, optional once-flag per brand rules, and reduced-motion tests.",
    )

    decision(
        doc,
        "4.2 Movie duo exit→enter swap + one-time first-load entrance (not continuous auto-swap)",
        "Need a memorable double-feature moment without feeling like a noisy carousel.",
        "Panels start in enter phase once on load; center circle triggers exit then enter for the next pair; timers cleaned on destroy.",
        "Matches the product metaphor (‘two movies sliding in’). Continuous auto-swap was tried and rejected by product feedback—"
        "users wanted a single entrance, then manual control.",
        [
            (
                "CSS-only carousel with autoplay",
                "Less expressive dual-side choreography; harder to pause cleanly mid-exit.",
            ),
            (
                "Always-on auto rotation",
                "Distracting; fights ‘click the circle’ affordance.",
            ),
        ],
        "Production: pause when offscreen; respect reduced motion; consider video posters progressive loading.",
    )

    decision(
        doc,
        "4.3 Toy collection as a 3D CSS ring (not flat dual marquees / Three.js)",
        "Reference motion/gallery ‘RING’ effect: cards on a cylinder, center facing camera, sides rotate away.",
        "Pure CSS 3D: perspective on stage, preserve-3d orbit, each card rotateY(i * step) translateZ(radius), slow infinite rotateY animation; "
        "pause on hover; click opens lightbox; Buy/Cart retained.",
        "CSS 3D is enough for this visual and keeps bundle size small—no WebGL engine. Hover-pause solves clickability on a moving ring. "
        "Radius/card size use clamp() so it scales across viewports.",
        [
            (
                "Flat infinite marquee rows",
                "Previously shipped; readable but not the requested ring depth.",
            ),
            (
                "Three.js / WebGL carousel",
                "Maximum control, but heavier runtime and harder interview ROI for eight product cards.",
            ),
            (
                "Swiper coverflow plugin",
                "Faster to vendor, less ownership of the transform math you may want to explain.",
            ),
        ],
        "Production: pause when offscreen, keyboard controls, focus management, and maybe drag-to-rotate.",
    )

    decision(
        doc,
        "4.4 Shared Buy / Add to cart halves with surface-aware styles",
        "CTAs must stay equal weight and readable on both dark sections and white product cards.",
        "Flex action row with flex:1 halves; default cart = white on dark; .ss-action-row--on-light flips cart to near-black.",
        "Equal halves communicate ‘both actions are first-class.’ Surface variants beat one semi-transparent style that fails contrast audits.",
        [
            (
                "Single ghost button everywhere",
                "Disappears on light cards.",
            ),
            (
                "Icon-only cart",
                "Less obvious for kids/parents audience and demo clarity.",
            ),
        ],
        "Production: design-system Button variants with contrast tests (WCAG).",
    )

    decision(
        doc,
        "4.5 Navbar scroll-to-section with reveal-aware offset (not raw hash / padding hacks alone)",
        "In-page nav must land on real section headings even when scroll-reveal wrappers still have transforms.",
        "Navbar clears pending reveal transforms for the target, measures heading top minus sticky nav height, then window.scrollTo.",
        "Transforms change layout boxes; ignoring them lands users in the wrong place. Measuring after forcing visibility is a concrete debugging story.",
        [
            (
                "CSS scroll-margin only",
                "Helps sticky offset but does not fix transform-shifted getBoundingClientRect before reveal.",
            ),
            (
                "Invisible padding spacer blocks",
                "Pollutes layout and fights responsive spacing.",
            ),
        ],
        "Production: shared scroll utility used by marketing pages; prefer IntersectionObserver-driven active nav states.",
    )

    add_heading(doc, "5. Engineering practices chosen for clarity", 1)

    decision(
        doc,
        "5.1 Dev proxy (/api → :3000) instead of hard-coded absolute URLs",
        "Browser CORS and environment switching during local demo.",
        "angular.json proxyConfig + API_BASE = '/api'.",
        "Same-origin during ng serve avoids CORS friction; production can reverse-proxy or inject environment API URL.",
        [
            ("Hard-coded http://localhost:3000 in services", "Breaks the moment host/port changes; CORS headaches."),
        ],
        "Use Angular environments or runtime config for staging/prod base URLs.",
    )

    decision(
        doc,
        "5.2 File-based .gitignore strategy for portfolio hygiene",
        "Repo must be cloneable without secrets, caches, or private interview notes.",
        "Ignore node_modules, dist, .angular/cache, .env, server/data/*.json, agent folders, and private/*.docx.",
        "Reviewers get source + docs, not machine noise. Runtime order/session JSON is ephemeral demo data.",
        [
            ("Commit node_modules", "Huge diffs, platform breakage."),
            ("Commit interview DOCX", "Private talking points should not be public."),
        ],
        "Add CI to fail on accidental secret commits (gitleaks) in real teams.",
    )

    add_heading(doc, "6. How to present this in an interview (suggested flow)", 1)
    add_bullets(
        doc,
        [
            "Start with the user journey: browse → add to cart / buy → login → bank pay → track order (user) → admin advances status.",
            "Open home and point at composition: each section is a standalone component with a single job.",
            "Show signals in CartService/AuthService and how the navbar badges derive from computed().",
            "Show Network tab: login token; GET /api/payments/bank; POST /api/orders with bankPayment; admin PATCH/advance.",
            "Explain IBAN MOD-97 on both sides and why only bank is accepted (server rejects other payMethod values).",
            "Explain why cart is local but orders are server-backed (latency vs durability).",
            "Demo bidirectional scroll reveals (enter + exit while scrolling up/down) and the 3D ring; name rejected alternatives.",
            "Close with production upgrades: real DB, hashed passwords, HttpOnly cookies, settlement webhooks, tests/CI.",
        ],
    )

    add_heading(doc, "7. Honest limitations (say these yourself)", 1)
    add_bullets(
        doc,
        [
            "Demo passwords are plain text in server code — intentional for local demo speed, unacceptable in production.",
            "JSON file persistence is not concurrent-safe for real traffic.",
            "No automated E2E suite yet; Vitest is wired as the unit runner.",
            "Some media is demo/CDN stock; licensing must be cleaned for commercial use.",
            "Bank checkout validates and records a transfer intent; it does not move real money or wait for settlement webhooks.",
        ],
    )

    add_heading(doc, "8. File map for quick navigation during Q&A", 1)
    add_bullets(
        doc,
        [
            "src/app/app.routes.ts — routes + authGuard",
            "src/app/services/auth.service.ts / order.service.ts / cart.service.ts / buy.service.ts / bank.util.ts — client domain",
            "server/index.js + server/store.js + server/bank.js — API, persistence, IBAN helpers",
            "src/app/pages/checkout/* — bank-only pay UI",
            "src/app/pages/home/home.page.* — composition + session-long scroll reveal orchestration",
            "src/app/components/toy-marquee/* — 3D ring",
            "src/app/components/movie-duo/* — dual panel entrance/swap",
            "src/styles.css — tokens + shared CTAs + reveal CSS",
            "proxy.conf.json — local API proxy",
            "private/StarStore-Interview-Architecture-Decisions.docx — this briefing (gitignored)",
        ],
    )

    footer = doc.add_paragraph()
    footer.add_run(
        "\nDocument status: private interview aid for StarStore. "
        "Do not commit to a public GitHub repository."
    ).italic = True

    doc.save(OUT_PATH)
    return OUT_PATH


if __name__ == "__main__":
    path = build()
    print(path)
