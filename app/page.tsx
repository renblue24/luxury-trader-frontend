"use client";

import { useEffect, useState, useMemo } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import LogModal from "@/components/LogModal";
import { 
  ListChecks,
  Wallet, CreditCard,
  Target, Settings,
  BrainCircuit,
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  LayoutDashboard, 
  Timer, 
  Hash, 
  Workflow, 
  Compass, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  PieChart as PieIcon, 
  TrendingDown, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Award, 
  BookOpen, 
  Sun, 
  Moon,
  Image as ImageIcon,
  ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";

import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  Tooltip 
} from "recharts";

export default function LuxuryTraderJournal() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState("");
  
  const [ledgerFilter, setLedgerFilter] = useState<"month" | "today" | "custom">("today");
  const [customFilterDate, setCustomFilterDate] = useState(new Date().toISOString().split("T")[0]);

  const [aiMissions, setAiMissions] = useState<any[]>([]);
  const [monthlyMissions, setMonthlyMissions] = useState<any[]>([]); 
  const [isGeneratingMission, setIsGeneratingMission] = useState(false);

  const [isMissionHistoryModalOpen, setIsMissionHistoryModalOpen] = useState(false);
  const [selectedHistoryMissions, setSelectedHistoryMissions] = useState<any[]>([]);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // จัดการความคืบหน้าของโปรเจค
  const [currentProjectIndex, setCurrentProjectIndex] = useState(0);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);

  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);

  const [targetIndex, setTargetIndex] = useState(0);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  

  const fetchTransactions = async () => {
    try {
      const currentMonth = month + 1;
      const res = await fetch(`http://localhost:3024/transactions?month=${currentMonth}&year=${year}`);
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (err) {
      console.error("Fetch transactions error:", err);
    }
  };

  const fetchMonthlyMissions = async () => {
    try {
      const currentMonth = month + 1;
      const res = await fetch(`http://localhost:3024/missions?month=${currentMonth}&year=${year}`);
      if (res.ok) {
        const data = await res.json();
        setMonthlyMissions(data);
      }
    } catch (err) {
      console.error("Fetch monthly missions error:", err);
    }
  };

  const fetchDailyMissions = async () => {
    try {
      const res = await fetch("http://localhost:3024/missions/today");
      if (res.ok) {
        const data = await res.json();
        setAiMissions(data);
      }
    } catch (err) {
      console.error("Fetch daily missions error:", err);
    }
  };

  useEffect(() => {
    const checkDailyMissions = async () => {
      try {
        const res = await fetch("http://localhost:3024/missions/today");
        const data = await res.json();
        
        // ถ้าไม่มีภารกิจของวันนี้ (data ว่าง) ให้สั่ง Auto-Generate
        if (!data || data.length === 0) {
          await handleGenerateMissions(); // เรียกฟังก์ชันเดิมที่คุณมีอยู่แล้ว
        } else {
          setAiMissions(data);
        }
      } catch (err) {
        console.error("Error checking daily missions:", err);
      }
    };

    checkDailyMissions();
  }, []);

  const handleGenerateMissions = async () => {
    if (!confirm("ต้องการสุ่มภารกิจใหม่สำหรับวันนี้ใช่ไหม? ข้อมูลเดิมจะถูกลบ!")) return;

    setIsGeneratingMission(true);
    try {
      await fetch("http://localhost:3024/missions/today", { method: "DELETE" });
      const res = await fetch("http://localhost:3024/missions/generate", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setAiMissions(data);
        fetchMonthlyMissions(); 
        toast.success("ภารกิจใหม่พร้อมลุยแล้วครับ!");
      }
    } catch (err) {
      console.error("Generate missions error:", err);
    } finally {
      setIsGeneratingMission(false);
    }
  };

  const handleToggleMission = async (id: number) => {
    try {
      setAiMissions(prev => prev.map(m => m.id === id ? { ...m, completed: !m.completed } : m));
      await fetch(`http://localhost:3024/missions/toggle/${id}`, { method: "PUT" });
      fetchMonthlyMissions(); 
    } catch (err) {
      console.error("Toggle mission error:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchDailyMissions();
    fetchMonthlyMissions();
  }, [currentDate]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNames = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const handleDateClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setSelectedDateStr(dateStr);
    setIsModalOpen(true);
  };

  const handleBadgeClick = (e: React.MouseEvent, dateString: string, missions: any[]) => {
    e.stopPropagation(); 
    setSelectedHistoryDate(dateString);
    setSelectedHistoryMissions(missions);
    setIsMissionHistoryModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("ต้องการลบประวัติกิจกรรมไม้นี้ใช่หรือไม่?")) return;
    try {
      const res = await fetch(`http://localhost:3024/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("ลบข้อมูลประวัติเรียบร้อย");
        fetchTransactions(); 
      }
    } catch (err) {
      console.error(err);
    }
  };

  const parseCompiledTitle = (rawTitle: string) => {
    const parts = rawTitle.split("|");
    const rawTag = parts[0] || "[WORK]";
    return {
      tag: rawTag.replace("[", "").replace("]", "").toLowerCase(),
      mainTitle: parts[1] || rawTitle,
      details: parts[2] || ""
    };
  };

  const getLogTheme = (tag: string) => {
    switch (tag) {
      case "work": return { bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" };
      case "trade": return { bg: "bg-amber-500/10 text-amber-500 border-amber-500/20" };
      case "fitness": return { bg: "bg-rose-500/10 text-rose-500 border-rose-500/20" };
      case "finance": return { bg: "bg-purple-500/10 text-purple-500 border-purple-500/20" };
      case "learn": return { bg: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20" };
      default: return { bg: "bg-blue-500/10 text-blue-500 border-blue-500/20" };
    }
  };

  const totalCount = transactions.length;
  const totalSuccess = transactions.filter(t => {
    const logInfo = parseCompiledTitle(t.title);
    return t.type === "income" || logInfo.tag === "work" || logInfo.tag === "fitness";
  }).length;
  
  const productivityRate = totalCount > 0 ? (totalSuccess / totalCount) * 100 : 0;

// คำนวณรายรับ รายจ่าย และกำไรจากการเทรด แบบรายเดือน
  const { totalFinanceIncome, totalFinanceExpense, totalProfit, totalLoss } = useMemo(() => {
    let income = 0;
    let financeExp = 0;
    let profit = 0;
    let loss = 0;

    // กรองเฉพาะข้อมูลของเดือนและปีที่เลือกใน currentDate
    const filtered = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === month && tDate.getFullYear() === year;
    });

    filtered.forEach(t => {
      const logInfo = parseCompiledTitle(t.title);
      const amountNum = Number(t.amount || 0);

      if (logInfo.tag === "trade") {
        if (t.type === "income") profit += amountNum;
        else if (t.type === "expense") loss += amountNum;
      } else if (logInfo.tag === "finance") {
        if (t.type === "income") income += amountNum;
        else if (t.type === "expense") financeExp += amountNum;
      }
    });

    return { 
      totalFinanceIncome: income, 
      totalFinanceExpense: financeExp, 
      totalProfit: profit,
      totalLoss: loss 
    };
  }, [transactions, month, year]);

  // สรุปยอดรวมสำหรับแสดงผล
  const totalMonthlyIncome = totalFinanceIncome + totalProfit; // รายรับรวม + กำไรเทรด [cite: 85]
  const totalAllExpenses = totalFinanceExpense + totalLoss;    // รายจ่ายรวม + ขาดทุนเทรด [cite: 57]
  
  const filteredLedgerItems = useMemo(() => {
    return [...transactions]
      // 1. เรียงลำดับจากวันที่ล่าสุดไปเก่าสุด
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      // 2. กรองตามเงื่อนไขที่เลือก
      .filter((t) => {
        if (ledgerFilter === "today") return t.date === new Date().toISOString().split("T")[0];
        if (ledgerFilter === "custom") return t.date === customFilterDate;
        return true; // กรณีเป็น "month" ให้แสดงทั้งหมด
      });
  }, [transactions, ledgerFilter, customFilterDate]);

  const getPieChartData = () => {
    return [
      { name: "Trading Profit (กำไร)", value: totalProfit, color: "#00a03b" },
      { name: "Trading Loss (ขาดทุน)", value: totalLoss, color: "#ff0000" },
      { name: "Finance Income (รายรับ)", value: totalFinanceIncome, color: "#2f00ff" },
      { name: "Finance Expense (รายจ่าย)", value: totalFinanceExpense, color: "#e11d48" },
    ].filter(item => item.value > 0);
  };

  const pieChartData = getPieChartData();

  const ThemeSwitcher = () => {
    if (!mounted) return null;
    return (
      <button 
        type="button"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="p-2 bg-indigo-600 rounded-xl text-white hover:opacity-90 transition flex items-center justify-center shadow-xs"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    );
  };

const getLatestProjectLogs = (transactions: any[]) => {
  const workLogs = transactions.filter(t => t.title.startsWith("[WORK]"));
  const latestMap = new Map();

  workLogs.forEach(log => {
    const projectName = log.title.split('|')[1];
    // เก็บเฉพาะตัวล่าสุดของโปรเจกต์นั้นๆ โดยเทียบจากวันที่
    if (!latestMap.has(projectName) || new Date(log.date) > new Date(latestMap.get(projectName).date)) {
      latestMap.set(projectName, log);
    }
  });

  return Array.from(latestMap.values());
};

  const activeProjects = useMemo(() => {
    return getLatestProjectLogs(transactions).filter(p => {
      const progress = p.title.match(/(\d+)%/)?.[1] || "0";
      return parseInt(progress) < 100;
    });
  }, [transactions]);

  const completedProjects = useMemo(() => {
    return getLatestProjectLogs(transactions).filter(p => {
      const progress = p.title.match(/(\d+)%/)?.[1] || "0";
      return parseInt(progress) >= 100;
    });
  }, [transactions]);

    useEffect(() => {
      // เช็คว่ามีโปรเจกต์มากกว่า 1 อันค่อยสไลด์
      if (activeProjects.length > 1) {
        const timer = setInterval(() => {
          setCurrentProjectIndex((prev) => (prev + 1) % activeProjects.length);
        }, 3000); 

        // สำคัญ: ต้องมี return เพื่อล้าง timer เดิมทิ้งทุกครั้งที่ activeProjects เปลี่ยน
        return () => clearInterval(timer);
      }
    }, [activeProjects]);

// 1. ประกาศ State เป้าหมายรายวัน (ที่เราตกลงกันว่าจะใช้รายวันเป็นหลัก)
const [dailyTargetGoal, setDailyTargetGoal] = useState(() => {
  if (typeof window !== "undefined") return Number(localStorage.getItem("dailyTarget")) || 0;
  return 0;
});

// 2. บันทึกลง localStorage
useEffect(() => {
  localStorage.setItem("dailyTarget", dailyTargetGoal.toString());
}, [dailyTargetGoal]);

// 1. ตรวจสอบว่าโค้ดคำนวณกำไรอยู่ด้านบน (ก่อน targets)
const { dailyProfit, monthlyProfit } = useMemo(() => {
  const todayStr = new Date().toISOString().split("T")[0];
  let d = 0, m = 0;
  
  transactions.forEach(t => {
    const logInfo = parseCompiledTitle(t.title);
    if (logInfo.tag === "trade" && t.type === "income") {
      const amount = Number(t.amount || 0);
      if (t.date === todayStr) d += amount;
      m += amount; 
    }
  });
  
  return { dailyProfit: d, monthlyProfit: m };
}, [transactions]);

// 2. คำนวณเป้าหมายจริงตามปฏิทิน
const calculatedTargets = useMemo(() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  // นับวันทำการจริง (จันทร์-ศุกร์) ของเดือนปัจจุบัน
  let tradingDays = 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 1; i <= daysInMonth; i++) {
    const day = new Date(year, month, i).getDay();
    if (day !== 0 && day !== 6) tradingDays++;
  }

  // Daily = ตามที่ตั้งไว้ | Monthly = Daily * จำนวนวันทำการจริง
  return {
    daily: dailyTargetGoal,
    monthly: dailyTargetGoal * (tradingDays || 20)
  };
}, [dailyTargetGoal, currentDate]);

// 3. ปรับ targets ให้เหลือ 2 ตัว (Daily + Monthly)
const targets = useMemo(() => [
  { 
    label: "DAILY TARGET", 
    current: dailyProfit, 
    goal: calculatedTargets.daily, 
    color: "text-indigo-500", 
    bg: "bg-indigo-500" 
  },
  { 
    label: "MONTHLY TARGET", 
    current: monthlyProfit, 
    goal: calculatedTargets.monthly, 
    color: "text-emerald-500", 
    bg: "bg-emerald-500" 
  }
], [dailyProfit, monthlyProfit, calculatedTargets]);

// 4. สไลด์อัตโนมัติ (สลับ 2 ตัว)
useEffect(() => {
  const timer = setInterval(() => {
    setTargetIndex((prev) => (prev + 1) % 2); // วนแค่ 2 ตัว
  }, 3000);
  return () => clearInterval(timer);
}, []);

// 1. เพิ่ม State ในหน้าหลัก
const [popover, setPopover] = useState<{ isOpen: boolean; x: number; y: number; data: any[] }>({
  isOpen: false, x: 0, y: 0, data: []
});

// 2. ฟังก์ชันจัดการการคลิก Tag
const handleTagClick = (e: any, date: string, category: string) => {
  if (e?.stopPropagation) e.stopPropagation();
  
  // กรองเอามาทั้งหมดของวันที่นั้นและหมวดหมู่นั้น
  const items = transactions.filter(t => t.date === date && parseCompiledTitle(t.title).tag === category);
  
  setPopover({
    isOpen: true,
    x: 0, // ไม่ต้องใช้พิกัดแล้ว เพราะเราจะทำ Modal กึ่งกลาง
    y: 0,
    data: items
  });
};

  return (
    /* 📍 ลบชั้นคลาสระบุสีกราวด์คู่หูออก ใช้คลาสเดี่ยวจากไฟล์ครอบ @theme ทันที */
    <div className="w-full min-h-screen bg-background text-foreground p-4 font-sans select-none antialiased flex flex-col gap-6 transition-colors duration-200">
  
      {/* 🏛️ HEADER BAR: Responsive Unified Version */}
      <header className="w-full bg-card-bg p-5 rounded-2xl border border-border shadow-xs transition-all duration-300">
        
        {/* DESKTOP UI */}
        <div className="hidden lg:flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-background rounded-xl border border-border shadow-3xs text-emerald-400">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wide uppercase">Stayhard Private Hub</h1>
              <p className="text-[11px] text-foreground/50 font-mono tracking-wider">CHADDANAI'S private terminal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <div className="flex items-center gap-1 bg-card-bg p-1 rounded-xl border border-border">
              <button onClick={prevMonth} className="p-2 hover:bg-background rounded-lg transition text-foreground/40"><ChevronLeft className="w-4 h-4" /></button>
              <span className="text-xs font-black px-4 uppercase tracking-widest">{monthNames[month]} {year + 543}</span>
              <button onClick={nextMonth} className="p-2 hover:bg-background rounded-lg transition text-foreground/40"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
        </div>

        {/* MOBILE UI */}
        <div className="lg:hidden flex flex-col gap-4">
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-background rounded-xl border border-border shadow-3xs">
                <LayoutDashboard className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-wide uppercase leading-tight">Stayhard Hub</h1>
                <p className="text-[9px] text-foreground/50 font-mono tracking-wider">CHADDANAI'S TERMINAL</p>
              </div>
            </div>
            <ThemeSwitcher />
          </div>
          <div className="flex items-center bg-background p-1 rounded-xl border border-border w-full justify-between">
            <button onClick={prevMonth} className="p-2 hover:bg-card-bg rounded-lg transition text-foreground/40"><ChevronLeft className="w-4 h-4" /></button>
            <span className="text-[10px] font-black uppercase tracking-widest">{monthNames[month]} {year + 543}</span>
            <button onClick={nextMonth} className="p-2 hover:bg-card-bg rounded-lg transition text-foreground/40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>

      </header>
      
      {/* 📊 METRICS CARDS */}
      <div className="grid gap-4 shrink-0">

      <div className="hidden lg:grid grid-cols-4 gap-4">
        {/* 💻 ACTIVE PROJECTS STATUS (สไลด์เฉพาะ Active เท่านั้น) */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-start min-h-[120px]">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Workflow className="w-3.5 h-3.5 text-indigo-500" />
              <p className="text-[10px] font-black text-foreground/50 uppercase tracking-widest">Active Projects</p>
            </div>
            <button 
              onClick={() => setIsCompletedModalOpen(true)}
              className="text-[9px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-1 rounded-md hover:bg-emerald-500/20 transition"
            >
              VIEW DONE ({completedProjects.length})
            </button>
          </div>
          
          <div className="relative overflow-hidden flex-1">
            {activeProjects.length > 0 ? (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                {(() => {
                  const p = activeProjects[currentProjectIndex % activeProjects.length];
                  const name = p.title.split('|')[1];
                  const progress = p.title.match(/(\d+)%/)?.[1] || "0";
                  
                  return (
                    <div className="group">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-bold truncate max-w-[120px]">{name}</span>
                        <span className="text-[10px] font-mono font-black">{progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${progress}%` }} 
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <p className="text-[10px] text-foreground/40 italic font-mono">No active projects found.</p>
            )}
          </div>
        </div>
        {isCompletedModalOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[99999] p-4">
            <div className="bg-card-bg border border-border p-6 rounded-2xl max-w-sm w-full shadow-2xl">
              <div className="flex justify-between items-center mb-4 border-b border-border pb-3">
                <h3 className="text-sm font-black uppercase tracking-widest">// Completed Projects</h3>
                <button onClick={() => setIsCompletedModalOpen(false)} className="text-foreground/40 hover:text-foreground">✕</button>
              </div>
              
              <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
                {completedProjects.length > 0 ? (
                  completedProjects.map((p: any) => {
                    const name = p.title.split('|')[1];
                    return (
                      <div key={p.id} className="p-3 bg-background rounded-xl border border-border flex justify-between items-center">
                        <span className="text-xs font-bold">{name}</span>
                        <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">100%</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-foreground/40 text-center py-4">ยังไม่มีโปรเจกต์ที่เสร็จสิ้น</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 🎯 Trading Target Carousel */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between min-h-[140px]">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <Target className="w-3.5 h-3.5 text-foreground/40" />
              <p className="text-[10px] font-black text-foreground/50 uppercase tracking-widest animate-in fade-in">
                {targets[targetIndex].label}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* จุดสไลด์ */}
              <div className="flex gap-1">
                {targets.map((_, i) => (
                  <div key={i} className={`h-1 w-1 rounded-full ${i === targetIndex ? "bg-foreground" : "bg-foreground/20"}`} />
                ))}
              </div>
              {/* ปุ่มกดเปิดโหมดตั้งค่าเป้าหมาย (ทำเป็นปุ่มเล็กๆ) */}
              <button 
                onClick={() => setIsTargetModalOpen(!isTargetModalOpen)}
                className="text-[9px] hover:text-indigo-500 transition"
              >
                <Settings className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* โหมดตั้งค่า (ปรากฏเมื่อกดปุ่ม Settings) */}
            {isTargetModalOpen ? (
              <div className="animate-in fade-in zoom-in-95 duration-300">
                {/* ส่วนเพิ่มข้อความกำกับ */}
                <div className="mb-3">
                  <p className="text-[10px] font-black uppercase text-foreground tracking-widest">ตั้งค่าเป้าหมาย</p>
                  <p className="text-[9px] text-foreground/50 font-medium">ระบุเป้าหมายกำไรรายวันของคุณ (ระบบจะคำนวณรายเดือนให้เองอัตโนมัติ)</p>
                </div>
                
                <input 
                  type="number"
                  className="w-full bg-background border border-border px-3 py-2 rounded-xl text-xs font-mono font-bold outline-none focus:border-indigo-500 transition"
                  placeholder="ตัวอย่าง: 200"
                  value={dailyTargetGoal === 0 ? "" : dailyTargetGoal}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDailyTargetGoal(val === "" ? 0 : Number(val));
                  }}
                />
              </div>
            ) : (
            /* โหมดแสดงผลปกติ */
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              {mounted ? (
                  <>
                  <h3 className={`text-2xl font-mono font-black ${targets[targetIndex].color}`}>
                    ฿{targets[targetIndex].current.toLocaleString()}
                  </h3>
                  <p className="text-[10px] font-bold text-foreground/40 font-mono">
                    GOAL: ฿{targets[targetIndex].goal.toLocaleString()}
                  </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-black text-foreground">฿0</h3>
                    <p className="text-[10px] font-bold text-foreground/40 font-mono">GOAL: ฿0</p>
                  </>
                )}

              <div className="w-full bg-background h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-700 ${targets[targetIndex].color.replace("text-", "bg-")}`} 
                  style={{ width: `${Math.min((targets[targetIndex].current / (targets[targetIndex].goal || 1)) * 100, 100)}%` }} 
                />
              </div>
            </div>
          )}
        </div>
        
        {/* 💰 รายรับ (Monthly Finance Income) */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1 bg-blue-500/10 rounded-lg text-blue-600">
                <Wallet className="w-3 h-3" />
              </div>
              <p className="text-[10px] font-black text-foreground/50 uppercase tracking-wider">Monthly Income</p>
            </div>
            <h3 className="text-xl font-mono font-black text-blue-600">
              +฿{totalFinanceIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="p-2.5 bg-blue-500/10 text-blue-600 rounded-xl border border-blue-500/20">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* 💸 รายจ่าย (Monthly Finance Expenses) */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1 bg-rose-500/10 rounded-lg text-rose-500">
                <CreditCard className="w-3 h-3" />
              </div>
              <p className="text-[10px] font-black text-foreground/50 uppercase tracking-wider">Monthly Expenses</p>
            </div>
            <h3 className="text-xl font-mono font-black text-rose-500">
              -฿{totalAllExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="p-2.5 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20">
            <ArrowDownRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* สำหรับ Mobile: จัดเรียงใหม่ตามโจทย์ */}
      <div className="lg:hidden grid grid-cols-1 gap-4">
        {/* แถว 1: Active Projects (เต็มความกว้าง) */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs min-h-[120px]">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Workflow className="w-3.5 h-3.5 text-indigo-500" />
                <p className="text-[10px] font-black text-foreground/50 uppercase tracking-widest">Active Projects</p>
              </div>
              <button 
                onClick={() => setIsCompletedModalOpen(true)}
                className="text-[9px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-1 rounded-md hover:bg-emerald-500/20 transition"
              >
                VIEW DONE ({completedProjects.length})
              </button>
            </div>
            
            <div className="relative overflow-hidden flex-1">
              {activeProjects.length > 0 ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                  {(() => {
                    const p = activeProjects[currentProjectIndex % activeProjects.length];
                    const name = p.title.split('|')[1];
                    const progress = p.title.match(/(\d+)%/)?.[1] || "0";
                    
                    return (
                      <div className="group">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-bold truncate max-w-[120px]">{name}</span>
                          <span className="text-[10px] font-mono font-black">{progress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${progress}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <p className="text-[10px] text-foreground/40 italic font-mono">No active projects found.</p>
              )}
            </div>
        </div>

        {/* แถว 2: Trading Target (ซ้าย) + Income/Expenses (ขวาซ้อนกัน) */}
        <div className="grid grid-cols-3 gap-4">
          {/* Trading Target (กินพื้นที่ 2 ใน 3) */}
          <div className="justify-between col-span-2 bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col min-h-[140px]">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-3.5 h-3.5 text-foreground/40" />
                <p className="text-[10px] font-black text-foreground/50 uppercase tracking-widest animate-in fade-in">
                  {targets[targetIndex].label}
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                {/* จุดสไลด์ */}
                <div className="flex gap-1">
                  {targets.map((_, i) => (
                    <div key={i} className={`h-1 w-1 rounded-full ${i === targetIndex ? "bg-foreground" : "bg-foreground/20"}`} />
                  ))}
                </div>
                {/* ปุ่มกดเปิดโหมดตั้งค่าเป้าหมาย (ทำเป็นปุ่มเล็กๆ) */}
                <button 
                  onClick={() => setIsTargetModalOpen(!isTargetModalOpen)}
                  className="text-[9px] hover:text-indigo-500 transition"
                >
                  <Settings className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* โหมดตั้งค่า (ปรากฏเมื่อกดปุ่ม Settings) */}
              {isTargetModalOpen ? (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                  {/* ส่วนเพิ่มข้อความกำกับ */}
                  <div className="mb-3">
                    <p className="text-[10px] font-black uppercase text-foreground tracking-widest">ตั้งค่าเป้าหมาย</p>
                    <p className="text-[9px] text-foreground/50 font-medium">ระบุเป้าหมายกำไรรายวันของคุณ (ระบบจะคำนวณรายเดือนให้เองอัตโนมัติ)</p>
                  </div>
                  
                  <input 
                    type="number"
                    className="w-full bg-background border border-border px-3 py-2 rounded-xl text-xs font-mono font-bold outline-none focus:border-indigo-500 transition"
                    placeholder="ตัวอย่าง: 200"
                    value={dailyTargetGoal === 0 ? "" : dailyTargetGoal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDailyTargetGoal(val === "" ? 0 : Number(val));
                    }}
                  />
                </div>
              ) : (
              /* โหมดแสดงผลปกติ */
              <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                {mounted ? (
                    <>
                    <h3 className={`text-2xl font-mono font-black ${targets[targetIndex].color}`}>
                      ฿{targets[targetIndex].current.toLocaleString()}
                    </h3>
                    <p className="text-[10px] font-bold text-foreground/40 font-mono">
                      GOAL: ฿{targets[targetIndex].goal.toLocaleString()}
                    </p>
                    </>
                  ) : (
                    <>
                      <h3 className="text-xl font-black text-foreground">฿0</h3>
                      <p className="text-[10px] font-bold text-foreground/40 font-mono">GOAL: ฿0</p>
                    </>
                  )}

                <div className="w-full bg-background h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ${targets[targetIndex].color.replace("text-", "bg-")}`} 
                    style={{ width: `${Math.min((targets[targetIndex].current / (targets[targetIndex].goal || 1)) * 100, 100)}%` }} 
                  />
                </div>
              </div>
            )}
          </div>

          {/* Income & Expenses Stack (กินพื้นที่ 1 ใน 3) */}
          <div className="col-span-1 flex flex-col gap-4">
            <div className="bg-card-bg p-3 rounded-xl border border-border shadow-xs flex items-center justify-between flex-1">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="p-0.5 bg-blue-500/10 rounded text-blue-600">
                    <Wallet className="w-2.5 h-2.5" />
                  </div>
                  <p className="text-[8px] font-black text-foreground/50 uppercase tracking-wider">Income</p>
                </div>
                <h3 className="text-[11px] font-mono font-black text-blue-600 truncate">
                  +{totalFinanceIncome.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </h3>
              </div>
            </div>
            <div className="bg-card-bg p-3 rounded-xl border border-border shadow-xs flex items-center justify-between flex-1">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="p-0.5 bg-rose-500/10 rounded text-rose-500">
                    <CreditCard className="w-2.5 h-2.5" />
                  </div>
                  <p className="text-[8px] font-black text-foreground/50 uppercase tracking-wider">Expenses</p>
                </div>
                <h3 className="text-[11px] font-mono font-black text-rose-500 truncate">
                  -{totalAllExpenses.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>

      {/* 🤖 LIVE AI MISSION BOX */}
      <div className="w-full bg-card-bg p-5 rounded-2xl border border-border shadow-xs shrink-0">
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 border-b border-border pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-background rounded-lg border border-border shadow-3xs">
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-xs font-black uppercase tracking-widest">AI Realtime Missions</h3>
        </div>
        
        {/* ปรับปุ่มให้กว้างเต็มหน้าจอบนมือถือเพื่อให้กดง่ายขึ้น */}
        <button
          type="button"
          onClick={handleGenerateMissions}
          disabled={isGeneratingMission}
          className="w-full sm:w-auto text-[10px] justify-center font-mono font-black bg-indigo-600 text-white hover:opacity-90 px-4 py-2 rounded-xl transition-all shadow-3xs disabled:opacity-50 uppercase tracking-wider flex items-center gap-1.5"
        >
          <Sparkles className="w-3 h-3" />
          {isGeneratingMission ? "AI Thinking..." : "Ask AI to Think fresh Missions"}
        </button>
      </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {aiMissions.length === 0 ? (
            <p className="col-span-3 text-center py-4 text-xs font-mono text-foreground/40">กดปุ่ม Ask AI ด้านขวา เพื่อส่งคำสั่งข้ามระบบให้เครื่องยนต์เอไอประมวลผลภารกิจวันนี้สดๆ</p>
          ) : (
            aiMissions.map((mission) => (
              <div
                key={mission.id}
                onClick={() => handleToggleMission(mission.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 select-none bg-background/30 shadow-3xs hover:border-foreground/30 ${
                  mission.completed ? "opacity-50 bg-background/10 border-border" : "border-border"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {mission.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Circle className="w-4 h-4 text-foreground/20" />
                  )}
                </div>
                <div className="flex flex-col">
                  <p className={`text-xs font-bold leading-relaxed transition-all ${
                    mission.completed ? "line-through decoration-red-600 decoration-2 text-foreground/40" : ""
                  }`}>
                    {mission.text}
                  </p>
                  <span className={`text-[9px] font-mono font-extrabold uppercase tracking-wide mt-1.5 border ${
                    mission.category === "dev" ? "bg-blue-500/10 text-blue-500 border-blue-500/20" :
                    mission.category === "trade" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                    mission.category === "learn" ? "bg-cyan-500/10 text-cyan-500 border-cyan-500/20" :
                    "bg-rose-500/10 text-rose-500 border-rose-500/20"
                  }`}>
                    {mission.category}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 🔍 SECTION: ADVANCED ANALYTICS INTERFACE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 shrink-0">
        
        {/* 🧠 AI INSIGHT SUMMARIZER */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between transition-colors duration-200">
          
          <div className="flex flex-col h-full justify-between">
            <div className="flex items-center gap-2 border-b border-border pb-3 mb-3">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-emerald-500" />
              <h3 className="text-xs font-black uppercase tracking-widest text-foreground">
                Smart Replay: AI Insight Summarizer
              </h3>
            </div>

          <div className="flex flex-col items-center justify-center flex-1 py-4 px-2 text-center">
            {aiInsight ? (
              // ส่วนแสดงผลลัพธ์ (จะโชว์เมื่อ AI ส่งคำตอบมาแล้ว)
              <div className="animate-in fade-in duration-500">
                <div className="p-3 bg-indigo-50 dark:bg-emerald-900/20 rounded-2xl border border-indigo-100 dark:border-emerald-800/50 mb-3 text-indigo-600 dark:text-emerald-500 shadow-2xs">
                  <Sparkles className="w-6 h-6 mx-auto" />
                </div>
                <h4 className="text-sm font-black text-foreground uppercase tracking-wider mb-2">
                  AI ANALYSIS REPORT
                </h4>
                <p className="text-xs font-medium text-foreground leading-relaxed mb-4 px-2">
                  {aiInsight}
                </p>
                <button 
                  onClick={() => setAiInsight(null)} // ปุ่มรีเซ็ตเพื่อวิเคราะห์ใหม่
                  className="text-[9px] font-bold text-foreground/40 hover:text-foreground underline uppercase"
                >
                  [Clear Analysis]
                </button>
              </div>
            ) : (
              // ส่วนเริ่มต้น (หน้าจอให้กดปุ่ม)
              <>
                <div className="p-3 bg-background rounded-2xl border border-border mb-3 text-indigo-600 dark:text-emerald-500 shadow-2xs">
                  <BrainCircuit className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-black text-foreground uppercase tracking-wider mb-2">
                  สรุปวินัยรายสัปดาห์
                </h4>
                <p className="text-[10px] font-medium text-foreground/60 leading-relaxed mb-4">
                  ให้ AI วิเคราะห์ความสัมพันธ์ระหว่าง <span className="text-blue-500 font-bold">เทรด</span>, <span className="text-emerald-500 font-bold">ออกกำลังกาย</span> และ <span className="text-purple-500 font-bold">งานเขียนโค้ด</span> เพื่อหาจุดบกพร่องที่ซ่อนอยู่
                </p>
                <button 
                  onClick={async () => {
                    toast.loading('กำลังวิเคราะห์ความสัมพันธ์ข้อมูล 3 มิติ...');
                    
                    try {
                      const response = await fetch('http://localhost:3024/api/analyze-habits', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                      });
                      
                      const data = await response.json();
                      
                      if (data.insight) {
                        setAiInsight(data.insight); // นำข้อความจาก AI ไปวางแทนที่บล็อกเดิม
                        toast.dismiss();
                        toast.success("วิเคราะห์เสร็จสิ้น!");
                      }
                    } catch (error) {
                      toast.dismiss();
                      toast.error("เชื่อมต่อ AI ไม่สำเร็จ");
                    }
                  }}
                  className="w-full max-w-xs bg-indigo-600 dark:bg-emerald-500 text-white dark:text-black font-black text-[10px] py-2.5 px-4 rounded-xl transition-all shadow-xs hover:opacity-90 active:scale-95 uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  <span>RUN AI PATTERN RECOGNITION</span>
                </button>
              </>
            )}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-border flex items-center justify-between px-1">
            <span className="text-[9px] font-mono text-foreground/40 uppercase tracking-widest">Cross-Category Engine: READY</span>
            <span className="text-[10px] font-mono font-black text-indigo-600 dark:text-emerald-500 uppercase">STANDBY</span>
          </div>
        </div>

        {/* 🟢 📊 กราฟวงกลมพาย (Pie Chart) ด้านขวา */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col justify-between">
            <div className="flex items-center gap-2 border-b border-border pb-3 mb-3">
              <PieIcon className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-black uppercase tracking-widest"> Monthly Capital Distribution (Pie Chart)</h3>
            </div>
            
            <div className="w-full h-[200px] mt-2 font-mono text-[10px] flex items-center justify-center">
              {mounted && pieChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="40%" // ปรับ cx ให้สมดุลขึ้น
                      cy="50%"
                      innerRadius={45} // ปรับสัดส่วนรูตรงกลางให้ดูโปรขึ้น
                      outerRadius={70}
                      paddingAngle={8} // เพิ่มช่องว่างระหว่างชิ้นเค้ก
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={1500}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#000', borderRadius: '8px', border: '1px solid #333' }}
                      itemStyle={{ color: '#fff', fontSize: '10px' }}
                    />
                    <Legend 
                      iconType="circle"
                      iconSize={6} 
                      layout="vertical" 
                      verticalAlign="middle" 
                      align="right" 
                      wrapperStyle={{ fontSize: '9px', fontWeight: 'bold' }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12 text-xs font-mono font-bold text-foreground/40 italic">
                  {mounted ? "NO LIQUID FLOW DATA" : "INITIALIZING ENGINE..."}
                </div>
              )}

          </div>
          <div className="mt-2 pt-2 border-t border-border flex items-center justify-between px-1">
            <span className="text-[9px] font-mono text-foreground/40 uppercase tracking-widest">Circular Capital Allocation Map</span>
            <span className="text-[10px] font-mono font-bold text-foreground/40">สัดส่วนกระแสเงินเข้า-ออกสะสม</span>
          </div>
        </div>
      </div>
      
      {/* 📅 GRID LAYOUT MAIN PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[900px] mb-2 overflow-hidden">
        <div className="lg:col-span-2 bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col overflow-hidden">
          <div className="grid grid-cols-7 gap-2 text-center font-bold text-foreground/40 text-[11px] tracking-widest mb-4 shrink-0">
            {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(day => <div key={day}>{day}</div>)}
          </div>
          
          <div className="grid grid-cols-7 gap-2 overflow-y-auto pr-0.5 custom-scrollbar">
            {/* Empty Days */}
            {Array.from({ length: firstDayIndex }).map((_, index) => (
              <div key={`empty-${index}`} className="h-32 bg-background/40 rounded-xl border border-dashed border-border" />
            ))}
            
            {/* Calendar Days */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              
              // ข้อมูลที่จำเป็น
              const dayTrans = transactions.filter(t => t.date === dateString);
              const blockMissions = monthlyMissions.filter(m => m.date === dateString);
              const blockTotal = blockMissions.length;
              const blockCompleted = blockMissions.filter(m => m.completed).length;

              // กรอง Tag ซ้ำ (Unique Tags)
              const uniqueTags = Array.from(new Set(dayTrans.map(t => parseCompiledTitle(t.title).tag)));

              return (
                  <div
                    key={`day-${day}`}
                    onClick={() => handleDateClick(day)}
                    className="h-32 p-2 bg-card-bg border border-border/40 rounded-xl cursor-pointer transition-all flex flex-col hover:border-foreground/40 hover:bg-background/20 group relative shadow-3xs"
                  >
                    {/* แถวบน: เลขวัน + Mission Badge */}
                    <div className="flex justify-between items-start mb-1.5">
                      <span className="font-bold text-xs">{day}</span>
                      {blockTotal > 0 && (
                          <div 
                            onClick={(e) => handleBadgeClick(e, dateString, blockMissions)}
                            className={`text-[8px] font-mono font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5 border transition-all hover:scale-105 z-10 cursor-pointer ${
                              blockCompleted === blockTotal 
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                                : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            }`}
                          >
                            {/* ถ้า ALL DONE โชว์ไอคอน Award ถ้ายังไม่ครบโชว์ตัวเลขเศษส่วน */}
                            {blockCompleted === blockTotal ? (
                              <Award className="w-2 h-2" />
                            ) : (
                              <Sparkles className="w-2 h-2" />
                            )}
                            
                            {/* ข้อความแสดงสถานะ */}
                            <span>
                              {blockCompleted === blockTotal ? "ALL DONE" : `${blockCompleted}/${blockTotal}`}
                            </span>
                          </div>
                        )}
                    </div>

                    {/* แถวล่าง: กิจกรรม (แสดงแบบ Unique Tag) */}
                    <div className="flex flex-wrap gap-1 content-start overflow-hidden">
                      {uniqueTags.slice(0, 4).map((tag, i) => {
                        const tagMap: Record<string, string> = { 
                          work: "WORK", trade: "TRADE", exercise: "EXERCISE", finance: "FINANCE", study: "LEARN",learn: "LEARN"
                        };
                        const displayTag = tagMap[tag] || tag.toUpperCase();
                        
                        return (
                          <button 
                            key={i}
                            onClick={(e) => handleTagClick(e, dateString, tag)}
                            className={`text-[8px] font-black px-1.5 py-0.5 rounded border tracking-tighter ${
                              tag === "work" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                              tag === "trade" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                              tag === "fitness" ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                              tag === "finance" ? "bg-purple-500/10 text-purple-500 border-purple-500/20" :
                              tag === "learn" ? "bg-cyan-500/10 text-cyan-500 border-cyan-500/20" :
                              "bg-blue-500/10 text-blue-500 border-blue-500/20"
                            }`}
                          >
                            {displayTag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* 📑 RIGHT: LEDGER PANEL (Adjusted Header) */}
        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-xs flex flex-col overflow-hidden h-full">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-border shrink-0">
            <h2 className="text-xs font-black tracking-widest flex items-center gap-2 uppercase">
              <div className="p-1.5 bg-background rounded-lg border border-border"><ListChecks className="w-3.5 h-3.5 text-indigo-500" /></div>
              PROGRESS LEDGER
            </h2>
          </div>
                    <div className="relative grid grid-cols-3 gap-1 bg-background p-1 rounded-xl text-[10px] font-bold mb-4 border border-border">
                      <div 
                        className={`absolute top-1 bottom-1 w-[calc(33.33%-4px)] 
                          bg-card-bg rounded-lg shadow-md transition-transform duration-300 ease-in-out border border-border
                          ${ledgerFilter === "today" ? "translate-x-0" : 
                            ledgerFilter === "month" ? "translate-x-[100%]" : 
                            "translate-x-[200%]"
                          }`}
                      />
                      <button type="button" onClick={() => setLedgerFilter("today")} className="relative z-10 py-1.5 rounded-lg">วันนี้</button>
                      <button type="button" onClick={() => setLedgerFilter("month")} className="relative z-10 py-1.5 rounded-lg">เดือนนี้</button>
                      <button type="button" onClick={() => setLedgerFilter("custom")} className="relative z-10 py-1.5 rounded-lg">กำหนดเอง</button>
                    </div>

                    {ledgerFilter === "custom" && (
                      <div className="flex items-center gap-2 bg-background p-2 rounded-xl border border-border mb-3">
                        <input type="date" className="w-full bg-transparent text-xs font-mono font-bold text-foreground outline-none" value={customFilterDate} onChange={(e) => setCustomFilterDate(e.target.value)} />
                      </div>
                    )}

                    <div className="space-y-2.5 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                      {filteredLedgerItems.length === 0 ? (
                        <div className="text-center py-24 text-foreground/40 font-medium text-xs leading-relaxed">
                          NO LOGS FOUND FOR THIS PERIOD<br />
                          <span className="text-[10px] text-foreground/30 block mt-1">ไม่พบประวัติกิจกรรมในช่วงเวลาที่เลือก</span>
                        </div>
                      ) : (
                        filteredLedgerItems.map((t) => {
                          const log = parseCompiledTitle(t.title);
                          const themeLog = getLogTheme(log.tag);
                          const isMoneyType = log.tag === "trade" || log.tag === "finance";
                          return (
                            <div key={t.id} className="p-3 bg-card-bg border border-border rounded-xl flex flex-col gap-2 group hover:border-foreground/30 transition duration-150 shadow-3xs">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[9px] font-bold text-foreground/40">{new Date(t.date).toLocaleDateString("th-TH", { day: 'numeric', month: 'short' })}</span>
                                  <div className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[8px] font-black uppercase ${themeLog.bg}`}>
                                    <span>{log.tag}</span>
                                  </div>
                                  {isMoneyType && (
                                    <span className={`text-[9px] font-black font-mono ${t.type === "income" ? "text-emerald-600" : "text-rose-500"}`}>
                                      {t.type === "income" ? "+" : "-"}฿{Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </span>
                                  )}
                                </div>
                                <button onClick={() => handleDelete(t.id)} className="text-foreground/20 hover:text-rose-500 transition opacity-0 group-hover:opacity-100 p-1">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div>
                                <h4 className="font-bold text-xs tracking-wide">{log.mainTitle}</h4>
                                {log.details && <p className="text-[11px] text-foreground/60 mt-1 bg-background/50 p-2 rounded-lg border border-border break-all">{log.details}</p>}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
        </div>
      </div>

      {popover.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card-bg border border-border p-6 rounded-2xl shadow-2xl w-full max-w-lg animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-sm font-black tracking-widest uppercase">ACTIVITY LOGS</h2>
              <button 
                onClick={() => setPopover({ ...popover, isOpen: false })} 
                className="p-2 hover:bg-background rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {popover.data.map(item => {
                // --- จุดแก้สำคัญ: Parsing สดตรงนี้ ---
                const rawParts = item.title.split('|');
                const mainTitle = rawParts[0] || "ไม่มีหัวข้อ";
                const details = rawParts.slice(1).join(' | ') || "ไม่มีรายละเอียดเพิ่มเติม";
                
                return (
                  <div key={item.id} className="p-4 bg-background rounded-xl border border-border hover:border-foreground/20 transition-colors">
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-black text-xs uppercase tracking-wider text-indigo-400">
                        {mainTitle}
                      </span>
                      <span className="text-[10px] font-mono text-foreground/40 bg-card-bg px-2 py-1 rounded">
                        {item.date}
                      </span>
                    </div>
                    
                    <div className="text-[11px] text-foreground/70 leading-relaxed bg-card-bg p-3 rounded-lg border border-border/50">
                      {details}
                    </div>

                    {/* เพิ่มส่วนแสดงจำนวนเงินถ้ามี */}
                    {Number(item.amount) !== 0 && (
                      <div className={`text-[10px] font-bold mt-2 font-mono ${item.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {item.type === 'income' ? '+' : '-'}฿{Number(item.amount).toLocaleString()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 🏆 MODAL MISSION HISTORY */}
      {isMissionHistoryModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-[99999] p-4">
          <div className="bg-card-bg border border-border p-6 rounded-2xl max-w-md w-full space-y-4 shadow-xl text-foreground">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-black tracking-wide uppercase">Daily Mission Records</h3>
              </div>
              <button type="button" onClick={() => setIsMissionHistoryModalOpen(false)} className="text-xs font-bold text-foreground/40 hover:text-foreground font-mono">[X] CLOSE</button>
            </div>
            <p className="text-[10px] font-bold font-mono text-indigo-600 uppercase tracking-wider">ประวัติภารกิจประจำวันที่ // {selectedHistoryDate}</p>
            <div className="space-y-2.5 pt-1">
              {selectedHistoryMissions.map((mission) => (
                <div key={mission.id} className="p-3.5 border border-border flex items-start gap-3 bg-background/20 rounded-xl">
                  <div className="mt-0.5 shrink-0">
                    {mission.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Circle className="w-4 h-4 text-foreground/20" />}
                  </div>
                  <div className="flex-1">
                    <p className={`text-xs font-bold leading-relaxed ${mission.completed ? "line-through text-foreground/40" : ""}`}>{mission.text}</p>
                    <span className={`text-[8px] font-mono font-extrabold uppercase tracking-wide mt-1.5 inline-block px-1.5 py-0.5 rounded border ${mission.category === "work" ? "bg-blue-500/10 text-blue-500 border-blue-500/20" : mission.category === "trade" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : "bg-purple-500/10 text-purple-500 border-purple-500/20"}`}>{mission.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 📟 INPUT FORM MODAL */}
      <LogModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaveSuccess={fetchTransactions}
        date={selectedDateStr}
        showTime={false}
      />

    </div>
  );
}