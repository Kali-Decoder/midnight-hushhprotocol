import {StrictMode, useEffect, useMemo, useRef, useState, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {HushhTheme} from "../src";
import {EXAMPLES, type Example} from "./examples";
import {useStatus} from "./live";
import {GROUPS, KIT_VERSION, LINKS, PROPS, SDK_VERSION, SOON, type Group} from "./site";
import {
  ArrowUpRightIcon,
  BookIcon,
  ChevronRightIcon,
  CloseIcon,
  GithubIcon,
  GlobeIcon,
  LifeBuoyIcon,
  MenuIcon,
  PackageIcon,
  SearchIcon,
  XBrandIcon,
} from "./site-icons";

const GUIDES = [
  {id: "introduction", title: "Introduction"},
  {id: "installation", title: "Installation"},
];

/* ---------------------------------------------------------------- code */

/** Tiny highlighter for the snippets: comments, strings, tags, attributes, keywords. */
function highlight(code: string): ReactNode[] {
  const re = /(\/\/[^\n]*|<!--[\s\S]*?-->)|("[^"\n]*"|`[^`]*`)|(<\/?[A-Za-z][\w.]*)|(\b[a-zA-Z-]+(?==))|(\b(?:import|from|export|function|return|const|async|await|npm|pnpm|cp)\b)/g;
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const cls = m[1] ? "t-com" : m[2] ? "t-str" : m[3] ? "t-tag" : m[4] ? "t-attr" : "t-kw";
    out.push(
      <span key={k++} className={cls}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

function CodeBlock({code, label}: {code: string; label?: string}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="d-code">
      <div className="d-code-bar">
        <span>{label ?? ""}</span>
        <button
          className="d-copy"
          onClick={async () => {
            await navigator.clipboard?.writeText(code).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}

function Tabs<T extends string>({value, options, onChange, label}: {value: T; options: [T, string][]; onChange: (v: T) => void; label: string}) {
  return (
    <div className="d-tabs" role="tablist" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} role="tab" aria-selected={value === v} className="d-tab" onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- sidebar */

function StatusRow() {
  const s = useStatus();
  const state = !s ? "wait" : s.ok ? "ok" : "error";
  return (
    <div className="d-net" title={s && !s.ok ? s.error : undefined}>
      <span className="d-dot" data-state={state} />
      <span className="d-net-text">
        {!s ? "Connecting…" : s.ok ? `Midnight ${s.network} · ${s.names} passports` : "SDK bridge offline"}
      </span>
    </div>
  );
}

function Sidebar({active, open, onNavigate}: {active: string; open: boolean; onNavigate: () => void}) {
  const [q, setQ] = useState("");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && document.activeElement?.tagName !== "INPUT")) {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const match = (t: string) => t.toLowerCase().includes(q.trim().toLowerCase());
  const guides = GUIDES.filter((g) => match(g.title));
  const nothing = q && !guides.length && !EXAMPLES.some((e) => match(e.title)) && !SOON.some((s) => match(s.title));

  return (
    <aside className="d-side" data-open={open}>
      <div className="d-brand">
        <a href="#introduction" className="d-logo" onClick={onNavigate}>
          <span className="d-mark">h</span>
          <span>
            hushh <em>kit</em>
          </span>
        </a>
        <span className="d-ver">v{KIT_VERSION}</span>
      </div>

      <label className="d-search">
        <SearchIcon />
        <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search components" aria-label="Search components" />
        <kbd>⌘K</kbd>
      </label>

      <nav className="d-nav" aria-label="Components">
        {guides.length ? (
          <div className="d-group">
            <p className="d-group-title">Getting started</p>
            {guides.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="d-link" aria-current={active === g.id ? "true" : undefined} onClick={onNavigate}>
                {g.title}
              </a>
            ))}
          </div>
        ) : null}

        {GROUPS.map((group: Group) => {
          const built = EXAMPLES.filter((e) => e.group === group && match(e.title));
          const soon = SOON.filter((s) => s.group === group && match(s.title));
          if (!built.length && !soon.length) return null;
          return (
            <div key={group} className="d-group">
              <p className="d-group-title">
                {group}
                <span>{built.length + soon.length}</span>
              </p>
              {built.map((e) => (
                <a key={e.id} href={`#${e.id}`} className="d-link" aria-current={active === e.id ? "true" : undefined} onClick={onNavigate}>
                  {e.title}
                  {e.group === "Live · SDK" ? (
                    <span className="d-pill" data-tone="live">
                      Live
                    </span>
                  ) : null}
                </a>
              ))}
              {soon.map((s) => (
                <span key={s.title} className="d-link" aria-disabled="true">
                  {s.title}
                  <span className="d-pill">Soon</span>
                </span>
              ))}
            </div>
          );
        })}
        {nothing ? <p className="d-empty">No components match “{q}”.</p> : null}
      </nav>

      <div className="d-side-foot">
        <StatusRow />
        <ul className="d-links">
          <li>
            <a href={LINKS.repo} target="_blank" rel="noreferrer">
              <GithubIcon /> GitHub <ArrowUpRightIcon className="d-ext" />
            </a>
          </li>
          <li>
            <a href={LINKS.sdk} target="_blank" rel="noreferrer">
              <PackageIcon /> SDK on npm <span className="d-meta">v{SDK_VERSION}</span>
            </a>
          </li>
          <li>
            <a href={LINKS.app} target="_blank" rel="noreferrer">
              <GlobeIcon /> Hushh app <ArrowUpRightIcon className="d-ext" />
            </a>
          </li>
          <li>
            <a href={LINKS.midnight} target="_blank" rel="noreferrer">
              <BookIcon /> Midnight docs <ArrowUpRightIcon className="d-ext" />
            </a>
          </li>
          <li>
            <a href={LINKS.x} target="_blank" rel="noreferrer">
              <XBrandIcon /> @hushhprotocol <ArrowUpRightIcon className="d-ext" />
            </a>
          </li>
          <li>
            <a href={LINKS.issues} target="_blank" rel="noreferrer">
              <LifeBuoyIcon /> Support &amp; issues <ArrowUpRightIcon className="d-ext" />
            </a>
          </li>
        </ul>
        <p className="d-legal">MIT · Built on Midnight</p>
      </div>
    </aside>
  );
}

/* ---------------------------------------------------------------- content */

function PropsTable({id}: {id: string}) {
  const rows = PROPS[id];
  if (!rows?.length) return null;
  return (
    <div className="d-props">
      <p className="d-h3">Props</p>
      <div className="d-table-wrap">
        <table>
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, type, def, desc]) => (
              <tr key={name}>
                <td>
                  <code className="d-prop">{name}</code>
                </td>
                <td>{type ? <code>{type}</code> : null}</td>
                <td>{def ? <code className="d-def">{def}</code> : null}</td>
                <td>{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExampleBlock({ex}: {ex: Example}) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [lang, setLang] = useState<"react" | "html">("react");

  return (
    <section id={ex.id} className="d-section">
      <div className="d-section-head">
        <div>
          <p className="d-kicker">{ex.group}</p>
          <h2>{ex.title}</h2>
          <p className="d-lead">{ex.description}</p>
        </div>
        <code className="d-tag">&lt;{ex.tag}/&gt;</code>
      </div>

      <div className="d-tabbar">
        <Tabs
          label="View"
          value={tab}
          onChange={setTab}
          options={[
            ["preview", "Preview"],
            ["code", "Code"],
          ]}
        />
        {tab === "code" && ex.html ? (
          <Tabs
            label="Language"
            value={lang}
            onChange={setLang}
            options={[
              ["react", "React"],
              ["html", "HTML"],
            ]}
          />
        ) : null}
      </div>

      {tab === "preview" ? (
        <div className="d-canvas" role="tabpanel">
          <div className="d-stage">
            <HushhTheme>{ex.render()}</HushhTheme>
          </div>
          {ex.hint ? <p className="d-hint">{ex.hint}</p> : null}
        </div>
      ) : (
        <div role="tabpanel">
          <CodeBlock code={lang === "html" && ex.html ? ex.html : ex.react} label={lang === "html" && ex.html ? "index.html" : "App.tsx"} />
        </div>
      )}

      <PropsTable id={ex.id} />
    </section>
  );
}

function Intro() {
  // The reference sheet has 22 components; SOON lists the ones not built yet.
  const TOTAL = 22;
  const built = TOTAL - SOON.length;
  return (
    <section id="introduction" className="d-intro">
      <p className="d-eyebrow">Hushh kit · components</p>
      <h1>Drop-in private payments for Midnight apps.</h1>
      <p className="d-intro-lead">
        Pay by name, request, check out and show identity, in your own app. Senders stay private, payments go to a passport
        instead of a wallet address, and every widget follows the Hushh design.
      </p>
      <div className="d-cta">
        <a href="#installation" className="d-btn" data-variant="primary">
          Get started
        </a>
        <a href={LINKS.repo} target="_blank" rel="noreferrer" className="d-btn">
          <GithubIcon /> View on GitHub
        </a>
      </div>
      <dl className="d-stats">
        <div>
          <dt>Components</dt>
          <dd>
            {built} <span>of {TOTAL} built</span>
          </dd>
        </div>
        <div>
          <dt>Use with</dt>
          <dd>React · script tag</dd>
        </div>
        <div>
          <dt>SDK</dt>
          <dd>
            v{SDK_VERSION} <span>read-only live</span>
          </dd>
        </div>
        <div>
          <dt>Sender</dt>
          <dd>Always private</dd>
        </div>
      </dl>
    </section>
  );
}

function Installation() {
  const [pm, setPm] = useState<"npm" | "pnpm" | "script">("npm");
  const install =
    pm === "npm"
      ? "npm i @nikku876/hushh-kit"
      : pm === "pnpm"
        ? "pnpm add @nikku876/hushh-kit"
        : `<script src="hushh-kit.js"></script>  <!-- dist/hushh-kit.js -->`;
  return (
    <section id="installation" className="d-section">
      <div className="d-section-head">
        <div>
          <p className="d-kicker">Getting started</p>
          <h2>Installation</h2>
          <p className="d-lead">
            Every widget is UI only. Actions are callbacks in React, or <code>hushh:*</code> events with the script tag, so
            your app decides how a payment happens. Use <code>@nikku876/hushh-sdk</code> to do it on Midnight.
          </p>
        </div>
      </div>
      <ol className="d-steps">
        <li>
          <p className="d-h3">Install</p>
          <div className="d-tabbar">
            <Tabs
              label="Package manager"
              value={pm}
              onChange={setPm}
              options={[
                ["npm", "npm"],
                ["pnpm", "pnpm"],
                ["script", "Script tag"],
              ]}
            />
          </div>
          <CodeBlock code={install} label={pm === "script" ? "index.html" : "Terminal"} />
        </li>
        <li>
          <p className="d-h3">Add a widget</p>
          <CodeBlock
            label="App.tsx"
            code={`import {HushhTheme, TipButton} from "@nikku876/hushh-kit";

export function Support() {
  return (
    <HushhTheme>
      <TipButton to="@nikkudotdev" onTip={(amount) => pay(amount)} />
    </HushhTheme>
  );
}`}
          />
        </li>
        <li>
          <p className="d-h3">Fonts (optional)</p>
          <p className="d-lead">The kit uses Plus Jakarta Sans and Geist Mono when the page loads them, and the system font otherwise.</p>
        </li>
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------------- page */

function Header({active, onMenu}: {active: string; onMenu: () => void}) {
  const ex = EXAMPLES.find((e) => e.id === active);
  const guide = GUIDES.find((g) => g.id === active);
  return (
    <header className="d-top">
      <button className="d-menu" aria-label="Open navigation" onClick={onMenu}>
        <MenuIcon />
      </button>
      <nav className="d-crumbs" aria-label="Breadcrumb">
        <span>Docs</span>
        <ChevronRightIcon />
        <span>{ex ? ex.group : "Getting started"}</span>
        <ChevronRightIcon />
        <strong>{ex?.title ?? guide?.title ?? "Introduction"}</strong>
      </nav>
      <div className="d-top-actions">
        <a href={LINKS.repo} target="_blank" rel="noreferrer" className="d-btn" data-size="sm">
          <GithubIcon /> GitHub
        </a>
        <a href={LINKS.app} target="_blank" rel="noreferrer" className="d-btn" data-size="sm" data-variant="primary">
          Open Hushh <ArrowUpRightIcon />
        </a>
      </div>
    </header>
  );
}

function App() {
  const ids = useMemo(
    () => [...GUIDES.map((g) => g.id), ...GROUPS.flatMap((g) => EXAMPLES.filter((e) => e.group === g).map((e) => e.id))],
    [],
  );
  const [active, setActive] = useState(ids[0]!);
  const [menu, setMenu] = useState(false);

  // Highlight the sidebar entry for the section in view.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      {rootMargin: "-15% 0px -70% 0px"},
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);

  return (
    <div className="d-layout">
      <Sidebar active={active} open={menu} onNavigate={() => setMenu(false)} />
      {menu ? (
        <button className="d-scrim" aria-label="Close navigation" onClick={() => setMenu(false)}>
          <CloseIcon />
        </button>
      ) : null}
      <div className="d-main-col">
        <Header active={active} onMenu={() => setMenu(true)} />
        <main className="d-main">
          <Intro />
          <Installation />
          {GROUPS.flatMap((g) => EXAMPLES.filter((e) => e.group === g)).map((ex) => (
            <ExampleBlock key={ex.id} ex={ex} />
          ))}
          <footer className="d-foot">
            <span>
              <strong>hushh kit</strong> · send silently.
            </span>
            <span>
              <a href={LINKS.issues} target="_blank" rel="noreferrer">
                Report an issue
              </a>
              {" · "}
              <a href={LINKS.repo} target="_blank" rel="noreferrer">
                Source
              </a>
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
