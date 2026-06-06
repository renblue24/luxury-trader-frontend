"use client";

import React, { useState } from "react";
import { Sparkles, Upload, Terminal, LineChart, BrainCircuit } from "lucide-react";
import toast from "react-hot-toast";

export default function AiLabPage() {
  const API_URL = "http://localhost:3024";

  // --- States บอร์ดควบคุมฟีเจอร์ ---
  const [targetPair, setTargetPair] = useState("");
  const [userNotes, setUserNotes] = useState("");
  const [chartBase64, setChartBase64] = useState<string | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>("");

  // ฟังก์ชันส่องแปลงภาพแคปจอเป็น Base64
  const handleChartUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        return alert("ขนาดไฟล์รูปภาพใหญ่เกิน 4MB ครับ กรุณาลดขนาดภาพถ่าย");
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setChartBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // ฟังก์ชันยิงข้อมูลข้ามมิติไปให้หลังบ้านสับโครงสร้างกลยุทธ์
  const handleRequestAiAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chartBase64) return toast.error("กรุณาอัปโหลดรูปภาพแคปกราฟก่อนครับ");

    setIsAnalyzing(true);
    setAiResponse("");
    try {
      const res = await fetch(`${API_URL}/trade-journal/ai-analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: chartBase64,
          pair: targetPair || "Unknown Symbol",
          notes: userNotes
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiResponse(data.analysis);
        toast.success("ปัญญาประดิษฐ์คำนวณกลยุทธ์เสร็จสิ้น!");
      } else {
        toast.error("เซิร์ฟเวอร์ปฏิเสธการประมวลผลสัญญาณ");
      }
    } catch (err) {
      console.error("AI Broadcast Error:", err);
      toast.error("ล้มเหลวในการส่งข้อมูลไปสถานีหลังบ้าน");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-background text-foreground p-4 font-mono select-none antialiased flex flex-col gap-5 transition-colors duration-200">
      
    {/* 🏛️ HEADER LAB */}
    <header className="w-full flex justify-between items-center bg-card-bg p-4 rounded-xl border border-border shadow-xs">
    
    <div className="flex items-center gap-4">
        <div className="p-2.5 bg-background rounded-xl border border-border shadow-3xs text-indigo-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
        <BrainCircuit className="w-5 h-5" />
        </div>

        {/* กลุ่มตัวหนังสือ Title ที่ชิดไอคอน */}
        <div>
        <h1 className="text-lg font-black text-foreground tracking-wide uppercase leading-tight">
            STAYHARD AI LAB
        </h1>
        </div>
    </div>

    {/* ส่วนขวาของ header (เช่น ปุ่มปิดโมดอล หรือตัวจัดการธีม) ถ้ามีให้วางตรงนี้ได้เลย */}
    </header>

      {/* 🧬 MAIN QUANT GRID PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0">
        
        {/* ฝั่งซ้าย: แผงป้อนรูปภาพและ Confluence ข้อมูล (5 Columns) */}
        <div className="lg:col-span-5 bg-card-bg border border-border p-5 rounded-xl flex flex-col justify-between shadow-xs">
          <form onSubmit={handleRequestAiAnalysis} className="space-y-4">
            <div className="border-b border-border/60 pb-2 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-foreground/40" />
              <span className="text-[10px] font-black text-foreground/50 uppercase tracking-widest">INGESTION CHANNELS</span>
            </div>

            {/* ช่องกรอกชื่อสินทรัพย์ */}
            <div>
              <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Asset Symbol / Pair</label>
              <input
                type="text"
                placeholder="e.g., XAUUSD, BTCUSDT"
                className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-bold text-foreground outline-none uppercase tracking-wider"
                value={targetPair}
                onChange={(e) => setTargetPair(e.target.value)}
              />
            </div>

            {/* โซนลากวาง/อัปโหลดภาพแคปกราฟแท่งเทียน */}
            <div className="space-y-1">
              <span className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Snapshot Chart Target</span>
              {chartBase64 ? (
                <div className="relative group rounded-xl overflow-hidden border border-border aspect-video bg-background/50">
                  <img src={chartBase64} alt="Target Chart Ingested" className="w-full h-full object-contain" />
                  <button
                    type="button"
                    onClick={() => setChartBase64(null)}
                    className="absolute inset-0 bg-black/80 flex items-center justify-center text-xs text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity font-bold tracking-widest"
                  >
                    REMOVE SNAPSHOT
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center justify-center bg-background border border-dashed border-border p-8 rounded-xl transition hover:border-foreground/30 text-center text-foreground/40">
                  <Upload className="w-6 h-6 mb-2 text-foreground/20" />
                  <span className="text-[11px] font-black uppercase tracking-wider">DROP OR UPLOAD SNAPSHOT CHART</span>
                  <span className="text-[8px] mt-1 text-foreground/30 block">PNG, JPG (MAX size 4MB)</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleChartUpload} />
                </label>
              )}
            </div>

            {/* ข้อความแนบแนบไอเดียเพิ่มเติม */}
            <div>
              <label className="block text-[9px] font-bold text-foreground/50 uppercase mb-1">Trader Confluences Context</label>
              <textarea
                placeholder="ระบุ TF หรือสิ่งที่คุณสังเกตเห็นเพิ่มเติม เช่น 'ติดต้าน H4 กำลังทำดับเบิ้ลท็อปครับ'..."
                rows={3}
                className="w-full bg-background border border-border p-2.5 rounded-xl text-xs text-foreground outline-none resize-none font-sans"
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
              />
            </div>

            {/* ปุ่มกดยิงส่งคำสั่งคำนวณ */}
            <button
              type="submit"
              disabled={isAnalyzing || !chartBase64}
              className="w-full bg-indigo-600 dark:bg-emerald-500 hover:opacity-90 disabled:opacity-40 text-white dark:text-black text-xs font-black py-3 rounded-xl transition tracking-widest uppercase flex items-center justify-center gap-2 shadow-xs"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isAnalyzing ? "AI Computing Waves..." : "Initialize AI Technical Decode"}</span>
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-border/40 text-[8px] font-bold text-foreground/30 uppercase tracking-widest">
            Module Node: Ingestion Buffer Standby
          </div>
        </div>

        {/* ฝั่งขวา: กล่องแสดงผลลัพธ์คำทำนายวิเคราะห์แนวทางเทรด (7 Columns) */}
        <div className="lg:col-span-7 bg-card-bg border border-border p-5 rounded-xl flex flex-col overflow-hidden shadow-xs">
          <div className="border-b border-border/60 pb-2 flex items-center gap-1.5 shrink-0">
            <LineChart className="w-3.5 h-3.5 text-indigo-500 dark:text-emerald-400" />
            <span className="text-[10px] font-black text-foreground/50 uppercase tracking-widest">STRATEGIC COUNSEL DECODE OUTPUT</span>
          </div>

          <div className="flex-1 overflow-y-auto mt-4 pr-1 custom-scrollbar text-xs leading-relaxed font-sans text-foreground/80 whitespace-pre-line">
            {isAnalyzing ? (
              <div className="h-full flex flex-col items-center justify-center py-20">
                <span className="text-xs font-bold font-mono text-foreground/40 uppercase tracking-widest animate-pulse">
                  📡 BROADCASTING SHOT TO GEMINI COMPUTE UNIT...
                </span>
                <span className="text-[9px] font-mono text-foreground/30 mt-1 block uppercase">กำลังสแกนแท่งเทียน ค้นหาแนวรับ แนวต้าน...</span>
              </div>
            ) : aiResponse ? (
              /* ปริ้นข้อความการวิเคราะห์ออกมาจากโมเดล */
              <div className="bg-background/40 border border-border p-4 rounded-xl prose dark:prose-invert max-w-none">
                {aiResponse}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-24 border border-dashed border-border/60 rounded-xl bg-background/20 font-mono">
                <BrainCircuit className="w-8 h-8 text-foreground/10 mb-2" />
                <span className="text-[11px] font-bold text-foreground/30 uppercase tracking-wider">WAITING FOR CHART STREAM RECORD</span>
                <span className="text-[9px] text-foreground/20 block mt-0.5">อัปโหลดรูปกราฟแล้วกดถอดรหัส ข้อมูลกลกลยุทธ์จาก AI จะแสดงที่นี่</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}