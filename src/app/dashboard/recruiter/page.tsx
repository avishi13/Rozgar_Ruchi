"use client";

import React, { useState, useEffect, useRef } from "react";
import {
    PlusCircleIcon,
    ClipboardDocumentListIcon,
    UsersIcon,
    Bars3Icon,
    XMarkIcon,
    PencilSquareIcon,
    TrashIcon,
    UserCircleIcon,
    SparklesIcon,
    MagnifyingGlassIcon,
    CheckBadgeIcon
} from "@heroicons/react/24/outline";
import DashboardLayout from "@/components/DashboardLayout";

export default function RecruiterDashboard() {
    const [activeTab, setActiveTab] = useState("my-jobs");

    // Shared State
    const [user, setUser] = useState<any>(null);
    const [editingJob, setEditingJob] = useState<any>(null);
    const [viewingJobId, setViewingJobId] = useState<string | null>(null);
    const [matchingJobId, setMatchingJobId] = useState<string | null>(null);
    const [aiJobData, setAiJobData] = useState<any>(null);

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

    const handleEditJob = (job: any) => {
        setEditingJob(job);
        setActiveTab("post-job");
    };

    const handleViewApplicants = (jobId: string) => {
        setViewingJobId(jobId);
        setActiveTab("applications");
    };

    const handleFindWorkers = (jobId: string) => {
        setMatchingJobId(jobId);
        setActiveTab("find-workers");
    };

    const handleAiCreateJob = (data: any) => {
        setAiJobData(data);
        setActiveTab("post-job");
    };

    const menuItems = [
        { id: "ai-assistant", label: "AI Assistant", icon: SparklesIcon },
        { id: "post-job", label: "Post a Job", icon: PlusCircleIcon },
        { id: "my-jobs", label: "My Jobs", icon: ClipboardDocumentListIcon },
        { id: "applications", label: "Applications", icon: UsersIcon },
        { id: "find-workers", label: "Find Workers", icon: MagnifyingGlassIcon },
        { id: "profile", label: "Profile", icon: UserCircleIcon },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case "ai-assistant":
                return <AIAssistantSection onCreateJob={handleAiCreateJob} />;
            case "post-job":
                return <PostJobSection user={user} editingJob={editingJob} setEditingJob={setEditingJob} setActiveTab={setActiveTab} aiJobData={aiJobData} setAiJobData={setAiJobData} />;
            case "my-jobs":
                return <MyJobsSection user={user} onEdit={handleEditJob} onViewApplicants={handleViewApplicants} onFindWorkers={handleFindWorkers} />;
            case "applications":
                return <ApplicationsSection jobId={viewingJobId} />;
            case "find-workers":
                return <MatchedWorkersSection jobId={matchingJobId} />;
            case "profile":
                return <ProfileSection user={user} setUser={setUser} />;
            default:
                return <MyJobsSection user={user} onEdit={handleEditJob} onViewApplicants={handleViewApplicants} onFindWorkers={handleFindWorkers} />;
        }
    };

    return (
        <DashboardLayout
            title="Recruiter Dashboard"
            userName={user?.name || "Recruiter"}
            userRole="Employer"
            profilePicture={user?.profilePicture}
            menuItems={menuItems}
            activeTab={activeTab}
            setActiveTab={(id) => {
                setActiveTab(id);
                if (id === 'post-job') setEditingJob(null);
                if (id === 'applications') setViewingJobId(null);
            }}
        >
            {renderContent()}
        </DashboardLayout>
    );
}

function ProfileSection({ user, setUser }: { user: any, setUser: any }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        businessName: "",
        location: "",
        profilePicture: ""
    });

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                businessName: user.businessName || "",
                location: user.location || "",
                profilePicture: user.profilePicture || ""
            });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 100 * 1024) { // 100KB limit
                alert("Image size too large! Please choose an image under 100KB.");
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
            const response = await fetch("/api/user/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await response.json();
            if (data.success) {
                setUser(data.data);
                alert("Profile updated successfully!");
            } else {
                alert("Failed to update profile");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Profile Settings</h2>
                <p className="text-foreground/50 font-medium">Manage your recruiter and business details</p>
            </div>

            <div className="glass-card p-10 rounded-3xl">
                <form onSubmit={handleSubmit} className="space-y-10 max-w-2xl">
                    <div className="flex flex-col md:flex-row items-center gap-10">
                        <div className="relative group">
                            <div className="h-32 w-32 rounded-3xl overflow-hidden bg-slate-50 dark:bg-slate-800 border-4 border-white dark:border-slate-700 shadow-2xl flex items-center justify-center">
                                {formData.profilePicture ? (
                                    <img src={formData.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                                ) : (
                                    <UserCircleIcon className="h-20 w-20 text-slate-200" />
                                )}
                            </div>
                            <label className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-xl shadow-lg cursor-pointer hover:scale-110 transition-transform">
                                <PlusCircleIcon className="w-5 h-5" />
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            </label>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-xl font-bold mb-1">Business Profile Picture</h3>
                            <p className="text-sm text-foreground/40 font-medium">This will be visible to all workers and applicants. Use a professional photo or business logo.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Full Name</label>
                            <input
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                type="text"
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Business Name</label>
                            <input
                                name="businessName"
                                value={formData.businessName}
                                onChange={handleChange}
                                type="text"
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Location</label>
                            <input
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                type="text"
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2 opacity-50">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Mobile Number</label>
                            <input
                                type="text"
                                value={user?.mobile || ""}
                                disabled
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-6">
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-10 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function PostJobSection({ user, editingJob, setEditingJob, setActiveTab, aiJobData, setAiJobData }: { user: any, editingJob?: any, setEditingJob: any, setActiveTab: any, aiJobData?: any, setAiJobData?: any }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        salary: "",
        location: "",
        experience: "Fresher",
        type: "Full-time",
        skillLevelRequired: "any",
        serviceCategory: "",
        description: "",
        postedBy: ""
    });

    useEffect(() => {
        if (editingJob) {
            setFormData({
                title: editingJob.title,
                salary: editingJob.salary,
                location: editingJob.location,
                experience: editingJob.experience,
                type: editingJob.type,
                skillLevelRequired: editingJob.skillLevelRequired || 'any',
                serviceCategory: editingJob.serviceCategory || '',
                description: editingJob.description,
                postedBy: editingJob.postedBy
            });
        } else if (aiJobData) {
            setFormData(prev => ({
                ...prev,
                title: aiJobData.suggestedTitle || prev.title,
                description: aiJobData.suggestedDescription || prev.description,
                skillLevelRequired: aiJobData.skillLevel || prev.skillLevelRequired,
                serviceCategory: aiJobData.serviceCategory || prev.serviceCategory,
                postedBy: user?.mobile || prev.postedBy,
                location: user?.location || prev.location
            }));
            if (setAiJobData) setAiJobData(null);
        } else if (user) {
            setFormData(prev => ({
                ...prev,
                postedBy: user.mobile || "",
                location: user.location || prev.location
            }));
        }
    }, [editingJob, user, aiJobData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = editingJob ? `/api/jobs/${editingJob._id}` : "/api/jobs";
            const method = editingJob ? "PATCH" : "POST";
            const response = await fetch(url, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (response.ok) {
                alert(editingJob ? "Job updated successfully! 🎉" : "Job posted successfully! 🎉");
                setEditingJob(null);
                setActiveTab("my-jobs");
            }
        } catch (error) {
            console.error("Error saving job:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                    <PlusCircleIcon className="w-8 h-8" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">{editingJob ? "Edit Job" : "Create New Job"}</h2>
                    <p className="text-foreground/50 font-medium">Define your requirements for the perfect worker</p>
                </div>
            </div>

            <div className="glass-card p-10 rounded-3xl">
                <form onSubmit={handleSubmit} className="space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Job Title</label>
                            <input
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                type="text"
                                placeholder="e.g. Skilled Home Cook, Senior AC Technician"
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all text-lg"
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Monthly Salary Range</label>
                            <input
                                name="salary"
                                value={formData.salary}
                                onChange={handleChange}
                                type="text"
                                placeholder="e.g. ₹15,000 - ₹20,000"
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Job Location</label>
                            <input
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                type="text"
                                placeholder="e.g. Bandra West, Mumbai"
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Required Experience</label>
                            <select
                                name="experience"
                                value={formData.experience}
                                onChange={handleChange}
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            >
                                <option>Fresher</option>
                                <option>1-2 Years</option>
                                <option>3-5 Years</option>
                                <option>5+ Years</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Skill Level Requirement</label>
                            <select
                                name="skillLevelRequired"
                                value={formData.skillLevelRequired}
                                onChange={handleChange}
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                            >
                                <option value="any">Any Level</option>
                                <option value="beginner">Beginner Only</option>
                                <option value="junior">Junior or Above</option>
                                <option value="senior">Senior Only</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-foreground/40 px-1">Job Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={6}
                            placeholder="Detailed job responsibilities, working hours, and any special requirements..."
                            className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-3xl px-5 py-4 font-bold focus:ring-2 ring-primary/20 transition-all"
                        ></textarea>
                    </div>

                    <div className="flex justify-end gap-4 pt-6 border-t border-border/50">
                        {editingJob && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingJob(null);
                                    setActiveTab("my-jobs");
                                }}
                                className="px-8 py-4 glass border-border text-foreground/60 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-50 transition-all"
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-12 py-4 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : (editingJob ? 'Update Job Posting' : 'Post Job Now')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function MyJobsSection({ user, onEdit, onViewApplicants, onFindWorkers }: { user: any, onEdit: (job: any) => void, onViewApplicants: (id: string) => void, onFindWorkers: (id: string) => void }) {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showClosed, setShowClosed] = useState(false);

    const fetchJobs = async () => {
        if (!user?.mobile) return;
        try {
            const response = await fetch(`/api/jobs?postedBy=${user.mobile}`);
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
        if (user) fetchJobs();
    }, [user]);

    const handleClose = async (jobId: string) => {
        try {
            const response = await fetch(`/api/jobs/${jobId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "Closed" }),
            });
            if (response.ok) fetchJobs();
        } catch (error) {
            console.error("Error closing job:", error);
        }
    };

    if (loading) return <div className="p-6 text-center text-gray-500">Loading jobs...</div>;

    const displayedJobs = jobs.filter(job => showClosed ? job.status === 'Closed' : job.status === 'Active');

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">{showClosed ? "Closed Postings" : "Your Active Jobs"}</h2>
                    <p className="text-foreground/50 font-medium">Manage your listings and track applicant progress</p>
                </div>
                <button
                    onClick={() => setShowClosed(!showClosed)}
                    className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
                >
                    {showClosed ? "View Active" : "View Archive"}
                </button>
            </div>

            <div className="grid gap-6">
                {displayedJobs.length === 0 ? (
                    <div className="text-center py-20 glass-card rounded-3xl border-dashed">
                        <ClipboardDocumentListIcon className="w-16 h-16 mx-auto mb-4 opacity-10" />
                        <p className="text-foreground/40 font-bold uppercase tracking-widest text-sm">No {showClosed ? "closed" : "active"} jobs found</p>
                    </div>
                ) : (
                    displayedJobs.map((job) => (
                        <div key={job._id} className="glass-card p-8 rounded-3xl group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 border-l-4 border-l-primary">
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-black">{job.title}</h3>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${job.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                            {job.status}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-sm font-bold text-foreground/40">
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
                                            {job.location}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
                                            {job.salary}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>
                                            {new Date(job.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                                    <button
                                        onClick={() => onEdit(job)}
                                        className="flex-1 lg:flex-none p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-foreground/60 hover:text-primary hover:bg-primary/5 transition-all"
                                        title="Edit Job"
                                    >
                                        <PencilSquareIcon className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleClose(job._id)}
                                        className="flex-1 lg:flex-none p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-foreground/60 hover:text-orange-500 hover:bg-orange-50 transition-all"
                                        title="Close Job"
                                    >
                                        <XMarkIcon className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => onFindWorkers(job._id)}
                                        className="flex-1 lg:flex-none px-5 py-3 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-105 transition-all"
                                    >
                                        Find Matches
                                    </button>
                                    <button
                                        onClick={() => onViewApplicants(job._id)}
                                        className="flex-[2] lg:flex-none px-6 py-3 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                                    >
                                        View Applicants
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

function ApplicationsSection({ jobId }: { jobId: string | null }) {
    const [applicants, setApplicants] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [ratingWorker, setRatingWorker] = useState<any>(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    const fetchApplicants = async () => {
        if (!jobId) return;
        setLoading(true);
        try {
            const response = await fetch(`/api/jobs/${jobId}/applicants`);
            const data = await response.json();
            if (data.success) {
                setApplicants(data.data);
            }
        } catch (error) {
            console.error("Error fetching applicants:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (jobId) fetchApplicants();
        else setApplicants([]);
    }, [jobId]);

    const handleStatusUpdate = async (applicationId: string, newStatus: string) => {
        try {
            const response = await fetch(`/api/applications/${applicationId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (response.ok) fetchApplicants();
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleSubmitReview = async () => {
        if (!ratingWorker || !jobId) return;
        setSubmittingReview(true);
        try {
            const response = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    workerId: ratingWorker._id,
                    jobId: jobId,
                    rating: rating,
                    comment: comment,
                }),
            });
            if (response.ok) {
                alert("Review submitted! ✨");
                setRatingWorker(null);
            }
        } catch (error) {
            console.error("Error submitting review:", error);
        } finally {
            setSubmittingReview(false);
        }
    };

    if (!jobId) {
        return (
            <div className="text-center py-20 glass-card rounded-3xl border-dashed">
                <UsersIcon className="w-16 h-16 mx-auto mb-4 opacity-10" />
                <p className="text-foreground/40 font-bold uppercase tracking-widest text-sm">Select a job to manage applicants</p>
            </div>
        );
    }

    if (loading) return <div className="p-6 text-center text-gray-500">Loading applicants...</div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">Recent Applications</h2>
                <p className="text-foreground/50 font-medium">Evaluate and hire the best workers for your job</p>
            </div>

            <div className="glass-card rounded-3xl overflow-hidden border border-border/50">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-border/50">
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">Applicant</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">Level & Rating</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-4 text-[10px] font-black text-foreground/40 uppercase tracking-widest text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                        {applicants.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-10 text-center text-foreground/40 font-medium">No one has applied for this position yet.</td>
                            </tr>
                        ) : (
                            applicants.map((app) => (
                                <tr key={app._id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-sm">{app.applicant.name}</div>
                                        <div className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">{app.applicant.mobile}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                                app.applicant.skillLevel === 'senior' ? 'bg-purple-50 text-purple-600' :
                                                app.applicant.skillLevel === 'junior' ? 'bg-blue-50 text-blue-600' :
                                                'bg-emerald-50 text-emerald-600'
                                            }`}>
                                                {app.applicant.skillLevel || 'Beginner'}
                                            </span>
                                            <span className="text-yellow-500 font-bold text-xs">⭐ {app.applicant.averageRating || 0}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                            app.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' :
                                            app.status === 'In Progress' ? 'bg-cyan-50 text-cyan-600' :
                                            app.status === 'Hired' ? 'bg-indigo-50 text-indigo-600' :
                                            'bg-yellow-50 text-yellow-600'
                                        }`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {app.status === 'Pending' && (
                                                <button onClick={() => handleStatusUpdate(app._id, 'Shortlisted')} className="px-3 py-1.5 bg-primary/10 text-primary rounded-xl font-bold text-[10px] uppercase hover:bg-primary hover:text-white transition-all">Shortlist</button>
                                            )}
                                            {app.status === 'Shortlisted' && (
                                                <button onClick={() => handleStatusUpdate(app._id, 'Hired')} className="px-3 py-1.5 bg-emerald-500 text-white rounded-xl font-bold text-[10px] uppercase hover:scale-105 transition-all">Hire</button>
                                            )}
                                            {app.status === 'Hired' && (
                                                <button onClick={() => handleStatusUpdate(app._id, 'In Progress')} className="px-3 py-1.5 bg-cyan-500 text-white rounded-xl font-bold text-[10px] uppercase hover:scale-105 transition-all">Start Work</button>
                                            )}
                                            {app.status === 'In Progress' && (
                                                <button onClick={() => handleStatusUpdate(app._id, 'Completed')} className="px-3 py-1.5 bg-emerald-600 text-white rounded-xl font-bold text-[10px] uppercase hover:scale-105 transition-all">Complete</button>
                                            )}
                                            {app.status === 'Completed' && (
                                                <button onClick={() => setRatingWorker(app.applicant)} className="px-3 py-1.5 bg-amber-400 text-white rounded-xl font-bold text-[10px] uppercase hover:scale-105 transition-all">Rate</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Rating Modal */}
            {ratingWorker && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="glass-card p-8 rounded-3xl max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300">
                        <h3 className="text-2xl font-bold mb-6">Rate {ratingWorker.name}</h3>
                        <div className="space-y-6">
                            <div className="flex justify-center gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className={`text-4xl transition-transform hover:scale-125 ${star <= rating ? 'text-yellow-400' : 'text-slate-200'}`}
                                    >
                                        ⭐
                                    </button>
                                ))}
                            </div>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Add a comment about their work..."
                                className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-4 py-3 font-medium text-sm focus:ring-2 ring-primary/20"
                                rows={3}
                            />
                            <div className="flex gap-3">
                                <button onClick={() => setRatingWorker(null)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold text-xs uppercase tracking-widest">Cancel</button>
                                <button onClick={handleSubmitReview} disabled={submittingReview} className="flex-1 py-3 bg-primary text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-primary/20">
                                    {submittingReview ? '...' : 'Submit'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function AIAssistantSection({ onCreateJob }: { onCreateJob: (data: any) => void }) {
    const [problemText, setProblemText] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");
    const [listening, setListening] = useState(false);
    const recognitionRef = useRef<any>(null);

    const handleAnalyze = async () => {
        if (!problemText.trim()) return;
        setLoading(true);
        setError("");
        try {
            const response = await fetch("/api/ai/identify-service", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ problemDescription: problemText }),
            });
            const data = await response.json();
            if (data.success) setResult(data.data);
            else setError(data.error);
        } catch (err) {
            setError("Failed to connect to AI.");
        } finally {
            setLoading(false);
        }
    };

    const toggleVoice = () => {
        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
            return;
        }
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;
        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.onresult = (event: any) => {
            setProblemText(event.results[0][0].transcript);
            setListening(false);
        };
        recognition.onend = () => setListening(false);
        recognitionRef.current = recognition;
        recognition.start();
        setListening(true);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-500 text-white rounded-2xl shadow-lg shadow-indigo-500/20">
                    <SparklesIcon className="w-8 h-8" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">AI Hiring Assistant</h2>
                    <p className="text-foreground/50 font-medium">Describe your need, we'll suggest the perfect role</p>
                </div>
            </div>

            <div className="glass-card p-8 rounded-3xl">
                <div className="relative group">
                    <textarea
                        value={problemText}
                        onChange={(e) => setProblemText(e.target.value)}
                        rows={5}
                        placeholder='e.g. "I need someone to fix a deep leak in my kitchen wall and also check the main supply line."'
                        className="w-full bg-slate-50 dark:bg-slate-900/50 border-none rounded-2xl px-6 py-5 font-bold text-lg focus:ring-2 ring-primary/20 transition-all placeholder:opacity-30"
                    />
                    <button
                        onClick={toggleVoice}
                        className={`absolute bottom-4 right-4 p-4 rounded-2xl transition-all ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-700 text-foreground/40 hover:bg-primary hover:text-white shadow-xl'}`}
                    >
                        <span className="text-xl">🎙️</span>
                    </button>
                </div>

                <div className="mt-6 flex gap-4">
                    <button
                        onClick={handleAnalyze}
                        disabled={loading || !problemText}
                        className="flex-1 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-500/20 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Analyzing Need...' : '✨ Optimize with AI'}
                    </button>
                    {problemText && (
                        <button onClick={() => { setProblemText(""); setResult(null); }} className="px-6 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold text-xs uppercase tracking-widest">Reset</button>
                    )}
                </div>
            </div>

            {result && (
                <div className="glass-card rounded-3xl overflow-hidden border-2 border-primary/20 animate-in zoom-in-95 duration-500">
                    <div className="bg-primary p-6 text-white">
                        <div className="flex items-center gap-3">
                            <CheckBadgeIcon className="w-6 h-6" />
                            <h3 className="font-black uppercase tracking-widest">AI Recommendations</h3>
                        </div>
                    </div>
                    <div className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl">
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 mb-1">Service Type</p>
                                <p className="text-lg font-black">{result.serviceCategory}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl">
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 mb-1">Required Level</p>
                                <p className="text-lg font-black capitalize">{result.skillLevel}</p>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl">
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 mb-1">Job Complexity</p>
                                <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-[10px] font-black uppercase tracking-widest">{result.estimatedComplexity}</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 px-1">Suggested Title</p>
                                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl font-bold">{result.suggestedTitle}</div>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30 px-1">Optimized Description</p>
                                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl text-sm font-medium leading-relaxed">{result.suggestedDescription}</div>
                            </div>
                        </div>

                        <button
                            onClick={() => onCreateJob(result)}
                            className="w-full py-5 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                        >
                            Draft Job Posting with These Details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function MatchedWorkersSection({ jobId }: { jobId: string | null }) {
    const [workers, setWorkers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [jobTitle, setJobTitle] = useState("");

    useEffect(() => {
        if (!jobId) return;
        const fetchData = async () => {
            setLoading(true);
            try {
                const [workersRes, jobRes] = await Promise.all([
                    fetch(`/api/ai/match-workers?jobId=${jobId}`),
                    fetch(`/api/jobs/${jobId}`)
                ]);
                const workersData = await workersRes.json();
                const jobData = await jobRes.json();
                if (workersData.success) setWorkers(workersData.data);
                if (jobData.success) setJobTitle(jobData.data.title);
            } catch (err) { }
            finally { setLoading(false); }
        };
        fetchData();
    }, [jobId]);

    if (!jobId) return (
        <div className="text-center py-20 glass-card rounded-3xl border-dashed">
            <MagnifyingGlassIcon className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p className="text-foreground/40 font-bold uppercase tracking-widest text-sm">Select a job to find best matches</p>
        </div>
    );

    if (loading) return <div className="p-10 text-center animate-pulse">Searching for experts...</div>;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-bold tracking-tight">AI Smart Matching</h2>
                <p className="text-foreground/50 font-medium">Top workers suited for <span className="text-primary font-black">{jobTitle}</span></p>
            </div>

            <div className="grid gap-6">
                {workers.map((worker, i) => (
                    <div key={worker._id} className="glass-card p-8 rounded-3xl group hover:border-primary/50 transition-all duration-500">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                            <div className="flex items-center gap-6 flex-1">
                                <div className="relative">
                                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-3xl font-black text-primary shadow-inner">
                                        {worker.name?.charAt(0)}
                                    </div>
                                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl flex items-center justify-center text-xs font-black shadow-xl">
                                        #{i+1}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-black mb-1">{worker.name}</h3>
                                    <div className="flex items-center gap-3">
                                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-black uppercase tracking-widest text-foreground/40">{worker.skillLevel}</span>
                                        <span className="text-yellow-500 font-bold text-sm">⭐ {worker.averageRating}</span>
                                        <span className="text-foreground/40 font-bold text-sm">📍 {worker.location}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {worker.skills?.slice(0, 4).map((s: string) => (
                                            <span key={s} className="px-3 py-1 bg-primary/5 text-primary rounded-lg text-[10px] font-black uppercase tracking-widest">{s}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="w-full md:w-auto text-right space-y-3">
                                <div>
                                    <p className="text-4xl font-black text-primary">{worker.matchScore}%</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-foreground/30">AI Match Score</p>
                                </div>
                                <button className="w-full md:w-auto px-8 py-3 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 transition-all">
                                    Contact Now
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
