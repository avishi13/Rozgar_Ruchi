"use client";

import { useState, useEffect } from "react";
import {
    ChartBarIcon,
    UsersIcon,
    BriefcaseIcon,
    ClockIcon,
    Bars3Icon,
    XMarkIcon,
    TrashIcon,
    NoSymbolIcon,
    CheckBadgeIcon
} from "@heroicons/react/24/outline";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");

    const menuItems = [
        { id: "overview", label: "Overview", icon: ChartBarIcon },
        { id: "users", label: "Manage Users", icon: UsersIcon },
        { id: "jobs", label: "Manage Jobs", icon: BriefcaseIcon },
        { id: "activity", label: "Activity Log", icon: ClockIcon },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case "overview":
                return <OverviewSection />;
            case "users":
                return <UsersSection />;
            case "jobs":
                return <JobsSection />;
            case "activity":
                return <ActivitySection />;
            default:
                return <OverviewSection />;
        }
    };

    return (
        <DashboardLayout
            title="Admin Dashboard"
            userName="Admin User"
            userRole="Super Admin"
            menuItems={menuItems}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
        >
            {renderContent()}
        </DashboardLayout>
    );
}

function OverviewSection() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeJobs: 0,
        totalApplications: 0,
        dailyVisits: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await fetch("/api/admin/stats");
                const data = await response.json();
                if (data.success) {
                    setStats(data.data);
                }
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statItems = [
        { label: "Total Users", value: stats.totalUsers, change: "+12%", color: "from-blue-500 to-indigo-600", icon: UsersIcon },
        { label: "Active Jobs", value: stats.activeJobs, change: "+5%", color: "from-emerald-500 to-teal-600", icon: BriefcaseIcon },
        { label: "Applications", value: stats.totalApplications, change: "+24%", color: "from-purple-500 to-pink-600", icon: ChartBarIcon },
        { label: "Daily Visits", value: stats.dailyVisits, change: "+8%", color: "from-orange-500 to-amber-600", icon: ClockIcon },
    ];

    if (loading) return <div className="p-6 text-center text-gray-500">Loading stats...</div>;

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Platform Overview</h2>
                <p className="text-foreground/50 font-medium">Real-time performance and user metrics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statItems.map((stat) => (
                    <div key={stat.label} className="glass-card p-6 rounded-3xl group hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/10`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full">{stat.change}</span>
                        </div>
                        <div className="text-3xl font-black mb-1">{stat.value}</div>
                        <div className="text-xs font-bold text-foreground/40 uppercase tracking-widest">{stat.label}</div>
                    </div>
                ))}
            </div>

            <div className="glass-card p-8 rounded-3xl">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold">Growth Trends</h3>
                    <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-xs font-bold px-4 py-2">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                    </select>
                </div>
                <div className="h-64 flex flex-col items-center justify-center text-foreground/20 bg-slate-50/50 dark:bg-slate-900/20 rounded-2xl border-2 border-dashed border-border/50">
                    <ChartBarIcon className="w-12 h-12 mb-2 opacity-10" />
                    <p className="text-sm font-bold uppercase tracking-widest opacity-30">Analytical Data Visualization Coming Soon</p>
                </div>
            </div>
        </div>
    );
}

function UsersSection() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const response = await fetch("/api/admin/users");
            const data = await response.json();
            if (data.success) {
                setUsers(data.data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleStatusUpdate = async (userId: string, newStatus: string) => {
        if (!confirm(`Are you sure you want to ${newStatus === 'suspended' ? 'suspend' : 'activate'} this user?`)) return;

        try {
            const response = await fetch(`/api/admin/users/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (response.ok) {
                fetchUsers(); // Refresh list
            } else {
                alert("Failed to update status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    if (loading) return <div className="p-6 text-center text-gray-500">Loading users...</div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Manage Users</h2>
                <p className="text-foreground/50 font-medium">Verify roles and manage platform access</p>
            </div>

            <div className="glass-card rounded-3xl overflow-hidden border border-border/50">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-border/50">
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">User</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">Role</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">Contact</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-10 text-center text-foreground/40 font-medium">No users found on the platform.</td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user._id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-sm">{user.name || "N/A"}</div>
                                        <div className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">{user.businessName || "Individual"}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                            user.role === 'admin' ? 'bg-red-50 text-red-600' :
                                            user.role === 'recruiter' ? 'bg-indigo-50 text-indigo-600' :
                                            'bg-emerald-50 text-emerald-600'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-medium text-foreground/60">{user.mobile}</td>
                                    <td className="px-6 py-4">
                                        <div className={`w-2 h-2 rounded-full ${user.status === 'suspended' ? 'bg-red-500' : 'bg-emerald-500'} shadow-sm shadow-current/20`}></div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {user.status === 'suspended' ? (
                                            <button
                                                onClick={() => handleStatusUpdate(user._id, 'active')}
                                                className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:underline"
                                            >
                                                Activate
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => handleStatusUpdate(user._id, 'suspended')}
                                                className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-xl hover:scale-110 transition-transform"
                                                title="Suspend User"
                                            >
                                                <NoSymbolIcon className="w-4 h-4" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function JobsSection() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchJobs = async () => {
        try {
            const response = await fetch("/api/admin/jobs");
            const data = await response.json();
            if (data.success) {
                setJobs(data.data);
            }
        } catch (error) {
            console.error("Error fetching jobs:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleDeleteJob = async (jobId: string) => {
        if (!confirm("Are you sure you want to delete this job?")) return;

        try {
            const response = await fetch(`/api/admin/jobs/${jobId}`, {
                method: "DELETE",
            });
            if (response.ok) {
                fetchJobs(); // Refresh list
            } else {
                alert("Failed to delete job");
            }
        } catch (error) {
            console.error("Error deleting job:", error);
        }
    };

    if (loading) return <div className="p-6 text-center text-gray-500">Loading jobs...</div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Manage Jobs</h2>
                <p className="text-foreground/50 font-medium">Audit active listings and removal requests</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {jobs.length === 0 ? (
                    <div className="p-10 text-center glass-card rounded-3xl">
                        <p className="text-foreground/40 font-bold uppercase tracking-widest text-xs">No active jobs found</p>
                    </div>
                ) : (
                    jobs.map((job) => (
                        <div key={job._id} className="glass-card p-6 rounded-3xl flex items-center justify-between group hover:border-primary/50 transition-all">
                            <div className="flex items-center gap-6">
                                <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center">
                                    <BriefcaseIcon className="w-6 h-6 text-foreground/20" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">{job.title}</h3>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-foreground/40">By {job.postedBy}</span>
                                        <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${job.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                            {job.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDeleteJob(job._id)}
                                className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                            >
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

function ActivitySection() {
    const activities = [
        { id: 1, user: "John Doe", action: "Applied for House Electrician", time: "10 mins ago", icon: CheckBadgeIcon, color: "bg-emerald-100 text-emerald-600" },
        { id: 2, user: "Sharma Ji", action: "Posted a new job", time: "1 hour ago", icon: BriefcaseIcon, color: "bg-indigo-100 text-indigo-600" },
        { id: 3, user: "Admin User", action: "Suspended Spam User", time: "2 hours ago", icon: NoSymbolIcon, color: "bg-red-100 text-red-600" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Activity Log</h2>
                <p className="text-foreground/50 font-medium">Monitoring platform-wide events</p>
            </div>

            <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 bottom-0 left-[3.25rem] w-px bg-border/50 hidden md:block"></div>
                <div className="space-y-10 relative z-10">
                    {activities.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-6">
                            <div className={`w-12 h-12 shrink-0 rounded-2xl ${activity.color} flex items-center justify-center shadow-lg shadow-current/10`}>
                                <activity.icon className="w-6 h-6" />
                            </div>
                            <div className="pt-1">
                                <p className="text-sm font-bold">
                                    {activity.user} <span className="font-medium text-foreground/50">{activity.action}</span>
                                </p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 mt-1">{activity.time}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
