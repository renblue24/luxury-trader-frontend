"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, LineChart, ArrowLeft } from "lucide-react";

interface TradeLog {
  id: number;
  pair: string;
  result: "WIN" | "LOSS";
  pnl: number;
  date: string;
  time: string;
  session: string;
  planImg: string | null;
  resultImg: string | null;
  notes: string;
}

export default function TradeJournalPage() {
  // --- 🌗 ระบบสลับธีม ซิงค์ค่าผ่าน next-themes เข้าตัวแปรโกลบอล ---
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // --- Config URL ระบบหลังบ้าน Express ---
  const API_URL = "http://localhost:3024";

  // --- States ข้อมูลรายการและระบบควบคุมหน้าต่างฟอร์ม ---
  const [logs, setLogs] = useState<TradeLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpenFormModal, setIsOpenFormModal] = useState(false);
  const [filterMode, setFilterMode] = useState<"ALL" | "WIN" | "LOSS">("ALL");

  // --- States ระบบ Lightbox ส่องซูมขยายภาพคู่ ---
  const [activeLightboxLog, setActiveLightboxLog] = useState<TradeLog | null>(null);

  // --- States กลุ่มตัวแปรอินพุตฟอร์ม ---
  const [tradePair, setTradePair] = useState("");
  const [tradeResult, setTradeResult] = useState<"WIN" | "LOSS">("WIN");
  const [pnlDollars, setPnlDollars] = useState("");
  const [tradeDate, setTradeDate] = useState(new Date().toISOString().split("T")[0]);
  const [tradeTime, setTradeTime] = useState("");
  const [tradeSession, setTradeSession] = useState("NY");
  const [notes, setNotes] = useState("");

  const [planImage, setPlanImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);

  // 📡 ดึงข้อมูลประวัติเทรดสตรีมจริงจากฐานข้อมูลหลังบ้าน
  const fetchTradeLogs = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${API_URL}/trade-journal`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (err) {
      console.error("Failed to fetch logs from backend:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTradeLogs();
  }, []);

  // 📊 ประมวลผลคำนวณสถิติสดเรียลไทม์
  const stats = useMemo(() => {
    const totalCount = logs.length;
    if (totalCount === 0) return { winRate: 0, netPnL: 0, wins: 0, losses: 0 };

    const wins = logs.filter(l => l.result === "WIN").length;
    const losses = totalCount - wins;
    const winRate = (wins / totalCount) * 100;

    const netPnL = logs.reduce((acc, current) => {
      return current.result === "WIN" ? acc + current.pnl : acc - current.pnl;
    }, 0);

    return { winRate, netPnL, wins, losses };
  }, [logs]);

  // รายการประวัติที่คัดกรองตามหมวดหมู่
  const filteredLogs = useMemo(() => {
    if (filterMode === "ALL") return logs;
    return logs.filter(l => l.result === filterMode);
  }, [logs, filterMode]);

  // ฟังก์ชันแปลงรูปภาพเป็นสตริง Base64
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: "plan" | "result") => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === "plan") setPlanImage(reader.result as string);
        if (type === "result") setResultImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // ⚡ ส่งถ่ายชุดข้อมูลบันทึกยิงเข้าฐานข้อมูล PostgreSQL หลังบ้าน
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tradePair || !pnlDollars) return alert("กรุณากรอกข้อมูลสำคัญให้ครบถ้วน");

    try {
      const payload = {
        pair: tradePair,
        result: tradeResult,
        pnl: parseFloat(pnlDollars),
        date: tradeDate,
        time: tradeTime,
        session: tradeSession,
        planImg: planImage,
        resultImg: resultImage,
        notes: notes,
      };

      const res = await fetch(`${API_URL}/trade-journal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        fetchTradeLogs();
        setTradePair("");
        setPnlDollars("");
        setNotes("");
        setPlanImage(null);
        setResultImage(null);
        setIsOpenFormModal(false);
      } else {
        alert("เกิดข้อผิดพลาดในการบันทึกลงฐานข้อมูลหลังบ้าน");
      }
    } catch (err) {
      console.error("Connection error:", err);
    }
  };

  const ThemeSwitcher = () => {
    if (!mounted) return null;
    return (
      <button
        type="button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="p-2 bg-indigo-600 dark:bg-emerald-500 hover:opacity-90 rounded-xl text-white dark:text-slate-950 transition flex items-center justify-center shadow-xs"
      >
        {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    );
  };

  return (
    /* 📍 จุดสำคัญ: ถอดคลาสสีสุ่มสี Slate เก่าออกทั้งหมด แล้วใช้ตัวแปรตรงตาม CSS Global ของคุณชัดดนัย */
    <div className="w-full min-h-screen bg-background text-foreground p-4 font-mono select-none antialiased flex flex-col gap-5 transition-colors duration-200">
      
    {/* 🏛️ TERMINAL HEADER */}
    <header className="w-full flex flex-col lg:flex-row justify-between items-stretch lg:items-center bg-card-bg p-5 rounded-2xl border border-border gap-4 shadow-xs">
    
        <div className="flex items-center gap-4">
            {/* Box รูปกราฟ */}
            <div className="p-2.5 bg-background rounded-xl border border-border shadow-3xs text-indigo-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <LineChart className="w-5 h-5" />
            </div>

            {/* กลุ่มตัวหนังสือ Title */}
            <div>
            <h1 className="text-lg font-black text-foreground tracking-wide uppercase leading-tight">
                Stayhard Visual Journal
            </h1>
            </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <ThemeSwitcher />
          <button
            onClick={() => setIsOpenFormModal(true)}
            className="bg-indigo-600 dark:bg-emerald-500 hover:opacity-90 text-white dark:text-slate-950 font-black text-[11px] px-4 py-2 rounded-lg transition-all shadow-md active:scale-95 uppercase tracking-wide"
          >
            ➕ Execute Journal Entry
          </button>
        </div>
      </header>

      {/* 🎛️ METRICS PERFORMANCE STATS BAR */}
      <section className="bg-card-bg border border-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center shadow-xs">
        <div className="border-r border-border/60 last:border-0 pr-2">
          <span className="block text-[9px] font-bold text-foreground/50 uppercase">WIN RATE PERFORMANCE</span>
          <span className="text-xl font-black text-foreground tracking-tight">
            {stats.winRate.toFixed(1)}%
          </span>
          <span className="text-[9px] text-foreground/40 block mt-0.5">({stats.wins} Wins / {stats.losses} Losses)</span>
        </div>

        <div className="border-r border-border/60 last:border-0 pr-2">
          <span className="block text-[9px] font-bold text-foreground/50 uppercase">NET PROFIT / LOSS</span>
          <span className={`text-xl font-black tracking-tight ${stats.netPnL >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
            {stats.netPnL >= 0 ? "+" : "-"}${Math.abs(stats.netPnL).toLocaleString()} <span className="text-xs text-foreground/50">USD</span>
          </span>
        </div>

        <div className="border-r border-border/60 last:border-0 pr-2">
          <span className="block text-[9px] font-bold text-foreground/50 uppercase">TOTAL BLOCK RECORDS</span>
          <span className="text-xl font-black text-indigo-600 dark:text-blue-400 tracking-tight">{logs.length} ITEMS</span>
        </div>

        <div>
          <span className="block text-[9px] font-bold text-foreground/50 uppercase mb-1.5">DATA FILTER SYNC</span>
          <div className="grid grid-cols-3 gap-1 bg-background p-1 rounded-lg border border-border">
            {(["ALL", "WIN", "LOSS"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`text-[9px] py-1 font-black rounded transition uppercase ${
                  filterMode === mode 
                    ? "bg-card-bg text-foreground border border-border shadow-3xs" 
                    : "text-foreground/40 hover:text-foreground/60"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 🖼️ ARCHIVE MAIN GRID BOARD (4 อันต่อแถว) */}
      <main className="space-y-4">
        <div className="border-b border-border pb-1.5">
          <h2 className="text-[10px] font-bold text-foreground/50 uppercase tracking-widest">
            📂 ARCHIVE BOARDS // SYNCHRONIZED ({filteredLogs.length} BLOCKS SHOWN)
          </h2>
        </div>

        {isLoading ? (
          <div className="py-20 text-center">
            <span className="text-xs font-bold text-foreground/40 uppercase tracking-widest animate-pulse">
              📡 FETCHING DATA STREAM FROM POSTGRESQL NODE...
            </span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="border border-dashed border-border rounded-xl py-16 text-center bg-card-bg/20">
            <p className="text-[11px] text-foreground/40 font-bold uppercase">No database streams matched current query filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredLogs.map((log) => (
              <div 
                key={log.id} 
                onClick={() => setActiveLightboxLog(log)}
                className={`bg-card-bg border border-border p-3 rounded-xl flex flex-col justify-between transition-all duration-300 hover:scale-[1.01] cursor-pointer shadow-2xs ${
                  log.result === "WIN" 
                    ? "hover:border-emerald-500/40 hover:shadow-emerald-500/[0.04]" 
                    : "hover:border-rose-500/40 hover:shadow-rose-500/[0.04]"
                }`}
              >
                <div className="space-y-1 mb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black tracking-wider text-foreground">{log.pair}</span>
                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${
                      log.result === "WIN" ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-500"
                    }`}>
                      {log.result === "WIN" ? "WIN" : "LOSS"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-[9px] text-foreground/40 font-bold">
                    <span>{log.date}</span>
                    <span className={log.result === "WIN" ? "text-emerald-600" : "text-rose-500"}>
                      {log.result === "WIN" ? "+" : "-"}${log.pnl.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* ส่วนรูปคู่ประกบสัดส่วนมินิมอล */}
                <div className="grid grid-cols-2 gap-1 bg-background p-1 rounded-lg border border-border">
                  <div className="relative aspect-[4/3] bg-foreground/5 rounded overflow-hidden border border-border flex items-center justify-center">
                    {log.planImg ? (
                      <img src={log.planImg} alt="Plan Setup" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[8px] text-foreground/20 font-black">NO PLAN</span>
                    )}
                    <div className="absolute bottom-0 left-0 bg-blue-600/90 dark:bg-blue-500/90 text-white text-[6px] px-1 font-black rounded-tr">PLAN</div>
                  </div>

                  <div className="relative aspect-[4/3] bg-foreground/5 rounded overflow-hidden border border-border flex items-center justify-center">
                    {log.resultImg ? (
                      <img src={log.resultImg} alt="Result Chart" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[8px] text-foreground/20 font-black">NO RES</span>
                    )}
                    <div className="absolute bottom-0 left-0 bg-amber-500/90 text-black text-[6px] px-1 font-black rounded-tr">RESULT</div>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-border/40 flex items-center justify-between text-[8px] font-bold text-foreground/40">
                  <span className="uppercase">🏛️ {log.session} SESSION</span>
                  <span className="truncate max-w-[100px] italic font-sans">{log.notes || "No notes"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 🔍 LIGHTBOX DUAL ZOOM COMPONENT (เปิดดูรูปขยายใหญ่) */}
      {activeLightboxLog && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-card-bg border border-border rounded-2xl w-full max-w-4xl p-6 relative shadow-2xl space-y-4">
            
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-widest text-foreground">{activeLightboxLog.pair}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  activeLightboxLog.result === "WIN" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                }`}>
                  {activeLightboxLog.result === "WIN" ? `🟢 PROFIT +$${activeLightboxLog.pnl}` : `🔴 LOSS -$${activeLightboxLog.pnl}`}
                </span>
                <span className="text-[9px] text-foreground/40 bg-background border border-border px-2 py-0.5 rounded uppercase">
                  ⏱️ {activeLightboxLog.date} @ {activeLightboxLog.time} // {activeLightboxLog.session} SESSION
                </span>
              </div>
              <button 
                type="button" 
                onClick={() => setActiveLightboxLog(null)}
                className="text-xs text-foreground/60 hover:text-foreground bg-background px-3 py-1.5 rounded-lg border border-border transition"
              >
                CLOSE [ESC]
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-blue-500 dark:text-blue-400 block uppercase tracking-wider">🔬 [SLOT A] TRADING SETUP PLAN</span>
                <div className="bg-black/40 border border-border rounded-xl aspect-video overflow-hidden flex items-center justify-center">
                  {activeLightboxLog.planImg ? (
                    <img src={activeLightboxLog.planImg} alt="Big Plan" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-[10px] text-foreground/30">NO CHART CAPTURED</span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 block uppercase tracking-wider">🏁 [SLOT B] FINAL MARKET RESULT</span>
                <div className="bg-black/40 border border-border rounded-xl aspect-video overflow-hidden flex items-center justify-center">
                  {activeLightboxLog.resultImg ? (
                    <img src={activeLightboxLog.resultImg} alt="Big Result" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-[10px] text-foreground/30">NO OUTCOME CAPTURED</span>
                  )}
                </div>
              </div>
            </div>

            {activeLightboxLog.notes && (
              <div className="bg-background border border-border p-3.5 rounded-xl text-xs text-foreground/60 leading-relaxed font-sans">
                <strong className="font-mono text-[9px] tracking-widest text-foreground/40 block mb-1 uppercase">🧠 SYSTEM CONFLUENCE EXPLANATION:</strong>
                {activeLightboxLog.notes}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 📟🏆 INPUT INPUT POPUP MODAL */}
      {isOpenFormModal && (
        <div className="fixed inset-0 bg-black/60 dark:bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-card-bg border border-border p-5 rounded-xl w-full max-w-md text-foreground relative shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-border pb-2">
              <h3 className="text-[10px] font-black text-indigo-600 dark:text-emerald-400 tracking-widest uppercase">
                📟 DATA INGESTION LOG ENTRY
              </h3>
              <button type="button" onClick={() => setIsOpenFormModal(false)} className="text-[10px] font-bold text-foreground/40 hover:text-foreground">
                [X] CLOSE
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Pair / Symbol</label>
                  <input
                    type="text"
                    placeholder="XAUUSD"
                    className="w-full bg-background border border-border p-2 rounded-lg text-xs font-bold text-foreground outline-none uppercase tracking-wider"
                    value={tradePair}
                    onChange={(e) => setTradePair(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Outcome</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTradeResult("WIN")}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${
                        tradeResult === "WIN" ? "bg-emerald-500/20 text-emerald-600 border border-emerald-500/40" : "bg-background text-foreground/40 border border-border"
                      }`}
                    >
                      WIN
                    </button>
                    <button
                      type="button"
                      onClick={() => setTradeResult("LOSS")}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${
                        tradeResult === "LOSS" ? "bg-rose-500/20 text-rose-500 border border-rose-500/40" : "bg-background text-foreground/40 border border-border"
                      }`}
                    >
                      LOSS
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">PnL (USD $)</label>
                  <input
                    type="number"
                    placeholder="100"
                    className="w-full bg-background border border-border p-2 rounded-lg text-xs font-bold text-foreground outline-none"
                    value={pnlDollars}
                    onChange={(e) => setPnlDollars(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Session</label>
                  <select
                    className="w-full bg-background border border-border p-2 rounded-lg text-xs font-bold text-foreground outline-none"
                    value={tradeSession}
                    onChange={(e) => setTradeSession(e.target.value)}
                  >
                    <option value="ASIA">🌏 ASIA</option>
                    <option value="LONDON">🇬🇧 LONDON</option>
                    <option value="NY">🇺🇸 NEW YORK</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Trade Date</label>
                  <input
                    type="date"
                    className="w-full bg-background border border-border p-2 rounded-lg text-xs font-bold text-foreground outline-none"
                    value={tradeDate}
                    onChange={(e) => setTradeDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Trade Time</label>
                  <input
                    type="time"
                    className="w-full bg-background border border-border p-2 rounded-lg text-xs font-bold text-foreground outline-none"
                    value={tradeTime}
                    onChange={(e) => setTradeTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-2.5">
                <div>
                  <span className="block text-[8px] font-bold text-blue-500 dark:text-blue-400 uppercase mb-1">Setup Plan</span>
                  <label className="cursor-pointer block bg-background border border-border text-center p-2 rounded-lg text-[10px] text-foreground/40 font-bold">
                    {planImage ? "✓ PLAN SELECTED" : "📎 UPLOAD FILE"}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageChange(e, "plan")} />
                  </label>
                </div>
                <div>
                  <span className="block text-[8px] font-bold text-amber-600 dark:text-amber-400 uppercase mb-1">Result Out</span>
                  <label className="cursor-pointer block bg-background border border-border text-center p-2 rounded-lg text-[10px] text-foreground/40 font-bold">
                    {resultImage ? "✓ OUTCOME SELECTED" : "📎 UPLOAD FILE"}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageChange(e, "result")} />
                  </label>
                </div>
              </div>

              <div>
                <textarea
                  placeholder="Notes / Confluences..."
                  rows={2}
                  className="w-full bg-background border border-border p-2 rounded-lg text-xs text-foreground outline-none resize-none"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="w-full bg-indigo-600 dark:bg-emerald-500 hover:opacity-90 text-white dark:text-black text-xs font-black py-2.5 rounded-lg transition uppercase tracking-wider shadow-sm">
                ⚡ STREAM TO DATABASE
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}