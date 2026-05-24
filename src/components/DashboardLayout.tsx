"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    Bars3Icon, 
    XMarkIcon, 
    ArrowLeftOnRectangleIcon,
    MoonIcon,
    SunIcon
} from "@heroicons/react/24/outline";

interface SidebarItem {
    id: string;
    label: string;
    icon: any;
}

interface DashboardLayoutProps {
    title: string;
    userName: string;
    userRole: string;
    profilePicture?: string;
    menuItems: SidebarItem[];
    activeTab: string;
    setActiveTab: (id: string) => void;
    children: React.ReactNode;
}

export default function DashboardLayout({
    title,
    userName,
    userRole,
    profilePicture,
    menuItems,
    activeTab,
    setActiveTab,
    children
}: DashboardLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const router = useRouter();

    // Initialize dark mode from localStorage/system preference
    useEffect(() => {
        const stored = localStorage.getItem('theme');
        if (stored === 'dark') {
            setIsDark(true);
            document.documentElement.classList.add('dark');
        } else if (stored === 'light') {
            setIsDark(false);
            document.documentElement.classList.remove('dark');
        } else {
            // Follow system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setIsDark(prefersDark);
            if (prefersDark) document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleDarkMode = () => {
        const newDark = !isDark;
        setIsDark(newDark);
        if (newDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
            router.push('/');
        } catch (error) {
            console.error('Logout error:', error);
            // Force redirect even if API fails
            document.cookie = 'auth-token=; Max-Age=0; path=/';
            router.push('/');
        }
    };

    return (
        <div className="flex h-screen bg-background transition-colors duration-300 overflow-hidden">
            {/* Sidebar Overlay */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 glass border-r transform transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
                <div className="flex flex-col h-full">
                    {/* Sidebar Header */}
                    <div className="flex items-center justify-between h-20 px-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/30">
                                <span className="text-white font-bold text-xl">R</span>
                            </div>
                            <span className="text-xl font-bold tracking-tight text-gradient">Rozgar Ruchi</span>
                        </div>
                        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-foreground/60 hover:text-foreground">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>

                    {/* User Profile Summary */}
                    <div className="px-6 py-6 border-b border-border/50">
                        <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/50 dark:bg-slate-800/50 border border-white/20 dark:border-slate-700/20 shadow-sm">
                            <div className="relative">
                                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20 p-0.5">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center font-bold text-primary">
                                        {profilePicture ? (
                                            <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <span>{userName.charAt(0).toUpperCase()}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate">{userName}</p>
                                <p className="text-[10px] font-semibold text-foreground/50 uppercase tracking-widest">{userRole}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
                        {menuItems.map((item) => {
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        setActiveTab(item.id);
                                        setSidebarOpen(false);
                                    }}
                                    className={`flex items-center w-full px-4 py-3 rounded-xl transition-all duration-200 group ${
                                        isActive 
                                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                                        : "hover:bg-slate-100 dark:hover:bg-slate-800 text-foreground/70 hover:text-foreground"
                                    }`}
                                >
                                    <item.icon className={`w-5 h-5 mr-3 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`} />
                                    <span className="font-semibold text-sm">{item.label}</span>
                                    {isActive && (
                                        <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                                    )}
                                </button>
                            );
                        })}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="p-4 border-t border-border/50">
                        <button 
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="flex items-center w-full px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors font-semibold text-sm disabled:opacity-50"
                        >
                            <ArrowLeftOnRectangleIcon className="w-5 h-5 mr-3" />
                            {loggingOut ? "Logging out..." : "Logout"}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-20 glass border-b flex items-center justify-between px-6 lg:px-10 shrink-0">
                    <div className="flex items-center gap-4 lg:hidden">
                        <button onClick={() => setSidebarOpen(true)} className="p-2 text-foreground/60 hover:text-foreground">
                            <Bars3Icon className="w-6 h-6" />
                        </button>
                        <span className="font-bold text-gradient">{title}</span>
                    </div>
                    
                    <div className="hidden lg:block">
                        <h2 className="text-xl font-bold">{title}</h2>
                        <p className="text-xs text-foreground/50 font-medium">Welcome back to Rozgar Ruchi</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={toggleDarkMode}
                            className="p-2 rounded-xl border border-border/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-foreground/60"
                            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        >
                            {isDark ? (
                                <SunIcon className="w-5 h-5" />
                            ) : (
                                <MoonIcon className="w-5 h-5" />
                            )}
                        </button>
                        <div className="hidden sm:flex flex-col items-end mr-2">
                            <span className="text-xs font-bold">{userName}</span>
                            <span className="text-[10px] text-foreground/50 font-semibold uppercase">{userRole}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-border flex items-center justify-center font-bold text-primary text-xs">
                            {profilePicture ? (
                                <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                userName.charAt(0).toUpperCase()
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar">
                    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {children}
                    </div>
                </main>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(148, 163, 184, 0.2);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(148, 163, 184, 0.4);
                }
            `}</style>
        </div>
    );
}
