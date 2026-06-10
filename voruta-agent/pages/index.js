import { useState, useRef, useEffect } from "react";
import Head from "next/head";

const AGENTS = [
  { id: "analyst",   label: "Business Analyst",  icon: "◈", color: "#00C9A7", desc: "Rinkos analizė · konkurentai · licencijos" },
  { id: "planner",   label: "Plan Writer",        icon: "◉", color: "#4B9FFF", desc: "Verslo planas · CAPEX · personalas" },
  { id: "finance",   label: "Financial Model",    icon: "◆", color: "#FFB547", desc: "3 metų P&L · atsipirkimas · finansavimas" },
  { id: "validator", label: "Validator",          icon: "◎", color: "#FF6B6B", desc: "Stiprybės · rizikos · verdiktas" },
  { id: "decisionRules", label: "Decision Rulebook", icon: "⬡", color: "#B47BFF", desc: "Sprendimų taisyklės · Dalio principai" },
];

function AgentCard({ agent, status, result }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (status === "done") setOpen(true); }, [status]);

  return (
    <div className={`agent-card ${status}`} style={{ "--agent-color": agent.color }}>
      {status === "running" && <div className="progress-bar" />}
      <div className="agent-header" onClick={() => result && setOpen(o => !o)}>
        <span className="agent-icon">{agent.icon}</span>
        <div className="agent-info">
          <div className="agent-name">{agent.label}</div>
          <div className="agent-desc">{agent.desc}</div>
        </div>
        <div className="agent-status-badge">
          {{ idle: "WAITING", running: "● RUN", done: "✓ DONE", error: "✗ ERR" }[status]}
        </div>
        {result && <span className="expand-icon">{open ? "▲" : "▼"}</span>}
      </div>
      {result && open && (
        <div className="agent-result">
          {result}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [idea, setIdea] = useState("");
  const [running, setRunning] = useState(false);
  const [statuses, setStatuses] = useState({ analyst: "idle", planner: "idle", finance: "idle", validator: "idle", decisionRules: "idle" });
  const [results, setResults] = useState({});
  const [log, setLog] = useState([]);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const logRef = useRef(null);

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [log]);

  const lg = (msg, c = "#555") => setLog(p => [...p, { msg, c, t: new Date().toLocaleTimeString("lt-LT") }]);
  const setSt = (id, s) => setStatuses(p => ({ ...p, [id]: s }));

  const run = async () => {
    if (!idea.trim() || running) return;
    setRunning(true); setDone(false); setError(null); setLog([]); setResults({});
    setStatuses({ analyst: "idle", planner: "idle", finance: "idle", validator: "idle", decisionRules: "idle" });

    const acc = {};

    async function runAgent(id, label, color) {
      lg(`\n${AGENTS.find(a => a.id === id).icon} [${Object.keys(acc).length + 1}/${AGENTS.length}] ${label}...`, color);
      setSt(id, "running");
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: id, idea, previousResults: acc }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`);
      acc[id] = data.result;
      setResults(p => ({ ...p, [id]: data.result }));
      setSt(id, "done");
      lg(`  ✓ Baigta`, color);
      return data.result;
    }

    try {
      lg("▶ Pipeline paleistas", "#00C9A7");
      await runAgent("analyst",   "Business Analyst",  "#00C9A7");
      await runAgent("planner",   "Plan Writer",        "#4B9FFF");
      await runAgent("finance",   "Financial Model",    "#FFB547");
      await runAgent("validator", "Validator",          "#FF6B6B");
      await runAgent("decisionRules", "Decision Rulebook", "#B47BFF");
      lg("\n■ Viskas baigta sėkmingai", "#444");
      setDone(true);
    } catch (err) {
      setError(err.message);
      lg(`\n✗ KLAIDA: ${err.message}`, "#FF6B6B");
      setStatuses(p => { const u = { ...p }; for (const k in u) if (u[k] === "running") u[k] = "error"; return u; });
    } finally {
      setRunning(false);
    }
  };

  const progress = Object.values(statuses).filter(s => s === "done").length;

  return (
    <>
      <Head>
        <title>Business Plan Engine</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap" rel="stylesheet" />
      </Head>

      <div className="app">
        <div className="container">

          <header>
            <div className="header-meta">
              <span className={`status-dot ${running ? "pulse" : ""}`} />
              <span>MULTI-AGENT BUSINESS INTELLIGENCE</span>
            </div>
            <h1>Business Plan<br />Engine</h1>
            <p className="subtitle">Rinkos analizė · Verslo planas · Finansinis modelis · Validacija · Sprendimų taisyklės</p>
            {progress > 0 && (
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${(progress / AGENTS.length) * 100}%` }} />
                <span>{progress}/{AGENTS.length} agentai</span>
              </div>
            )}
          </header>

          <div className="input-section">
            <label>VERSLO IDĖJA / UŽDUOTIS</label>
            <textarea
              value={idea}
              onChange={e => setIdea(e.target.value)}
              disabled={running}
              rows={6}
              placeholder={"Pvz: Noriu pradėti privačios šaudyklos veiklą Vilniuje. Patalpos Motorų g. 2 – didelis plotas nuomai. Reikia įvertinti licencijas, įrangą, darbuotojus, finansinį modelį..."}
            />
            <div className="input-footer">
              <button onClick={run} disabled={running || !idea.trim()} className="run-btn">
                {running ? `▶ VYKDOMA [${progress}/${AGENTS.length}]` : "▶ PALEISTI AGENTUS"}
              </button>
              <span className="char-count">{idea.length} sim.</span>
            </div>
          </div>

          {error && (
            <div className="error-banner">
              <div className="error-label">✗ KLAIDA</div>
              <div className="error-msg">{error}</div>
            </div>
          )}

          <div className="main-grid">
            <div className="agents-col">
              <div className="col-label">AGENTŲ REZULTATAI <span className="hint">// spustelk norėdamas išskleisti</span></div>
              {AGENTS.map(a => <AgentCard key={a.id} agent={a} status={statuses[a.id]} result={results[a.id]} />)}
            </div>

            <div className="log-col">
              <div className="col-label">EXECUTION LOG</div>
              <div className="log-box" ref={logRef}>
                {log.length === 0
                  ? <span className="log-empty">// Laukiama užduoties...</span>
                  : log.map((e, i) => (
                    <div key={i} className="log-line">
                      <span className="log-time">{e.t}</span>
                      <span style={{ color: e.c }}>{e.msg}</span>
                    </div>
                  ))}
                {running && <span className="cursor">█</span>}
              </div>
              {done && <div className="done-banner">✓ Baigta — spustelk agentus rezultatams peržiūrėti</div>}
            </div>
          </div>

        </div>
      </div>

      <style jsx global>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { font-size: 16px; }
        body { background: #070709; color: #c8c8d4; font-family: 'JetBrains Mono', monospace; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }

        .app { min-height: 100vh; padding: 40px 20px; }
        .container { max-width: 1000px; margin: 0 auto; }

        header { margin-bottom: 40px; }
        .header-meta { display: flex; align-items: center; gap: 10px; font-size: 10px; letter-spacing: 0.25em; color: #333; margin-bottom: 12px; }
        .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #00C9A7; }
        .status-dot.pulse { animation: pulse 1s infinite; }
        h1 { font-family: 'Syne', sans-serif; font-size: clamp(32px, 6vw, 54px); font-weight: 800; color: #fff; line-height: 1.05; letter-spacing: -0.03em; margin-bottom: 10px; }
        .subtitle { font-size: 11px; color: #2e2e3a; letter-spacing: 0.1em; margin-bottom: 16px; }
        .progress-track { display: flex; align-items: center; gap: 12px; margin-top: 14px; }
        .progress-track > div { flex: 1; height: 2px; background: #111; border-radius: 1px; }
        .progress-fill { height: 100%; background: #00C9A7; border-radius: 1px; transition: width 0.5s ease; }
        .progress-track > span { font-size: 10px; color: #333; }

        .input-section label { display: block; font-size: 10px; letter-spacing: 0.2em; color: #2e2e3a; margin-bottom: 10px; }
        textarea { width: 100%; background: #0c0c10; border: 1px solid #1a1a22; border-radius: 10px; color: #bbb; padding: 16px; font-family: 'JetBrains Mono', monospace; font-size: 13px; resize: vertical; line-height: 1.7; transition: border-color 0.2s; }
        textarea:focus { outline: none; border-color: #00C9A7; }
        textarea:disabled { opacity: 0.5; }
        .input-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
        .run-btn { padding: 10px 28px; background: transparent; border: 1px solid #00C9A7; border-radius: 6px; color: #00C9A7; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.15em; cursor: pointer; transition: all 0.2s; }
        .run-btn:hover:not(:disabled) { background: #00C9A7; color: #000; }
        .run-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .char-count { font-size: 10px; color: #222; }

        .error-banner { margin: 20px 0; padding: 14px 18px; background: rgba(255,107,107,0.05); border: 1px solid rgba(255,107,107,0.2); border-radius: 8px; }
        .error-label { font-size: 10px; color: #FF6B6B; letter-spacing: 0.1em; margin-bottom: 6px; }
        .error-msg { font-size: 11px; color: rgba(255,107,107,0.7); word-break: break-all; }

        .main-grid { display: grid; grid-template-columns: 3fr 2fr; gap: 16px; margin-top: 28px; }
        @media (max-width: 680px) { .main-grid { grid-template-columns: 1fr; } }
        .col-label { font-size: 10px; letter-spacing: 0.2em; color: #252530; margin-bottom: 12px; }
        .hint { color: #1a1a22; }
        .agents-col { display: flex; flex-direction: column; gap: 10px; }

        .agent-card { border: 1px solid #141418; border-radius: 10px; background: #0a0a0e; position: relative; overflow: hidden; transition: border-color 0.3s; }
        .agent-card.running { border-color: var(--agent-color); background: color-mix(in srgb, var(--agent-color) 4%, #0a0a0e); }
        .agent-card.done { border-color: #1a1a22; }
        .agent-card.error { border-color: rgba(255,107,107,0.3); }
        .progress-bar { position: absolute; top: 0; left: 0; height: 2px; width: 100%; background: linear-gradient(90deg, transparent, var(--agent-color), transparent); animation: shimmer 1.5s infinite; }
        .agent-header { display: flex; align-items: center; gap: 12px; padding: 14px 18px; cursor: pointer; }
        .agent-icon { font-size: 18px; color: #252530; transition: color 0.3s; }
        .agent-card.running .agent-icon, .agent-card.done .agent-icon { color: var(--agent-color); }
        .agent-info { flex: 1; }
        .agent-name { font-size: 11px; font-weight: 500; letter-spacing: 0.1em; color: #2e2e3a; transition: color 0.3s; }
        .agent-card.running .agent-name, .agent-card.done .agent-name { color: #bbb; }
        .agent-desc { font-size: 10px; color: #1e1e28; margin-top: 2px; }
        .agent-status-badge { font-size: 9px; padding: 2px 8px; border-radius: 20px; letter-spacing: 0.1em; background: #111; color: #252530; transition: all 0.3s; }
        .agent-card.running .agent-status-badge { background: color-mix(in srgb, var(--agent-color) 12%, transparent); color: var(--agent-color); }
        .agent-card.done .agent-status-badge { background: color-mix(in srgb, var(--agent-color) 15%, transparent); color: var(--agent-color); }
        .agent-card.error .agent-status-badge { background: rgba(255,107,107,0.1); color: #FF6B6B; }
        .expand-icon { font-size: 9px; color: #2e2e3a; margin-left: 4px; }
        .agent-result { border-top: 1px solid color-mix(in srgb, var(--agent-color) 15%, transparent); padding: 16px 18px; color: #888; font-size: 12px; line-height: 1.8; white-space: pre-wrap; max-height: 400px; overflow-y: auto; }

        .log-box { background: #050507; border: 1px solid #111; border-radius: 10px; padding: 14px; height: 520px; overflow-y: auto; font-size: 11px; line-height: 1.9; }
        .log-empty { color: #1a1a22; }
        .log-line { display: flex; gap: 10px; }
        .log-time { color: #1e1e28; flex-shrink: 0; font-size: 10px; }
        .cursor { color: #222; animation: pulse 1s infinite; display: inline-block; }
        .done-banner { margin-top: 10px; padding: 10px 14px; background: rgba(0,201,167,0.04); border: 1px solid rgba(0,201,167,0.15); border-radius: 6px; font-size: 11px; color: rgba(0,201,167,0.5); }

        @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>
    </>
  );
}
