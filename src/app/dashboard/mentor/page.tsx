"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { 
    UsersIcon, 
    AcademicCapIcon, 
    ChartBarIcon, 
    StarIcon,
    ChatBubbleLeftRightIcon,
    UserGroupIcon,
    CheckBadgeIcon,
    ClockIcon
} from "@heroicons/react/24/outline";

export default function MentorDashboard() {
    const [activeTab, setActiveTab] = useState("mentees");
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch("/api/user/profile");
                const data = await response.json();
                if (data.success) {
                    setUser(data.data);
                }
            } catch (error) {
                console.error("Error fetching profile:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const menuItems = [
        { id: "mentees", label: "My Mentees", icon: UsersIcon },
        { id: "progress", label: "Track Progress", icon: ChartBarIcon },
        { id: "tasks", label: "Review Tasks", icon: AcademicCapIcon },
        { id: "feedback", label: "Give Feedback", icon: ChatBubbleLeftRightIcon },
        { id: "rewards", label: "Rewards & Points", icon: StarIcon },
        { id: "resources", label: "Mentor Resources", icon: AcademicCapIcon },
    ];

    const renderContent = () => {
        if (loading) return <div className="animate-pulse space-y-4">
            <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>)}
            </div>
            <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
        </div>;

        if (user?.skillLevel !== 'senior' && user?.role !== 'admin') {
            return (
                <div className="glass-card p-10 text-center rounded-3xl">
                    <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <StarIcon className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Mentor Access Required</h2>
                    <p className="text-foreground/60 max-w-md mx-auto mb-8">
                        The Mentor Dashboard is exclusive to Senior Workers. Complete more jobs and maintain a high rating to reach Senior level!
                    </p>
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl inline-block">
                        <p className="text-xs font-bold uppercase tracking-widest text-foreground/40 mb-2">Your Current Level</p>
                        <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold capitalize">
                            {user?.skillLevel || 'Beginner'}
                        </span>
                    </div>
                </div>
            );
        }

        switch (activeTab) {
            case "mentees": return <MenteesSection user={user} />;
            case "progress": return <ProgressSection />;
            case "tasks": return <TasksSection />;
            case "feedback": return <FeedbackSection />;
            case "rewards": return <RewardsSection user={user} />;
            case "resources": return <ResourcesSection />;
            default: return <MenteesSection user={user} />;
        }
    };

    return (
        <DashboardLayout
            title="Mentor Hub"
            userName={user?.name || "Mentor"}
            userRole="Senior Worker & Mentor"
            profilePicture={user?.profilePicture}
            menuItems={menuItems}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
        >
            {renderContent()}
        </DashboardLayout>
    );
}

// Sub-components for Mentor Dashboard

function MenteesSection({ user }: { user: any }) {
    const mentees = [
        { id: 1, name: "Rahul Kumar", level: "Beginner", task: "Cooking Basics", progress: 65, avatar: "RK" },
        { id: 2, name: "Priya Singh", level: "Junior", task: "AC Repair", progress: 40, avatar: "PS" },
        { id: 3, name: "Amit Verma", level: "Beginner", task: "Plumbing Tools", progress: 90, avatar: "AV" },
    ];

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Active Mentees</h2>
                    <p className="text-foreground/50 font-medium">Manage and guide your junior workers</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-4 py-2 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                        Invite Mentee
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-3xl flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
                        <UserGroupIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black">03</p>
                        <p className="text-xs font-bold text-foreground/50 uppercase tracking-widest">Total Mentees</p>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-3xl flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                        <CheckBadgeIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black">12</p>
                        <p className="text-xs font-bold text-foreground/50 uppercase tracking-widest">Tasks Approved</p>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-3xl flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
                        <StarIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-2xl font-black">{user?.mentorshipPoints || 450}</p>
                        <p className="text-xs font-bold text-foreground/50 uppercase tracking-widest">Mentor Points</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {mentees.map(mentee => (
                    <div key={mentee.id} className="glass-card p-6 rounded-3xl group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 border-l-4 border-l-primary">
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center font-bold text-lg text-primary shadow-inner">
                                    {mentee.avatar}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold">{mentee.name}</h3>
                                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase tracking-widest rounded-md text-foreground/60">
                                        {mentee.level}
                                    </span>
                                </div>
                            </div>
                            <button className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-foreground/40 hover:text-primary transition-colors">
                                <ChatBubbleLeftRightIcon className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                                <span className="font-bold text-foreground/60">Active Task: <span className="text-foreground">{mentee.task}</span></span>
                                <span className="font-black text-primary">{mentee.progress}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full transition-all duration-1000"
                                    style={{ width: `${mentee.progress}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="mt-8 grid grid-cols-2 gap-3">
                            <button className="py-2.5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-xl font-bold text-xs hover:scale-[1.02] transition-transform">
                                View Profile
                            </button>
                            <button className="py-2.5 glass border-primary/20 text-primary rounded-xl font-bold text-xs hover:bg-primary hover:text-white transition-all">
                                Review Progress
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ProgressSection() {
    const skills = [
        { name: "Cooking Fundamentals", mentees: 5, avgProgress: 78 },
        { name: "Kitchen Safety", mentees: 3, avgProgress: 92 },
        { name: "Customer Service", mentees: 8, avgProgress: 45 },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Mentorship Analytics</h2>
                <p className="text-foreground/50 font-medium">Tracking the skill growth of your group</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {skills.map((skill, i) => (
                    <div key={i} className="glass-card p-6 rounded-3xl">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-bold">{skill.name}</h3>
                                <p className="text-xs font-bold text-foreground/40 uppercase tracking-widest">{skill.mentees} Mentees learning this</p>
                            </div>
                            <div className="text-right">
                                <span className="text-2xl font-black text-primary">{skill.avgProgress}%</span>
                                <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">Average Progress</p>
                            </div>
                        </div>
                        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-gradient-to-r from-primary via-indigo-500 to-purple-500 rounded-full"
                                style={{ width: `${skill.avgProgress}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function TasksSection() {
    const pendingTasks = [
      { id: 1, mentee: "Rahul Kumar", task: "Spice Identification Quiz", date: "2 hours ago" },
      { id: 2, mentee: "Amit Verma", task: "Sink Leak Repair Photo", date: "5 hours ago" },
      { id: 3, mentee: "Priya Singh", task: "AC Filter Cleaning Video", date: "Yesterday" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Task Approvals</h2>
                <p className="text-foreground/50 font-medium">Verify completion to award skill points</p>
            </div>

            <div className="space-y-4">
                {pendingTasks.map(task => (
                    <div key={task.id} className="glass-card p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-bold">
                                {task.id}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{task.task}</h3>
                                <p className="text-sm text-foreground/60">Submitted by <span className="font-bold text-foreground">{task.mentee}</span> • {task.date}</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform">
                                Approve
                            </button>
                            <button className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-foreground/60 rounded-xl font-bold text-sm hover:bg-red-50 hover:text-red-500 transition-colors">
                                Reject
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function RewardsSection({ user }: { user: any }) {
    return (
        <div className="space-y-8">
            <div className="glass-card p-8 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white relative overflow-hidden shadow-2xl shadow-indigo-500/20">
                <div className="relative z-10">
                    <h2 className="text-3xl font-black mb-2">Mentor Rewards</h2>
                    <p className="text-indigo-100 font-medium opacity-80 mb-6">Your guidance builds the future of Rozgar Ruchi</p>
                    <div className="flex items-end gap-2">
                        <span className="text-6xl font-black leading-none">{user?.mentorshipPoints || 450}</span>
                        <span className="text-lg font-bold mb-2 uppercase tracking-widest opacity-60">Total Points</span>
                    </div>
                </div>
                <StarIcon className="absolute -right-10 -bottom-10 w-64 h-64 text-white/10 rotate-12" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-3xl">
                    <h3 className="text-lg font-bold mb-4">Available Rewards</h3>
                    <div className="space-y-4">
                        {[
                            { title: "Premium Profile Badge", cost: 1000, color: "bg-amber-100 text-amber-700" },
                            { title: "Priority Job Access", cost: 2500, color: "bg-indigo-100 text-indigo-700" },
                            { title: "Cash Bonus (₹5000)", cost: 5000, color: "bg-emerald-100 text-emerald-700" },
                        ].map((reward, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                                <div>
                                    <p className="font-bold">{reward.title}</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest opacity-40">{reward.cost} Points</p>
                                </div>
                                <button className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${reward.color} hover:scale-105 transition-transform`}>
                                    Redeem
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function FeedbackSection() {
    const feedbackList = [
        { id: 1, mentee: "Rahul Kumar", status: "Pending", lastActivity: "2 days ago" },
        { id: 2, mentee: "Priya Singh", status: "Completed", lastActivity: "1 week ago" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Mentee Feedback</h2>
                <p className="text-foreground/50 font-medium">Provide constructive reviews to help your mentees grow</p>
            </div>

            <div className="grid gap-6">
                {feedbackList.map(item => (
                    <div key={item.id} className="glass-card p-8 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center font-black text-primary">
                                {item.mentee.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-xl font-black">{item.mentee}</h3>
                                <p className="text-xs font-bold text-foreground/40 uppercase tracking-widest">Last Activity: {item.lastActivity}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${item.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                {item.status}
                            </span>
                            <button className="px-6 py-3 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                                {item.status === 'Pending' ? 'Give Feedback' : 'View History'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ResourcesSection() {
    const resources = [
        { title: "Effective Communication with Juniors", type: "PDF Guide", icon: "📄" },
        { title: "Safety Standards 2024", type: "Video Course", icon: "🎬" },
        { title: "Conflict Resolution in the Workplace", type: "Workshop", icon: "🤝" },
        { title: "Digital Mentoring 101", type: "Interactive Guide", icon: "📱" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Mentor Resources</h2>
                <p className="text-foreground/50 font-medium">Tools to help you become a better leader</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resources.map((res, i) => (
                    <div key={i} className="glass-card p-6 rounded-3xl hover:border-primary/50 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                {res.icon}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{res.title}</h3>
                                <p className="text-xs font-black uppercase tracking-widest text-primary">{res.type}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
