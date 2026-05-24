"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import {
    UserCircleIcon,
    BriefcaseIcon,
    DocumentCheckIcon,
    AcademicCapIcon,
    UsersIcon,
    StarIcon,
    MapPinIcon,
    CalendarIcon,
    CheckCircleIcon,
    MagnifyingGlassIcon,
    AdjustmentsHorizontalIcon,
    RocketLaunchIcon,
    XMarkIcon,
    ChatBubbleLeftRightIcon
} from "@heroicons/react/24/outline";

export default function WorkerDashboard() {
    const [activeTab, setActiveTab] = useState("jobs");
    const [user, setUser] = useState<any>(null);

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
            }
        };
        fetchProfile();
    }, []);

    const menuItems = [
        { id: "jobs", label: "Explore Jobs", icon: BriefcaseIcon },
        { id: "applications", label: "Applications", icon: DocumentCheckIcon },
        { id: "courses", label: "Skill Academy", icon: AcademicCapIcon },
        { id: "mentorship", label: "Mentorship", icon: UsersIcon },
        { id: "profile", label: "My Profile", icon: UserCircleIcon },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case "profile": return <ProfileSection user={user} setUser={setUser} />;
            case "jobs": return <JobsSection user={user} />;
            case "applications": return <ApplicationsSection />;
            case "courses": return <CoursesSection />;
            case "mentorship": return <MentorshipSection user={user} />;
            default: return <JobsSection user={user} />;
        }
    };

    return (
        <DashboardLayout
            title="Worker Dashboard"
            userName={user?.name || "Worker"}
            userRole={user?.skillLevel || "Beginner"}
            profilePicture={user?.profilePicture}
            menuItems={menuItems}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
        >
            <div className="space-y-10">
                {renderContent()}
            </div>
        </DashboardLayout>
    );
}

// Sub-components

function ProfileSection({ user, setUser }: { user: any, setUser: any }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        experience: "",
        location: "",
        profilePicture: "",
        skills: ""
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                experience: user.experience || "",
                location: user.location || "",
                profilePicture: user.profilePicture || "",
                skills: (user.skills || []).join(", ")
            });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 100 * 1024) {
                alert("Image size too large! Keep it under 100KB.");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, profilePicture: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                ...formData,
                skills: formData.skills.split(',').map((s: string) => s.trim()).filter(Boolean)
            };
            const response = await fetch("/api/user/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (data.success) {
                setUser(data.data);
                alert("Profile updated successfully!");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black tracking-tight">My Profile</h2>
                    <p className="text-foreground/50 font-medium">Manage your professional identity</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Form */}
                <div className="lg:col-span-2 glass-card p-8 rounded-3xl border-t-4 border-t-primary">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="flex flex-col sm:flex-row items-center gap-8">
                            <div className="relative group">
                                <div className="h-32 w-32 rounded-3xl overflow-hidden bg-slate-100 border-4 border-white dark:border-slate-800 shadow-xl flex items-center justify-center transition-transform group-hover:scale-105 duration-300">
                                    {formData.profilePicture ? (
                                        <img src={formData.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                                    ) : (
                                        <UserCircleIcon className="h-20 w-20 text-slate-300" />
                                    )}
                                </div>
                                <label className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-xl shadow-lg cursor-pointer hover:scale-110 transition-transform">
                                    <RocketLaunchIcon className="w-5 h-5" />
                                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                                </label>
                            </div>
                            <div className="flex-1 text-center sm:text-left">
                                <h3 className="text-xl font-bold mb-1">Update Photo</h3>
                                <p className="text-sm text-foreground/50 mb-4">PNG or JPG, max 100KB for best performance.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-foreground/40 ml-1">Full Name</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    type="text"
                                    className="w-full rounded-2xl border-none bg-slate-100/50 dark:bg-slate-800/50 px-5 py-4 font-semibold focus:ring-2 focus:ring-primary/50 transition-all"
                                    placeholder="e.g. John Doe"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-foreground/40 ml-1">Experience</label>
                                <input
                                    name="experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    type="text"
                                    className="w-full rounded-2xl border-none bg-slate-100/50 dark:bg-slate-800/50 px-5 py-4 font-semibold focus:ring-2 focus:ring-primary/50 transition-all"
                                    placeholder="e.g. 5 Years"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-foreground/40 ml-1">Location</label>
                                <input
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    type="text"
                                    className="w-full rounded-2xl border-none bg-slate-100/50 dark:bg-slate-800/50 px-5 py-4 font-semibold focus:ring-2 focus:ring-primary/50 transition-all"
                                    placeholder="e.g. Mumbai"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-foreground/40 ml-1">Mobile Number</label>
                                <input
                                    type="text"
                                    value={user?.mobile || ""}
                                    disabled
                                    className="w-full rounded-2xl border-none bg-slate-200/50 dark:bg-slate-900/50 px-5 py-4 font-semibold text-foreground/40 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 ml-1">Skills (comma-separated)</label>
                            <input
                                name="skills"
                                value={formData.skills}
                                onChange={handleChange}
                                type="text"
                                className="w-full rounded-2xl border-none bg-slate-100/50 dark:bg-slate-800/50 px-5 py-4 font-semibold focus:ring-2 focus:ring-primary/50 transition-all"
                                placeholder="e.g. Cooking, Cleaning, Driving, Plumbing"
                            />
                            {formData.skills && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {formData.skills.split(',').map((s: string) => s.trim()).filter(Boolean).map((skill: string, i: number) => (
                                        <span key={i} className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-xs font-bold">{skill}</span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto px-10 py-4 bg-primary text-white rounded-2xl font-black shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Update Profile'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Sidebar Stats */}
                <div className="space-y-6">
                    <div className="glass-card p-6 rounded-3xl border-b-4 border-b-yellow-500">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-lg">My Level</h3>
                            <span className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center font-black">
                                <StarIcon className="w-6 h-6" />
                            </span>
                        </div>
                        <div className="mb-4">
                            <span className="px-3 py-1 bg-yellow-500 text-white rounded-full text-xs font-black uppercase tracking-widest">
                                {user?.skillLevel || 'Beginner'}
                            </span>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-foreground/40">
                                <span>Progress to Junior</span>
                                <span>45%</span>
                            </div>
                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-yellow-500 w-[45%] rounded-full shadow-lg shadow-yellow-500/20 transition-all duration-1000"></div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 rounded-3xl">
                        <h3 className="font-bold mb-4">Quick Stats</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center">
                                <p className="text-2xl font-black text-primary">{user?.trustScore || 0}</p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Trust</p>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-center">
                                <p className="text-2xl font-black text-yellow-500">{user?.averageRating || 0}</p>
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Rating</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function JobsSection({ user }: { user: any }) {
    const [jobs, setJobs] = useState<any[]>([]);
    const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [applyingId, setApplyingId] = useState<string | null>(null);
    const [selectedJob, setSelectedJob] = useState<any>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const skillLevel = user?.skillLevel || 'beginner';
                const [jobsRes, appsRes] = await Promise.all([
                    fetch(`/api/jobs?workerSkillLevel=${skillLevel}`),
                    fetch("/api/user/applications")
                ]);

                const jobsData = await jobsRes.json();
                if (jobsData.success) setJobs(jobsData.data);

                const appsData = await appsRes.json();
                if (appsData.success) {
                    const ids = new Set(appsData.data.map((app: any) => app.job?._id).filter((id: any) => id));
                    setAppliedJobIds(ids as Set<string>);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user?.skillLevel]);

    const handleApply = async (jobId: string) => {
        if (!user) return;
        setApplyingId(jobId);
        try {
            const response = await fetch(`/api/jobs/${jobId}/apply`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ applicantMobile: user.mobile }),
            });
            if (response.ok) {
                setAppliedJobIds(prev => new Set(prev).add(jobId));
            }
        } catch (error) {
            console.error("Error applying:", error);
        } finally {
            setApplyingId(null);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black tracking-tight">Job Opportunities</h2>
                    <p className="text-foreground/50 font-medium italic">Matching your level: <span className="text-primary font-bold capitalize">{user?.skillLevel || 'Beginner'}</span></p>
                </div>
                
                <div className="flex gap-3">
                    <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/30" />
                        <input 
                            type="text" 
                            placeholder="Search roles..." 
                            className="pl-11 pr-5 py-3 rounded-2xl bg-white dark:bg-slate-800 border-none shadow-sm focus:ring-2 focus:ring-primary/30 w-full sm:w-64 font-semibold text-sm"
                        />
                    </div>
                    <button className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:bg-slate-50 transition-colors">
                        <AdjustmentsHorizontalIcon className="w-5 h-5 text-foreground/60" />
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-48 glass-card rounded-3xl animate-pulse"></div>)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {jobs.length === 0 ? (
                        <div className="col-span-full glass-card p-20 text-center rounded-3xl">
                            <RocketLaunchIcon className="w-16 h-16 mx-auto mb-4 text-primary opacity-20" />
                            <p className="text-xl font-bold opacity-40">No jobs found for your level yet.</p>
                        </div>
                    ) : (
                        jobs.map((job) => {
                            const isApplied = appliedJobIds.has(job._id);
                            return (
                                <div key={job._id} className="glass-card group p-8 rounded-3xl hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-500 border-t-2 border-transparent hover:border-primary/20">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex gap-4">
                                            <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center p-0.5 shadow-inner">
                                                {job.recruiter?.profilePicture ? (
                                                    <img src={job.recruiter.profilePicture} alt="Recruiter" className="h-full w-full object-cover rounded-xl" />
                                                ) : (
                                                    <span className="text-primary font-black text-xl">{job.recruiter?.name?.charAt(0) || "R"}</span>
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-black text-foreground group-hover:text-primary transition-colors">{job.title}</h3>
                                                <p className="text-sm font-bold text-foreground/40">{job.recruiter?.businessName || "Private Client"}</p>
                                            </div>
                                        </div>
                                        <span className="px-4 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-black tracking-tight">{job.salary}</span>
                                    </div>
                                    
                                    <div className="flex flex-wrap gap-4 mb-8">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground/60">
                                            <MapPinIcon className="w-4 h-4" /> {job.location}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground/60">
                                            <CalendarIcon className="w-4 h-4" /> {job.type}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                                            <CheckCircleIcon className="w-4 h-4" /> {job.skillLevelRequired || 'Any Level'}
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleApply(job._id)}
                                            disabled={isApplied || applyingId === job._id}
                                            className={`flex-1 py-4 rounded-2xl font-black text-sm shadow-xl transition-all ${
                                                isApplied 
                                                ? 'bg-slate-100 text-slate-400 cursor-default shadow-none' 
                                                : 'bg-primary text-white shadow-primary/20 hover:scale-[1.02] active:scale-95'
                                            }`}
                                        >
                                            {isApplied ? 'Application Sent' : 'Express Interest'}
                                        </button>
                                        <button 
                                            onClick={() => setSelectedJob(job)}
                                            className="px-6 py-4 glass-card border border-border/50 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-colors"
                                        >
                                            Details
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Premium Job Modal (Simplified for brevity but maintaining style) */}
            {selectedJob && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="glass-card bg-white dark:bg-slate-900 w-full max-w-3xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 space-y-8">
                            <div className="flex items-start justify-between">
                                <div className="flex gap-6">
                                    <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center text-primary font-black text-3xl shadow-inner">
                                        {selectedJob.recruiter?.name?.charAt(0) || "R"}
                                    </div>
                                    <div>
                                        <h2 className="text-4xl font-black tracking-tight mb-2">{selectedJob.title}</h2>
                                        <p className="text-lg font-bold text-foreground/40">{selectedJob.recruiter?.businessName || "Recruiter"}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedJob(null)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                                    <XMarkIcon className="w-8 h-8 opacity-40" />
                                </button>
                            </div>
                            
                            <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] space-y-4">
                                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-primary">Job Description</h4>
                                <p className="text-lg text-foreground/70 leading-relaxed font-medium">{selectedJob.description}</p>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <div className="text-2xl font-black text-emerald-500">{selectedJob.salary} <span className="text-xs text-foreground/30 font-bold uppercase tracking-widest ml-1">Proposed Salary</span></div>
                                <button 
                                    onClick={() => { handleApply(selectedJob._id); setSelectedJob(null); }}
                                    className="px-12 py-5 bg-primary text-white rounded-[1.5rem] font-black shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all"
                                >
                                    Confirm Application
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function ApplicationsSection() {
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const response = await fetch("/api/user/applications");
                const data = await response.json();
                if (data.success) setApplications(data.data);
            } catch (err) { console.error(err); } finally { setLoading(false); }
        };
        fetchApps();
    }, []);

    const getStatusStyle = (status: string) => {
        switch (status) {
            case "Hired": return "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-indigo-200";
            case "Shortlisted": return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200";
            case "Completed": return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200";
            case "Rejected": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200";
            default: return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200";
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-black tracking-tight">Active Track</h2>
                <p className="text-foreground/50 font-medium">Monitoring your ongoing and past applications</p>
            </div>

            <div className="glass-card rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200/50 dark:shadow-none border-border/50">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/30">
                                <th className="px-10 py-6 text-xs font-black uppercase tracking-[0.2em] text-foreground/40">Position</th>
                                <th className="px-10 py-6 text-xs font-black uppercase tracking-[0.2em] text-foreground/40 text-center">Applied On</th>
                                <th className="px-10 py-6 text-xs font-black uppercase tracking-[0.2em] text-foreground/40 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loading ? (
                                [1, 2].map(i => <tr key={i} className="animate-pulse h-20"></tr>)
                            ) : applications.length === 0 ? (
                                <tr><td colSpan={3} className="px-10 py-20 text-center font-bold opacity-30">No applications tracked yet.</td></tr>
                            ) : (
                                applications.map((app) => (
                                    <tr key={app._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td className="px-10 py-6">
                                            <div className="font-black text-lg">{app.job.title}</div>
                                            <div className="text-xs font-bold text-foreground/40">{app.job.location}</div>
                                        </td>
                                        <td className="px-10 py-6 text-center font-bold text-foreground/60">{new Date(app.appliedAt).toLocaleDateString()}</td>
                                        <td className="px-10 py-6 text-right">
                                            <span className={`inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${getStatusStyle(app.status)}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function CoursesSection() {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All");

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await fetch("/api/courses");
                const data = await res.json();
                if (data.success) setCourses(data.data);
            } catch (err) { console.error(err); } finally { setLoading(false); }
        };
        fetchCourses();
    }, []);

    const categories = ["All", ...Array.from(new Set(courses.map(c => c.category)))];
    const filteredCourses = filter === "All" ? courses : courses.filter(c => c.category === filter);

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-gradient">Skill Academy</h2>
                    <p className="text-foreground/50 font-medium italic">Master new skills and unlock higher earning potential</p>
                </div>
                
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {categories.map(cat => (
                        <button 
                            key={cat} 
                            onClick={() => setFilter(cat)}
                            className={`px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                                filter === cat 
                                ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105' 
                                : 'bg-white dark:bg-slate-800 text-foreground/40 hover:text-foreground'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3].map(i => <div key={i} className="h-64 glass-card rounded-[2rem] animate-pulse"></div>)
                ) : (
                    filteredCourses.map((course) => (
                        <div key={course._id} className="glass-card group rounded-[2.5rem] overflow-hidden hover:shadow-[0_20px_50px_rgba(99,102,241,0.15)] transition-all duration-500 flex flex-col h-full border-b-4 border-b-transparent hover:border-b-primary">
                            <div className="h-44 bg-slate-900 relative overflow-hidden flex items-center justify-center">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-purple-500/40 opacity-60 group-hover:opacity-80 transition-opacity"></div>
                                <AcademicCapIcon className="w-20 h-20 text-white opacity-40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500" />
                                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/30">
                                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{course.level}</span>
                                </div>
                            </div>
                            <div className="p-8 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-xl font-black leading-tight group-hover:text-primary transition-colors">{course.title}</h3>
                                </div>
                                <p className="text-sm text-foreground/50 font-medium mb-6 flex-1 line-clamp-2">{course.description}</p>
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                                            <RocketLaunchIcon className="w-4 h-4 text-primary" />
                                        </div>
                                        <span className="text-xs font-bold text-foreground/60">{course.duration}</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">{course.category}</span>
                                </div>
                                <Link 
                                    href={`/dashboard/worker/courses/${course._id}`} 
                                    className="block w-full py-4 text-center bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl group-hover:scale-[1.03] transition-transform"
                                >
                                    Start Mastering
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

function MentorshipSection({ user }: { user: any }) {
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [mentorshipInfo, setMentorshipInfo] = useState<any>(null);
    const [availableMentors, setAvailableMentors] = useState<any[]>([]);

    const fetchMentorshipInfo = async () => {
        try {
            const [infoRes, mentorsRes] = await Promise.all([
                fetch('/api/mentorship'),
                fetch('/api/mentorship?action=available-mentors')
            ]);
            const infoData = await infoRes.json();
            if (infoData.success) setMentorshipInfo(infoData.data);

            const mentorsData = await mentorsRes.json();
            if (mentorsData.success) setAvailableMentors(mentorsData.data);
        } catch (err) {
            console.error("Error fetching mentorship info:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMentorshipInfo();
    }, []);

    const handleToggleAvailability = async () => {
        setActionLoading(true);
        try {
            const response = await fetch('/api/mentorship', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'toggle-availability' }),
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message);
                fetchMentorshipInfo();
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error("Error toggling availability:", error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRequestMentor = async (mentorId: string) => {
        setActionLoading(true);
        try {
            const response = await fetch('/api/mentorship', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'request-mentor', mentorId }),
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message);
                fetchMentorshipInfo();
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error("Error requesting mentor:", error);
        } finally {
            setActionLoading(false);
        }
    };

    const handleLeaveMentor = async () => {
        if (!confirm("Are you sure you want to leave your mentor?")) return;
        setActionLoading(true);
        try {
            const response = await fetch('/api/mentorship', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'leave-mentor' }),
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message);
                fetchMentorshipInfo();
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error("Error leaving mentor:", error);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64 glass-card rounded-3xl">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    const isSenior = user?.skillLevel === 'senior';

    return (
        <div className="space-y-10 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black tracking-tight">Mentorship Program</h2>
                    <p className="text-foreground/50 font-medium italic">
                        {isSenior ? "Guide the next generation of workers" : "Accelerate your career under senior guidance"}
                    </p>
                </div>
            </div>

            {isSenior ? (
                // Senior Mentor View
                <div className="space-y-8">
                    <div className="glass-card p-10 rounded-[3rem] border-l-[10px] border-l-indigo-500 relative overflow-hidden">
                        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                            <div className="space-y-4 text-center md:text-left">
                                <span className="px-4 py-1.5 bg-indigo-500 text-white rounded-full text-xs font-black uppercase tracking-widest">Certified Senior Mentor</span>
                                <h3 className="text-4xl font-black">Empower Others</h3>
                                <p className="text-lg text-foreground/60 max-w-md">Your expertise is valuable. Help junior workers reach their full potential and earn rewards.</p>
                            </div>
                            <div className="flex flex-col items-center gap-4 bg-white/50 dark:bg-slate-800/50 p-8 rounded-3xl backdrop-blur-sm border border-white/20">
                                <div className="text-center">
                                    <p className="text-5xl font-black text-indigo-600">{mentorshipInfo?.mentorshipPoints || 0}</p>
                                    <p className="text-xs font-black uppercase tracking-widest opacity-40 mt-2">Mentorship Points</p>
                                </div>
                                <button
                                    onClick={handleToggleAvailability}
                                    disabled={actionLoading}
                                    className={`w-full px-8 py-4 rounded-2xl font-black text-sm transition-all shadow-xl ${mentorshipInfo?.isMentorAvailable
                                        ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                                        : 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-slate-900/20'
                                        }`}
                                >
                                    {mentorshipInfo?.isMentorAvailable ? '✓ Accepting Mentees' : 'Start Accepting Mentees'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8 rounded-[2.5rem]">
                        <h3 className="text-xl font-black mb-6">Active Mentees ({mentorshipInfo?.mentees?.length || 0})</h3>
                        {mentorshipInfo?.mentees?.length === 0 ? (
                            <div className="text-center py-12 opacity-30">
                                <UsersIcon className="w-16 h-16 mx-auto mb-4" />
                                <p className="font-bold">No mentees assigned yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {mentorshipInfo?.mentees?.map((mentee: any) => (
                                    <div key={mentee._id} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-border/50 flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-700 flex items-center justify-center text-indigo-600 font-black text-xl shadow-sm">
                                            {mentee.name?.charAt(0) || "M"}
                                        </div>
                                        <div>
                                            <p className="font-black">{mentee.name}</p>
                                            <p className="text-xs font-bold opacity-40 capitalize">{mentee.skillLevel} • {mentee.location}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                // Junior/Beginner View
                <div className="space-y-8">
                    {mentorshipInfo?.mentor ? (
                        <div className="glass-card p-10 rounded-[3rem] border-l-[10px] border-l-primary relative overflow-hidden">
                            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
                                <div className="space-y-6">
                                    <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-black uppercase tracking-widest">Your Assigned Mentor</span>
                                    <div className="flex items-center gap-6">
                                        <div className="w-24 h-24 rounded-3xl bg-slate-100 flex items-center justify-center text-primary font-black text-4xl shadow-inner border-4 border-white">
                                            {mentorshipInfo.mentor.name?.charAt(0) || "M"}
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black">{mentorshipInfo.mentor.name}</h3>
                                            <p className="text-lg font-bold text-foreground/40">{mentorshipInfo.mentor.experience || "Senior"} Exp. Senior Partner</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 pt-4">
                                        <button className="px-8 py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-xl shadow-primary/30 hover:scale-105 transition-transform">Schedule Call</button>
                                        <button 
                                            onClick={handleLeaveMentor}
                                            disabled={actionLoading}
                                            className="px-6 py-4 glass-card rounded-2xl font-bold text-sm text-red-500 hover:bg-red-50 transition-colors"
                                        >
                                            Leave Mentor
                                        </button>
                                    </div>
                                </div>
                                <div className="bg-white/40 dark:bg-slate-800/40 rounded-[2rem] p-8 backdrop-blur-md">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-primary mb-6">Mentorship Progress</h4>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center font-bold">
                                            <span>Training Status</span>
                                            <span className="text-primary">In Progress</span>
                                        </div>
                                        <div className="h-3 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                                            <div className="h-full bg-primary w-[45%] rounded-full shadow-lg shadow-primary/20"></div>
                                        </div>
                                        <div className="pt-4 grid grid-cols-2 gap-4">
                                            <div className="text-center p-4 bg-slate-50/50 rounded-2xl">
                                                <p className="text-xl font-black leading-none">{mentorshipInfo.mentor.averageRating || 0}</p>
                                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Mentor Rating</p>
                                            </div>
                                            <div className="text-center p-4 bg-slate-50/50 rounded-2xl">
                                                <p className="text-xl font-black leading-none">{mentorshipInfo.mentor.location || "N/A"}</p>
                                                <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Location</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="glass-card p-12 text-center rounded-[3rem] border-t-8 border-t-indigo-100">
                                <UsersIcon className="w-20 h-20 mx-auto mb-6 text-primary opacity-30" />
                                <h3 className="text-3xl font-black mb-4">Finding Your Perfect Mentor</h3>
                                <p className="text-lg text-foreground/50 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
                                    We match you with a senior partner who specializes in your skills. This hands-on guidance is key to unlocking Junior and Senior levels.
                                </p>
                            </div>

                            {availableMentors.length > 0 && (
                                <div className="space-y-6">
                                    <h3 className="text-xl font-black px-2">Available Senior Mentors</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {availableMentors.map((mentor) => (
                                            <div key={mentor._id} className="glass-card p-8 rounded-[2.5rem] flex flex-col items-center text-center group hover:-translate-y-1 transition-transform">
                                                <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center text-primary font-black text-3xl mb-6 shadow-inner group-hover:scale-110 transition-transform">
                                                    {mentor.name?.charAt(0) || "M"}
                                                </div>
                                                <h4 className="text-xl font-black mb-2">{mentor.name}</h4>
                                                <p className="text-sm font-bold opacity-40 mb-6">{mentor.location} • {mentor.menteesCount} Mentees</p>
                                                <button
                                                    onClick={() => handleRequestMentor(mentor._id)}
                                                    disabled={actionLoading}
                                                    className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                                >
                                                    Request Mentorship
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
