import {StrictMode, useEffect, useState, type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {HushhTheme} from "../src";
import {EXAMPLES, type Example} from "./examples";
import {StatusBar} from "./live";

const GROUPS = ["Live · SDK", "Payments", "Identity", "Utilities"] as const;

/** Tiny highlighter for the snippets: comments, strings, tags, attributes. */
function highlight(code: string): ReactNode[] {
  const re = /(\/\/[^\n]*)|("[^"\n]*"|`[^`]*`)|(<\/?[A-Za-z][\w.]*)|(\b[a-zA-Z-]+(?==))|(\b(?:import|from|export|function|return|const|async|await)\b)/g;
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

function CodeBlock({code}: {code: string}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="g-code-wrap">
      <button
        className="g-copy"
        onClick={async () => {
          await navigator.clipboard?.writeText(code).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="g-code">
        <code>{highlight(code)}</code>
      </pre>
    </div>
  );
}

function ExampleBlock({ex, n}: {ex: Example; n: number}) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [lang, setLang] = useState<"react" | "html">("react");

  return (
    <section id={ex.id} className="g-example">
      <header className="g-example-head">
        <div>
          <p className="g-eyebrow-sm">
            {String(n).padStart(2, "0")} · {ex.group}
          </p>
          <h2>{ex.title}</h2>
          <p className="g-desc">{ex.description}</p>
        </div>
        <span className="g-tag">&lt;{ex.tag}/&gt;</span>
      </header>

      <div className="g-tabs" role="tablist">
        {(["preview", "code"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className="g-tab" onClick={() => setTab(t)}>
            {t === "preview" ? "Preview" : "Code"}
          </button>
        ))}
      </div>

      {tab === "preview" ? (
        <div className="g-canvas" role="tabpanel">
          <div className="g-stage">
            <HushhTheme>{ex.render()}</HushhTheme>
          </div>
          {ex.hint ? <p className="g-hint">{ex.hint}</p> : null}
        </div>
      ) : (
        <div className="g-codepanel" role="tabpanel">
          {ex.html ? (
            <div className="g-langs">
              <button aria-pressed={lang === "react"} onClick={() => setLang("react")}>
                React
              </button>
              <button aria-pressed={lang === "html"} onClick={() => setLang("html")}>
                HTML · script tag
              </button>
            </div>
          ) : null}
          <CodeBlock code={lang === "html" && ex.html ? ex.html : ex.react} />
        </div>
      )}
    </section>
  );
}

function Gallery() {
  const [active, setActive] = useState(EXAMPLES[0]!.id);

  // Highlight the sidebar entry for the section in view.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      {rootMargin: "-20% 0px -60% 0px"},
    );
    EXAMPLES.forEach((e) => {
      const el = document.getElementById(e.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  let n = 0;
  return (
    <div className="g-layout">
      <aside className="g-side">
        <a className="g-logo" href="#">
          hushh <span>kit</span>
        </a>
        <p className="g-side-sub">Private payment widgets for Midnight apps.</p>
        <nav>
          {GROUPS.map((g) => (
            <div key={g} className="g-nav-group">
              <p className="g-nav-title">{g}</p>
              {EXAMPLES.filter((e) => e.group === g).map((e) => (
                <a key={e.id} href={`#${e.id}`} className="g-nav-link" aria-current={active === e.id ? "true" : undefined}>
                  {e.title}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="g-main">
        <header className="g-intro">
          <p className="g-eyebrow">Hushh kit · components</p>
          <h1>Drop-in private payments.</h1>
          <p>
            Pay by name, request, check out and show identity. Every widget is UI only: actions are callbacks (React) or
            <code> hushh:*</code> events (script tag), so your app decides what happens. The Live section reads real data from Midnight; the rest use sample data.
          </p>
          <CodeBlock code={`npm i @nikku876/hushh-kit`} />
          <StatusBar />
        </header>
        {GROUPS.map((g) =>
          EXAMPLES.filter((e) => e.group === g).map((ex) => <ExampleBlock key={ex.id} ex={ex} n={++n} />),
        )}
        <footer className="g-foot">
          <strong>hushh kit</strong> · send silently.
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
);
