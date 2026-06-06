"use client";

import React, { useEffect, useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, CalendarDays, Trash2 } from "lucide-react";
import Link from "next/link";
import LogModal from "@/components/LogModal";

interface Todo {
  id: number;
  title: string;
  isCompleted: boolean;
  date: string;
}
export default function SchedulePage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [monthlyMissions, setMonthlyMissions] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // 1. สร้างฟังก์ชันดึงข้อมูล (ไว้ในตัว Component)
const fetchMissions = async () => {
  try {
    const res = await fetch("http://localhost:3024/transactions"); // เปลี่ยน URL ให้ตรงกับ API ของคุณ
    const data = await res.json();
    setMonthlyMissions(data); // อัปเดตข้อมูลลงใน state ของหน้าจอ
  } catch (err) {
    console.error("Error fetching data:", err);
  }
};

// 2. เรียกใช้ฟังก์ชันนี้ตอนโหลดหน้าจอด้วย useEffect
useEffect(() => {
  fetchMissions();
}, []);

  // แปลงวันที่เป็น String format YYYY-MM-DD เพื่อใช้เป็น Key หลัก
  const dateStr = currentDate.toISOString().split("T")[0];
  //หาค่าของวันที่ปัจจุบัน  
  const todayStr = new Date().toISOString().split("T")[0];

  // ฟังก์ชันหาวันเริ่มต้นของสัปดาห์ (สมมติให้วันอาทิตย์คือวันเริ่ม)
const startOfWeek = useMemo(() => {
  const d = new Date(currentDate);
  const day = d.getDay(); // 0 (อาทิตย์) ถึง 6 (เสาร์)
  const diff = d.getDate() - day;
  return new Date(d.setDate(diff));
}, [currentDate]);

// สร้างรายการ 7 วันในสัปดาห์นั้น
const weekDays = useMemo(() => {
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    return d.toISOString().split("T")[0]; // ได้วันที่ YYYY-MM-DD ของทั้ง 7 วัน
  });
}, [startOfWeek]);

  // สร้างรายการเวลา 24 ชั่วโมง
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0") + ":00");

  // กรองภารกิจของวันที่เลือก
  const dailyMissions = useMemo(() => {
    return monthlyMissions.filter(m => m.date === dateStr);
  }, [monthlyMissions, dateStr]);

  // ฟังก์ชันช่วยเลื่อนวัน
  const changeDate = (days: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  };

  const getTagTheme = (tag: string) => {
    switch (tag.toLowerCase()) {
        case "work": return "bg-emerald-500/30 text-emerald-500 border-emerald-500/20";
        case "trade": return "bg-amber-500/30 text-amber-500 border-amber-500/20";
        case "fitness": return "bg-rose-500/30 text-rose-500 border-rose-500/20";
        case "finance": return "bg-purple-500/30 text-purple-500 border-purple-500/20";
        case "learn": return "bg-cyan-500/30 text-cyan-500 border-cyan-500/20";
        default: return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    }
    };

  const fetchTodos = async () => {
        const res = await fetch(`http://localhost:3024/todos/${dateStr}`);
        const data = await res.json();
        setTodos(data);
    };

    useEffect(() => {
        fetchMissions(); // ดึง Transaction เดิม
        fetchTodos();    // ดึง Todo แยกต่างหาก
    }, [dateStr]);

    const toggleTodo = async (id: number, currentStatus: boolean) => {
        try {
        const res = await fetch(`http://localhost:3024/todos/${id}/toggle`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isCompleted: !currentStatus }),
        });

        if (res.ok) {
            // อัปเดตข้อมูลในหน้าจอใหม่โดยไม่ต้องรีเฟรชทั้งหน้า
            setTodos((prevTodos: any) =>
            prevTodos.map((todo: any) =>
                todo.id === id ? { ...todo, isCompleted: !currentStatus } : todo
            )
            );
        } else {
            console.error("Failed to update todo");
        }
        } catch (err) {
        console.error("Error updating todo:", err);
        }
    };
    
    const deleteTodo = async (id: number) => { // รับค่าเป็น number
    try {
        const response = await fetch(`http://localhost:3024/todos/${id}`, {
        method: 'DELETE',
        });

        if (!response.ok) {
        // โยน Error ออกมาเพื่อให้รู้ว่าสถานะที่ส่งกลับคืออะไร
        throw new Error(`Server responded with ${response.status}`);
        }

        // อัปเดตหน้าจอโดยกรองเอาตัวที่ id ไม่ตรงออกไป
        setTodos((prev) => prev.filter((todo) => todo.id !== id));
        console.log("ลบรายการสำเร็จ");
    } catch (error) {
        console.error("เกิดข้อผิดพลาดในการลบ:", error);
        alert("ไม่สามารถลบรายการได้");
    }
    };

    const handleDelete = async (id: string) => {
    setIsDeleting(id);
    await deleteTodo(Number(id));
    setIsDeleting(null);
    };

    const addTodo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTodoTitle.trim()) return;

        await fetch("http://localhost:3024/todos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: newTodoTitle, date: dateStr })
        });
        setNewTodoTitle("");
        fetchTodos(); // ดึงข้อมูลใหม่
    };
    
  return (
    <div className="w-full min-h-screen bg-background text-foreground p-4 font-mono select-none antialiased flex flex-col gap-5 transition-colors duration-200">
    <header className="w-full bg-card-bg p-5 rounded-2xl border border-border shadow-xs transition-all duration-300 mb-8">
    
    {/* DESKTOP UI */}
    <div className="hidden lg:flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
        {/* เปลี่ยนเป็นโลโก้ปฏิทิน */}
        <div className="p-2.5 bg-background rounded-xl border border-border shadow-3xs">
            <CalendarDays className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
            <h1 className="text-lg font-black tracking-wide uppercase">Schedule Terminal</h1>
            <p className="text-[11px] text-foreground/50 font-mono tracking-wider">CHADDANAI'S daily planner</p>
        </div>
        </div>
        
        <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-400 text-white px-4 py-2 rounded-lg text-xs font-bold"
            >
            + เพิ่มกิจกรรมใหม่
        </button>
    </div>

    {/* MOBILE UI */}
    <div className="lg:hidden flex flex-col gap-4">
        <div className="flex justify-between items-center w-full">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-background rounded-xl border border-border shadow-3xs">
            <CalendarDays className="w-4 h-4 text-indigo-500" />
            </div>
            <div>
            <h1 className="text-sm font-black tracking-wide uppercase leading-tight">Schedule</h1>
            <p className="text-[9px] text-foreground/50 font-mono tracking-wider uppercase">{dateStr}</p>
            </div>
        </div>
        </div>
        
        <div className="flex items-center bg-background p-1 rounded-xl border border-border w-full justify-between">
        <button onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 1)))} className="p-2 hover:bg-card-bg rounded-lg transition text-foreground/40"><ChevronLeft className="w-4 h-4" /></button>
        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500">{dateStr}</span>
        <button onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 1)))} className="p-2 hover:bg-card-bg rounded-lg transition text-foreground/40"><ChevronRight className="w-4 h-4" /></button>
        </div>
    </div>
    </header>
        
        {/* ปรับ min-w เพื่อให้บนมือถือบีบตัวได้ และ Desktop ขยายได้ */}
        <div className="mt-[-30] min-w-[800px] lg:min-w-[1200px] grid grid-cols-[60px_repeat(24,minmax(25px,1fr))] gap-px bg-border/20 border border-border rounded-lg overflow-hidden">
            
            {/* Header: ช่อง TIME (ปรับให้แคบลง) */}
            <div className="bg-card-bg p-2 text-[9px] font-bold text-center border-r border-border flex items-center justify-center">DAY</div>
            
            {/* Header: เวลา 00:00 - 23:00 */}
            {Array.from({ length: 24 }).map((_, i) => (
            <div 
                key={`header-${i}`} 
                className="bg-card-bg p-2 text-[9px] font-mono font-black text-center border-l border-border/20"
            >
                {i.toString().padStart(2, "0")}:00
            </div>
            ))}

            {/* แถวข้อมูล 7 วัน */}
            {weekDays.map((dateStr) => (
                <React.Fragment key={dateStr}>
                    <div className={`p-4 font-black text-xs flex items-center justify-center border-b/20 
                            ${dateStr === todayStr ? "bg-emerald-500 text-white" : "bg-card-bg"}`}
                        >
                            {dateStr.split("-")[2]} {/* แสดงแค่วันที่ */}
                    </div>
                    {/* ลูป 24 ชั่วโมงในแต่ละวัน */}
                    {Array.from({ length: 24 }).map((_, hour) => {
                        // หางานที่เริ่ม "พอดี" กับชั่วโมงนี้
                        const task = monthlyMissions.find(m => 
                            m.date === dateStr && 
                            parseInt(m.startTime?.split(":")[0]) === hour
                        );

                        // คำนวณความยาว (จำนวนช่อง) ของงาน
                        const startHour = task ? parseInt(task.startTime.split(":")[0]) : 0;
                        const endHour = task ? parseInt(task.endTime.split(":")[0]) : 24;
                        const duration = endHour - startHour;

                        return (
                            <div 
                                key={`${dateStr}-${hour}`} 
                                className="bg-background h-15 border-l border-border/20 relative"
                            >
                            {task && (
                            (() => {
                                // แยก Tag ออกจากชื่อเรื่อง (สมมติ title เก็บเป็น [TAG]|Title)
                                const rawTag = task.title.split('|')[0].replace('[', '').replace(']', '');
                                const tagTheme = getTagTheme(rawTag);
                                
                                return (
                                <div 
                                    className={`absolute z-10 p-2 text-[10px] font-bold shadow-md flex items-center justify-center truncate cursor-pointer hover:opacity-80 transition-all ${tagTheme}`}
                                    style={{ 
                                    width: `calc(${duration * 100}% + 100% + ${(duration) * 1}px)`,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    height: '40%' 
                                    }}
                                >
                                    {task.title.split('|')[1]}
                                </div>
                                );
                            })()
                            )}
                            </div>
                        );
                    })}
                </React.Fragment>
            ))}
        </div>

        <div className="bg-card-bg p-5 rounded-2xl border border-border shadow-sm">
        {/* Header ที่ดูสะอาดขึ้น */}
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-foreground/70">Tasks For {dateStr}</h2>
            <span className="text-[9px] font-mono text-indigo-500">{todos.filter(t => !t.isCompleted).length} PENDING</span>
        </div>

        {/* รายการกิจกรรมในรูปแบบบรรทัดเดียว */}
        <div className="grid grid-cols-6 gap-2">
            {todos.map((todo: any) => (
            <div 
                key={todo.id} 
                className="group flex items-center justify-between p-2.5 rounded-xl border border-transparent hover:border-border hover:bg-background/50 transition-all duration-200"
            >
                <div className="flex items-center gap-3 overflow-hidden">
                <input 
                    type="checkbox" 
                    checked={todo.isCompleted}
                    onChange={() => toggleTodo(todo.id, todo.isCompleted)}
                    className="w-4 h-4 rounded border-border accent-indigo-600 cursor-pointer"
                />
                <span className={`text-xs truncate transition-all ${todo.isCompleted ? "line-through text-foreground/30" : "text-foreground font-medium"}`}>
                    {todo.title}
                </span>
                </div>
                {/* เพิ่มปุ่มลบที่จะแสดงเฉพาะตอน hover เพื่อความคลีนของ UI */}
                <button 
                onClick={() => handleDelete(todo.id)}
                disabled={isDeleting === todo.id}
                className="opacity-0 group-hover:opacity-100 text-foreground/20 hover:text-rose-500 transition-opacity"
                >
                {isDeleting === todo.id ? (
                    <span className="text-[10px]">...</span> 
                ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                )}
                </button>
            </div>
            ))}
        </div>

        {/* ส่วนเพิ่มงานที่ทำเป็น Input หรูๆ */}
        <form onSubmit={addTodo} className="flex gap-2 mt-5 pt-4 border-t border-border/50">
            <input 
                type="text" 
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                placeholder="เพิ่มงานที่ต้องทำวันนี้..."
                className="flex-1 bg-background border border-border p-2.5 rounded-xl text-xs outline-none focus:border-indigo-500/50 transition"
            />
            <button type="submit" className="bg-indigo-600 text-white px-5 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-indigo-700 transition">Add</button>
        </form>
        </div>

        <LogModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        date={dateStr} // ส่งวันที่ปัจจุบันที่หน้าตารางแสดงอยู่
        showTime={true} // เปิดใช้งานช่องกรอกเวลา
        onSaveSuccess={() => {
            fetchMissions(); 
            setIsModalOpen(false);
        }} 
        />

    </div>
  );
}