"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { LayoutDashboard, Image as ImageIcon, Sun, Moon, Terminal, Sparkles, Calendar, Menu, X } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  const menuItems = [
    { name: "Private Hub", href: "/", icon: LayoutDashboard },
    { name: "Trade Journal", href: "/trade-journal", icon: ImageIcon },
    { name: "AI Chart Lab", href: "/ai-lab", icon: Sparkles },
    { name: "Table weeks", href: "/schedule", icon: Calendar },
  ];

  const ThemeSwitcher = () => {
    if (!mounted) return <div className="w-8 h-8 rounded-xl bg-foreground/5 animate-pulse" />;
    return (
      <button
        type="button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-border bg-card-bg text-foreground hover:bg-foreground/5 transition font-bold text-xs shadow-3xs"
      >
        {theme === "dark" ? (
          <>
            <Sun className="w-4 h-4 text-amber-400" />
            <span>LIGHT MODE</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-indigo-600" />
            <span>DARK MODE</span>
          </>
        )}
      </button>
    );
  };

return (
    <>
      {/* Mobile Hamburger Button */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-border bg-card-bg">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-indigo-600 dark:text-emerald-400" />
          <span className="font-black text-xs tracking-widest uppercase">STAYHARD OS</span>
        </div>
        <button onClick={() => setIsMenuOpen(true)} className="p-2 text-foreground">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Slide-in Menu (Overlay + Sidebar) */}
      <div className={`fixed inset-0 z-50 transition-opacity duration-300 lg:hidden ${isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
        <aside className={`absolute left-0 top-0 h-full w-2/3 bg-card-bg border-r border-border p-5 flex flex-col justify-between transition-transform duration-300 ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="space-y-6">
            <button onClick={() => setIsMenuOpen(false)} className="self-end p-1"><X className="w-5 h-5" /></button>
            <nav className="flex flex-col gap-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link 
                  key={item.href} 
                  href={item.href} 
                  onClick={() => setIsMenuOpen(false)} 
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-xs uppercase ${
                    isActive
                      ? "bg-indigo-600 dark:bg-emerald-500 text-white dark:text-black border-transparent shadow-xs"
                      : "bg-transparent text-foreground/60 border-transparent hover:bg-foreground/5 hover:text-foreground"
                  }`}>
                    <Icon className="w-4 h-4" /> <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <ThemeSwitcher />
        </aside>
      </div>

      {/* Desktop Sidebar (คงเดิมไว้) */}
      <aside className="hidden lg:flex w-64 bg-card-bg border-b lg:border-b-0 lg:border-r border-border p-5 flex flex-col justify-between shrink-0 font-mono transition-colors duration-200">
        <div className="space-y-6">
          {/* หัวข้อโลโก้เมนู */}
          <div className="flex items-center gap-2.5 px-2">
            <Terminal className="w-5 h-5 text-indigo-600 dark:text-emerald-400" />
            <span className="font-black text-xs tracking-widest uppercase">STAYHARD OS</span>
          </div>

          {/* รายการเมนูลิงก์ข้ามหน้า */}
          <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-xs tracking-wide uppercase transition border whitespace-nowrap ${
                    isActive
                      ? "bg-indigo-600 dark:bg-emerald-500 text-white dark:text-black border-transparent shadow-xs"
                      : "bg-transparent text-foreground/60 border-transparent hover:bg-foreground/5 hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* ส่วนปุ่มสลับธีมด้านล่างสุด */}
        <div className="hidden lg:block pt-4 border-t border-border/40">
          <ThemeSwitcher />
        </div>
      </aside>
    </>
  );
}