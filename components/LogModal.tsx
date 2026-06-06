"use client";

import { useState, useEffect } from "react";
import { Compass, Timer, Hash, Workflow, Clock, BookOpen, Wallet, TrendingUp, Dumbbell, Briefcase} from "lucide-react";
import toast from "react-hot-toast";

export default function LogModal({ isOpen, onClose, onSaveSuccess, date, showTime }: any) {
  const [category, setCategory] = useState("work");
  const [type, setType] = useState("income");
  const [baseTitle, setBaseTitle] = useState("");
  const [workoutType, setWorkoutType] = useState("");
  const [workoutDuration, setWorkoutDuration] = useState("");
  const [workoutSets, setWorkoutSets] = useState("");
  const [tradingPair, setTradingPair] = useState("");
  const [tradingPnL, setTradingPnL] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [learnTopic, setLearnTopic] = useState("");
  const [learnDetails, setLearnDetails] = useState("");
  const [learnSource, setLearnSource] = useState("");
  
  // State สำหรับงาน
  const [workTask, setWorkTask] = useState("");
  const [workProgress, setWorkProgress] = useState("0");
  const [projectList, setProjectList] = useState([]);
  const [isNewProject, setIsNewProject] = useState(true);

  // รีเซ็ตค่าเริ่มต้นเมื่อเปิด Modal
  useEffect(() => {
    if (isOpen) {
      setCategory("work");
      setWorkTask("");
      setWorkProgress("0");
      setStartTime(""); // เพิ่มรีเซ็ตเวลา
      setEndTime("");   // เพิ่มรีเซ็ตเวลา
      setIsNewProject(true);
      fetch("http://localhost:3024/projects/active")
        .then(res => res.json())
        .then(data => setProjectList(data))
        .catch(err => console.error("Error fetching projects:", err));
    }
  }, [isOpen]);

  const loadProjectProgress = async (projectName: string) => {
    try {
        const res = await fetch(`http://localhost:3024/projects/latest/${projectName}`);
        const data = await res.json();
        if (data && data.title) {
        // ดึงตัวเลข % ออกจาก title: [WORK]|ชื่องาน|สถานะงานเคลียร์เสร็จสิ้น: 75%
        // ใช้ Regex ค้นหาตัวเลขที่อยู่หน้าเครื่องหมาย %
        const progressMatch = data.title.match(/(\d+)%/);
        if (progressMatch) {
            setWorkProgress(progressMatch[1]); // อัปเดตค่าความคืบหน้าให้ Slider
        }
        }
    } catch (err) {
        console.error("Error loading progress:", err);
        toast.error("ดึงข้อมูลความคืบหน้าไม่สำเร็จ");
    }
    };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let compiledTitle = "";
    let finalAmount = 0;

    // ... (logic ส่วน compiledTitle ของคุณฟิวถูกต้องแล้วครับ)
    if (category === "fitness") compiledTitle = `[FITNESS]|${workoutType}|เวลา: ${workoutDuration} นาที / จำนวน: ${workoutSets} เซ็ต`;
    else if (category === "work") compiledTitle = `[WORK]|${workTask}|สถานะงานเคลียร์เสร็จสิ้น: ${workProgress}%`;
    else if (category === "trade") {
      compiledTitle = `[TRADE]|${tradingPair.toUpperCase()}|ผลลัพธ์: ${type === "income" ? "WIN ✅" : "LOSS ❌"}`;
      finalAmount = tradingPnL ? parseFloat(tradingPnL) : 0;
    } else if (category === "finance") {
      compiledTitle = `[FINANCE]|${baseTitle}|รายละเอียดข้อมูลการจัดสรรเงิน`;
      finalAmount = tradingPnL ? parseFloat(tradingPnL) : 0;
    }
      else if (category === "learn") {
        compiledTitle = `[LEARN]|${learnTopic}|รายละเอียด: ${learnDetails} | แหล่งที่มา: ${learnSource}`;
        finalAmount = 0;
      }

    // สร้าง payload ที่รวมเวลาและ category ไว้แล้ว
    const payload = { 
      title: compiledTitle, 
      amount: finalAmount, 
      type, 
      date,
      category,
      startTime, 
      endTime 
    };

    try {
      // 🔥 แก้ตรงนี้: ส่ง payload เข้าไปใน body โดยตรง
      const res = await fetch("http://localhost:3024/transactions/upsert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload) 
      });
      
      if (res.ok) {
        toast.success("บันทึกกิจกรรมเรียบร้อย");
        onSaveSuccess();
        onClose();
      } else {
        toast.error("บันทึกไม่สำเร็จ");
      }
    } catch (err) {
      console.error("Save error:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-[99999] p-4 animate-in fade-in duration-200">
      <form 
          onSubmit={handleSubmit} 
          className="bg-card-bg border border-border/50 p-7 rounded-3xl w-full max-w-lg max-h-[85vh] overflow-y-auto custom-scrollbar shadow-2xl text-foreground space-y-6"
        >
          
          {/* 1. Header: เรียบหรูด้วยการคุมโทน */}
          <div className="space-y-1 mb-[-2]">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-500" />
              <h3 className="text-xs font-black tracking-widest uppercase">Add Progress Log</h3>
            </div>
          </div>

          {/* 2. Category: ปรับให้เน้นไอคอนชัดๆ และดูไม่แออัด */}
          <div className="space-y-3">
            <label className="text-[9px] font-black uppercase tracking-wider text-foreground/40">Select Category</label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: "work", label: "Work", icon: Briefcase },
                { id: "fitness", label: "Gym", icon: Dumbbell },
                { id: "trade", label: "Trade", icon: TrendingUp },
                { id: "finance", label: "Cash", icon: Wallet },
                { id: "learn", label: "Study", icon: BookOpen },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCategory(item.id);
                      if (["work", "fitness", "learn"].includes(item.id)) setType("income");
                    }}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all duration-300
                      ${isSelected 
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20" 
                        : "bg-background border-border hover:border-foreground/20 text-foreground/60 hover:text-foreground"
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-bold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

        {/* 🔥 ส่วนที่เพิ่ม: โชว์ช่องเวลาถ้า showTime เป็น true */}
        {showTime && (
          <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-2">
            <div className="space-y-1">
              <label className="text-[9px] font-bold uppercase text-foreground/50 flex items-center gap-1"><Clock className="w-3 h-3"/> Start</label>
              <input type="time" onChange={(e) => setStartTime(e.target.value)} className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold outline-none" required />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-bold uppercase text-foreground/50 flex items-center gap-1"><Clock className="w-3 h-3"/> End</label>
              <input type="time" onChange={(e) => setEndTime(e.target.value)} className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold outline-none" required />
            </div>
          </div>
        )}

        {/* 💻 WORK SECTION */}
        {category === "work" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">เลือกงานที่ทำต่อ</label>
              <select 
                className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-bold outline-none mb-1"
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "new") {
                    setIsNewProject(true);
                    setWorkTask("");
                    setWorkProgress("0");
                  } else {
                    setIsNewProject(false);
                    setWorkTask(val);
                    loadProjectProgress(val);
                  }
                }}
              >
                <option value="new">+ เพิ่มงานใหม่ (New Project)</option>
                {projectList.map((p: string) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            {isNewProject && (
              <div className="space-y-1 animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="text-[10px] font-bold uppercase">ชื่องานใหม่</label>
                <input 
                  type="text" 
                  placeholder="กรอกชื่องานใหม่ที่นี่..." 
                  className="w-full bg-background border border-border p-2.5 rounded-xl text-xs outline-none" 
                  value={workTask} 
                  onChange={e => setWorkTask(e.target.value)} 
                  required 
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase flex items-center gap-1">
                <Workflow className="w-3 h-3" /> ความคืบหน้าล่าสุด: {workProgress}%
              </label>
              <input 
                type="range" min="0" max="100" step="5"
                className="w-full h-2 bg-background rounded-lg appearance-none cursor-pointer accent-indigo-600"
                value={workProgress} 
                onChange={e => setWorkProgress(e.target.value)} 
              />
            </div>
          </div>
        )}

        {/* 💪 FITNESS SECTION */}
        {category === "fitness" && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">ท่าออกกำลังกาย / กิจกรรม</label>
              <input type="text" placeholder="กรอกชื่อท่าที่เล่น เช่น วื่ง, วิดพื้น"  className="w-full bg-background border border-border p-2.5 rounded-xl text-xs outline-none" value={workoutType} onChange={e => setWorkoutType(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase flex items-center gap-1"><Timer className="w-3 h-3" /> เวลา (นาที)</label>
                <input type="number" placeholder="ใช้เวลากี่นาที" className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold" value={workoutDuration} onChange={e => setWorkoutDuration(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase flex items-center gap-1"><Hash className="w-3 h-3" /> จำนวนเซ็ต</label>
                <input type="number" placeholder="กี่เซ็ต" className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold" value={workoutSets} onChange={e => setWorkoutSets(e.target.value)} required />
              </div>
            </div>
          </div>
        )}

        {/* 📊 TRADE SECTION */}
        {category === "trade" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 p-1 bg-background rounded-xl border border-border">
              <button type="button" onClick={() => setType("income")} className={`py-1.5 rounded-lg text-xs font-bold transition ${type === "income" ? "bg-card-bg text-emerald-600 shadow-3xs border border-border" : "text-foreground/40"}`}>🟢 WIN</button>
              <button type="button" onClick={() => setType("expense")} className={`py-1.5 rounded-lg text-xs font-bold transition ${type === "expense" ? "bg-card-bg text-rose-500 shadow-3xs border border-border" : "text-foreground/40"}`}>🔴 LOSS</button>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">คู่สินทรัพย์</label>
              <input type="text" placeholder="XAUUSD, BTCUSD"  className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold uppercase" value={tradingPair} onChange={e => setTradingPair(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">กำไร/ขาดทุน (฿)</label>
              <input type="number" placeholder="จำนวนกี่บาท" step="any" className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold" value={tradingPnL} onChange={e => setTradingPnL(e.target.value)} required />
            </div>
          </div>
        )}

        {/* 💰 FINANCE SECTION */}
        {category === "finance" && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 p-1 bg-background rounded-xl border border-border">
              <button type="button" onClick={() => setType("income")} className={`py-1.5 rounded-lg text-xs font-bold transition ${type === "income" ? "bg-card-bg text-emerald-600 shadow-3xs border border-border" : "text-foreground/40"}`}>💰 รายรับ</button>
              <button type="button" onClick={() => setType("expense")} className={`py-1.5 rounded-lg text-xs font-bold transition ${type === "expense" ? "bg-card-bg text-rose-500 shadow-3xs border border-border" : "text-foreground/40"}`}>💸 รายจ่าย</button>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">รายการ</label>
              <input type="text" placeholder="กรอกรายการ..." className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-medium" value={baseTitle} onChange={e => setBaseTitle(e.target.value)} required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">ยอดเงิน (฿)</label>
              <input type="number" placeholder="จำนวนกี่บาท" step="any" className="w-full bg-background border border-border p-2.5 rounded-xl text-xs font-mono font-bold" value={tradingPnL} onChange={e => setTradingPnL(e.target.value)} required />
            </div>
          </div>
        )}

        {/* 📚 LEARN SECTION */}
        {category === "learn" && (
          <div className="space-y-3 animate-in fade-in duration-300">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">หัวข้อที่เรียน (Topic)</label>
              <input 
                type="text" 
                className="w-full bg-background border border-border p-2.5 rounded-xl text-xs outline-none"
                placeholder="เช่น Advanced React Patterns..."
                value={learnTopic}
                onChange={e => setLearnTopic(e.target.value)}
                required 
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">รายละเอียด (Details)</label>
              <textarea 
                className="w-full bg-background border border-border p-2.5 rounded-xl text-xs outline-none h-20 resize-none"
                placeholder="สรุปสั้นๆ ว่าได้ความรู้เรื่องอะไร..."
                value={learnDetails}
                onChange={e => setLearnDetails(e.target.value)}
                required 
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase">แหล่งที่มา (Source)</label>
              <input 
                type="text" 
                className="w-full bg-background border border-border p-2.5 rounded-xl text-xs outline-none"
                placeholder="เช่น Udemy, YouTube, Documentation..."
                value={learnSource}
                onChange={e => setLearnSource(e.target.value)}
                required 
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 bg-background text-foreground/40 py-2.5 rounded-xl text-xs font-bold hover:bg-background/80 transition">CANCEL</button>
          <button type="submit" className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold font-mono uppercase">COMMIT LOG</button>
        </div>
      </form>
    </div>
  );
}