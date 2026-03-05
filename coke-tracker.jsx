import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "coke-tracker-log";
const DAILY_LIMIT = 3;
const ML_PER_CAN = 290;

function getBubbles() {
  return Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: Math.random() * 80 + 10,
    delay: Math.random() * 3,
    duration: 1.5 + Math.random() * 2,
    size: 4 + Math.random() * 8,
  }));
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function groupByDate(log) {
  const groups = {};
  log.forEach((entry) => {
    const key = new Date(entry.time).toDateString();
    if (!groups[key]) groups[key] = [];
    groups[key].push(entry);
  });
  return groups;
}

function CalendarView({ log }) {
  const [viewDate, setViewDate] = useState(new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const countsByDay = {};
  log.forEach((entry) => {
    const d = new Date(entry.time);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const key = d.getDate();
      countsByDay[key] = (countsByDay[key] || 0) + 1;
    }
  });

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const today = new Date();
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const maxCount = Math.max(...Object.values(countsByDay), 1);
  const monthTotal = Object.values(countsByDay).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <button onClick={prevMonth} style={{ background: "none", border: "1px solid #3d1a00", color: "#c0392b", width: 36, height: 36, borderRadius: "6px", cursor: "pointer", fontSize: "18px" }}>‹</button>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "20px", color: "#e8d5c0", letterSpacing: "0.05em" }}>{monthNames[month]}</div>
          <div style={{ fontSize: "11px", color: "#5a3020", fontFamily: "monospace", letterSpacing: "0.15em" }}>{year}</div>
        </div>
        <button onClick={nextMonth} style={{ background: "none", border: "1px solid #3d1a00", color: "#c0392b", width: 36, height: 36, borderRadius: "6px", cursor: "pointer", fontSize: "18px" }}>›</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginBottom: "6px" }}>
        {dayNames.map(d => (
          <div key={d} style={{ textAlign: "center", fontSize: "10px", color: "#5a2510", letterSpacing: "0.08em", fontFamily: "monospace", textTransform: "uppercase", padding: "4px 0" }}>{d}</div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" }}>
        {cells.map((day, i) => {
          const count = day ? (countsByDay[day] || 0) : 0;
          const isToday = day && today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
          const intensity = count > 0 ? 0.25 + (count / maxCount) * 0.75 : 0;
          return (
            <div key={i} style={{
              aspectRatio: "1",
              borderRadius: "6px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: day ? (count > 0 ? `rgba(192, 57, 43, ${intensity})` : "rgba(255,255,255,0.03)") : "transparent",
              border: isToday ? "1px solid #c0392b" : "1px solid transparent",
            }}>
              {day && (
                <>
                  <span style={{ fontSize: "12px", color: count > 0 ? "#f0e6d3" : "#3a1a0a", lineHeight: 1 }}>{day}</span>
                  {count > 0 && (
                    <span style={{ fontSize: "8px", marginTop: "2px", lineHeight: 1 }}>
                      {"🥤".repeat(Math.min(count, 3))}{count > 3 ? `+${count - 3}` : ""}
                    </span>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "16px", justifyContent: "center" }}>
        <span style={{ fontSize: "10px", color: "#5a2510", fontFamily: "monospace" }}>Less</span>
        {[0.1, 0.3, 0.55, 0.75, 1].map((op, i) => (
          <div key={i} style={{ width: 14, height: 14, borderRadius: "3px", background: `rgba(192, 57, 43, ${op})` }} />
        ))}
        <span style={{ fontSize: "10px", color: "#5a2510", fontFamily: "monospace" }}>More</span>
      </div>

      <div style={{ marginTop: "24px", padding: "16px", background: "rgba(0,0,0,0.3)", borderRadius: "10px", border: "1px solid rgba(180,40,20,0.15)" }}>
        <div style={{ fontSize: "10px", letterSpacing: "0.25em", textTransform: "uppercase", color: "#5a2510", fontFamily: "monospace", marginBottom: "12px" }}>
          {monthNames[month]} Summary
        </div>
        <div style={{ display: "flex", gap: "24px" }}>
          {[
            { label: "Total Cans", value: monthTotal },
            { label: "Days Active", value: Object.keys(countsByDay).length },
            { label: "Total ml", value: monthTotal * ML_PER_CAN },
          ].map(s => (
            <div key={s.label}>
              <div style={{ fontSize: "22px", color: "#e8d5c0" }}>{s.value}</div>
              <div style={{ fontSize: "10px", color: "#5a2510", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CokeTracker() {
  const [log, setLog] = useState([]);
  const [bubbles] = useState(getBubbles);
  const [pouring, setPouring] = useState(false);
  const [ripple, setRipple] = useState(false);
  const [activeTab, setActiveTab] = useState("log");
  const [showBackdate, setShowBackdate] = useState(false);
  const [backdateDate, setBackdateDate] = useState("");
  const [backdateCount, setBackdateCount] = useState(1);
  const canRef = useRef(null);

  const todayISO = new Date().toISOString().split("T")[0];

  const addBackdatedCokes = async () => {
    if (!backdateDate) return;
    const entries = Array.from({ length: backdateCount }, (_, i) => ({
      time: new Date(`${backdateDate}T12:0${i}:00`).toISOString(),
      ml: ML_PER_CAN,
      backdated: true,
    }));
    const newLog = [...entries, ...log].sort((a, b) => new Date(b.time) - new Date(a.time));
    setLog(newLog);
    await saveLog(newLog);
    setShowBackdate(false);
    setBackdateDate("");
    setBackdateCount(1);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY);
        if (result?.value) setLog(JSON.parse(result.value));
      } catch {
        // no data yet
      }
    };
    loadData();
  }, []);

  const saveLog = async (newLog) => {
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(newLog));
    } catch (e) {
      console.error("Storage error:", e);
    }
  };

  const today = new Date().toDateString();
  const todayCount = log.filter((e) => new Date(e.time).toDateString() === today).length;
  const totalCans = log.length;
  const totalMl = totalCans * ML_PER_CAN;
  const overLimit = todayCount >= DAILY_LIMIT;

  const addCoke = async () => {
    if (pouring) return;
    setPouring(true);
    setRipple(true);
    setTimeout(() => setRipple(false), 600);
    setTimeout(() => setPouring(false), 800);
    const entry = { time: new Date().toISOString(), ml: ML_PER_CAN };
    const newLog = [entry, ...log];
    setLog(newLog);
    await saveLog(newLog);
  };

  const removeLastEntry = async () => {
    if (log.length === 0) return;
    const newLog = log.slice(1);
    setLog(newLog);
    await saveLog(newLog);
  };

  const grouped = groupByDate(log);
  const days = Object.keys(grouped);

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0d", fontFamily: "'Georgia', 'Times New Roman', serif", color: "#f0e6d3", paddingBottom: "60px" }}>
      <style>{`
        @keyframes float-up {
          0% { transform: translateY(0) scale(1); opacity: 0.7; }
          100% { transform: translateY(-120px) scale(0.3); opacity: 0; }
        }
        @keyframes ripple {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes pour {
          0% { transform: rotate(-30deg); }
          50% { transform: rotate(-55deg); }
          100% { transform: rotate(-30deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .add-btn:hover { transform: scale(1.04); filter: brightness(1.1); }
        .add-btn:active { transform: scale(0.97); }
        .undo-btn:hover { opacity: 1 !important; }
        .log-row:hover { background: rgba(220, 50, 30, 0.08) !important; }
        .tab-btn:hover { color: #e8d5c0 !important; }
      `}</style>

      {/* Hero */}
      <div style={{ position: "relative", background: "linear-gradient(160deg, #1a0000 0%, #2d0a00 40%, #1a0000 100%)", paddingBottom: "50px", overflow: "hidden", borderBottom: "1px solid #3d1a00" }}>
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {bubbles.map((b) => (
            <div key={b.id} style={{ position: "absolute", bottom: "20%", left: `${b.left}%`, width: b.size, height: b.size, borderRadius: "50%", background: "rgba(220, 80, 30, 0.3)", border: "1px solid rgba(220, 80, 30, 0.5)", animation: `float-up ${b.duration}s ${b.delay}s infinite ease-out` }} />
          ))}
        </div>

        <div style={{ position: "relative", textAlign: "center", padding: "48px 24px 0" }}>
          <div style={{ fontSize: "11px", letterSpacing: "0.35em", textTransform: "uppercase", color: "#c0392b", marginBottom: "12px", fontFamily: "monospace" }}>Daily Consumption Log</div>

          <h1 style={{ fontSize: "clamp(36px, 8vw, 72px)", fontWeight: "normal", margin: "0 0 6px", letterSpacing: "-0.02em", background: "linear-gradient(135deg, #e74c3c 0%, #ff6b47 50%, #e74c3c 100%)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite" }}>Coke Tracker</h1>

          <p style={{ color: "#7a4030", fontSize: "14px", letterSpacing: "0.1em", margin: "0 0 40px" }}>Every sip, accounted for</p>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
            <div ref={canRef} onClick={addCoke} className="add-btn" style={{ position: "relative", cursor: "pointer", transition: "transform 0.2s, filter 0.2s", animation: pouring ? "pour 0.8s ease-in-out" : "none", transformOrigin: "bottom center", userSelect: "none" }}>
              {ripple && <div style={{ position: "absolute", inset: -10, borderRadius: "50%", border: "2px solid rgba(231, 76, 60, 0.6)", animation: "ripple 0.6s ease-out forwards", pointerEvents: "none" }} />}
              <svg width="80" height="120" viewBox="0 0 80 120" fill="none">
                <defs>
                  <linearGradient id="canGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#b71c1c" /><stop offset="30%" stopColor="#e53935" /><stop offset="60%" stopColor="#ef5350" /><stop offset="80%" stopColor="#c62828" /><stop offset="100%" stopColor="#8b0000" />
                  </linearGradient>
                  <linearGradient id="topGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9e9e9e" /><stop offset="100%" stopColor="#616161" />
                  </linearGradient>
                </defs>
                <rect x="8" y="14" width="64" height="92" rx="8" fill="url(#canGrad)" />
                <rect x="14" y="14" width="12" height="92" rx="4" fill="rgba(255,255,255,0.12)" />
                <rect x="8" y="35" width="64" height="52" fill="rgba(0,0,0,0.15)" />
                <path d="M8 52 Q25 44 40 52 Q55 60 72 52" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" fill="none"/>
                <path d="M8 62 Q25 54 40 62 Q55 70 72 62" stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none"/>
                <text x="40" y="49" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="serif" opacity="0.9">Coca</text>
                <text x="40" y="64" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="serif" opacity="0.9">Cola</text>
                <ellipse cx="40" cy="14" rx="32" ry="7" fill="url(#topGrad)" />
                <rect x="34" y="6" width="12" height="8" rx="2" fill="#9e9e9e" />
                <rect x="37" y="4" width="6" height="4" rx="1" fill="#bdbdbd" />
                <ellipse cx="40" cy="106" rx="32" ry="6" fill="#7b0000" />
              </svg>
            </div>
            <div style={{ fontSize: "13px", color: overLimit ? "#e74c3c" : "#7a4030", letterSpacing: "0.08em", transition: "color 0.3s" }}>
              {overLimit ? "⚠ Over daily limit!" : "Tap the can to log a Coke"}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: "32px", marginTop: "36px", padding: "20px 24px", background: "rgba(0,0,0,0.3)", borderRadius: "12px", maxWidth: "360px", margin: "36px auto 0", border: "1px solid rgba(180,40,20,0.2)" }}>
            {[
              { label: "Today", value: todayCount, sub: `of ${DAILY_LIMIT} limit` },
              { label: "All Time", value: totalCans, sub: "cans" },
              { label: "Total", value: (totalMl / 1000).toFixed(2) + "L", sub: "consumed" },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: "clamp(22px, 5vw, 32px)", color: s.label === "Today" && overLimit ? "#e74c3c" : "#e8d5c0", fontWeight: "normal", letterSpacing: "-0.02em", transition: "color 0.3s" }}>{s.value}</div>
                <div style={{ fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#5a3020", marginTop: "2px" }}>{s.label}</div>
                <div style={{ fontSize: "10px", color: "#4a2510", marginTop: "1px" }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Backdate Modal */}
      {showBackdate && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
          <div style={{ background: "#1a0800", border: "1px solid #3d1a00", borderRadius: "14px", padding: "28px 24px", width: "100%", maxWidth: "360px", animation: "fadeIn 0.25s ease" }}>
            <div style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: "#c0392b", fontFamily: "monospace", marginBottom: "20px" }}>Log Past Coke</div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ fontSize: "11px", color: "#5a3020", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "monospace", display: "block", marginBottom: "8px" }}>Date</label>
              <input
                type="date"
                value={backdateDate}
                max={todayISO}
                onChange={e => setBackdateDate(e.target.value)}
                style={{ width: "100%", background: "rgba(0,0,0,0.4)", border: "1px solid #3d1a00", borderRadius: "6px", color: "#e8d5c0", padding: "10px 12px", fontSize: "14px", fontFamily: "monospace", boxSizing: "border-box", colorScheme: "dark" }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{ fontSize: "11px", color: "#5a3020", letterSpacing: "0.15em", textTransform: "uppercase", fontFamily: "monospace", display: "block", marginBottom: "8px" }}>How many cans?</label>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <button onClick={() => setBackdateCount(c => Math.max(1, c - 1))} style={{ background: "rgba(192,57,43,0.2)", border: "1px solid #3d1a00", color: "#e8d5c0", width: 36, height: 36, borderRadius: "6px", cursor: "pointer", fontSize: "18px", lineHeight: 1 }}>−</button>
                <span style={{ fontSize: "24px", color: "#e8d5c0", minWidth: "32px", textAlign: "center" }}>{backdateCount}</span>
                <button onClick={() => setBackdateCount(c => c + 1)} style={{ background: "rgba(192,57,43,0.2)", border: "1px solid #3d1a00", color: "#e8d5c0", width: 36, height: 36, borderRadius: "6px", cursor: "pointer", fontSize: "18px", lineHeight: 1 }}>+</button>
                <span style={{ fontSize: "12px", color: "#5a3020", fontFamily: "monospace" }}>{backdateCount * ML_PER_CAN}ml total</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setShowBackdate(false)} style={{ flex: 1, background: "none", border: "1px solid #3d1a00", color: "#7a4030", padding: "10px", borderRadius: "6px", cursor: "pointer", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace" }}>Cancel</button>
              <button onClick={addBackdatedCokes} disabled={!backdateDate} style={{ flex: 2, background: backdateDate ? "rgba(192,57,43,0.35)" : "rgba(100,30,20,0.2)", border: "1px solid " + (backdateDate ? "rgba(192,57,43,0.5)" : "#2a0a00"), color: backdateDate ? "#e8d5c0" : "#4a2510", padding: "10px", borderRadius: "6px", cursor: backdateDate ? "pointer" : "not-allowed", fontSize: "12px", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace", transition: "all 0.2s" }}>Add {backdateCount} Can{backdateCount !== 1 ? "s" : ""}</button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs + Content */}
      <div style={{ maxWidth: "480px", margin: "32px auto 0", padding: "0 20px" }}>
        <div style={{ display: "flex", gap: "4px", marginBottom: "28px", background: "rgba(0,0,0,0.3)", borderRadius: "8px", padding: "4px", border: "1px solid #1f0a00" }}>
          {[{ id: "log", label: "📋 History" }, { id: "calendar", label: "📅 Calendar" }].map(tab => (
            <button key={tab.id} className="tab-btn" onClick={() => setActiveTab(tab.id)} style={{ flex: 1, padding: "9px", background: activeTab === tab.id ? "rgba(192,57,43,0.3)" : "transparent", border: activeTab === tab.id ? "1px solid rgba(192,57,43,0.4)" : "1px solid transparent", borderRadius: "6px", color: activeTab === tab.id ? "#e8d5c0" : "#5a3020", fontSize: "12px", letterSpacing: "0.1em", cursor: "pointer", transition: "all 0.2s", fontFamily: "monospace" }}>{tab.label}</button>
          ))}
        </div>

        {activeTab === "calendar" ? (
          <CalendarView log={log} />
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div style={{ fontSize: "11px", letterSpacing: "0.3em", textTransform: "uppercase", color: "#c0392b", fontFamily: "monospace" }}>History</div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button onClick={() => setShowBackdate(true)} style={{ background: "rgba(192,57,43,0.15)", border: "1px solid #3d1a00", color: "#c0392b", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontFamily: "monospace" }}>+ Past date</button>
                {log.length > 0 && (
                  <button className="undo-btn" onClick={removeLastEntry} style={{ background: "none", border: "1px solid #3d1a00", color: "#7a4030", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", padding: "5px 12px", borderRadius: "4px", cursor: "pointer", opacity: "0.7", transition: "opacity 0.2s", fontFamily: "monospace" }}>Undo</button>
                )}
              </div>
            </div>

            {log.length === 0 ? (
              <div style={{ textAlign: "center", color: "#3a1a0a", fontSize: "14px", padding: "60px 0", letterSpacing: "0.05em" }}>No Cokes logged yet.<br />Tap the can above to start.</div>
            ) : (
              days.map((dayKey) => (
                <div key={dayKey} style={{ marginBottom: "32px", animation: "fadeIn 0.4s ease" }}>
                  <div style={{ fontSize: "11px", letterSpacing: "0.25em", textTransform: "uppercase", color: "#5a2510", fontFamily: "monospace", marginBottom: "10px", paddingBottom: "6px", borderBottom: "1px solid #1f0a00" }}>
                    {new Date(dayKey).toDateString() === today ? "Today" : formatDate(grouped[dayKey][0].time)}
                    <span style={{ float: "right", color: "#3a1500" }}>{grouped[dayKey].length} can{grouped[dayKey].length !== 1 ? "s" : ""}</span>
                  </div>
                  {grouped[dayKey].map((entry, i) => (
                    <div key={i} className="log-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "6px", marginBottom: "4px", transition: "background 0.2s" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#c0392b", boxShadow: "0 0 6px rgba(192, 57, 43, 0.5)" }} />
                        <span style={{ color: "#c0a090", fontSize: "14px" }}>{ML_PER_CAN}ml</span>
                        {entry.backdated && <span style={{ fontSize: "9px", color: "#5a2510", fontFamily: "monospace", letterSpacing: "0.05em", background: "rgba(90,40,16,0.3)", padding: "2px 5px", borderRadius: "3px" }}>backdated</span>}
                      </div>
                      <span style={{ color: "#5a3020", fontSize: "12px", fontFamily: "monospace" }}>{formatTime(entry.time)}</span>
                    </div>
                  ))}
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
}
