"use client";

import { useState, useRef, useEffect } from "react";
import { CheckCircleIcon, PlayCircleIcon, ArrowLeftIcon, TrophyIcon } from "@heroicons/react/24/solid";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function CoursePlayer() {
    const params = useParams();
    const courseId = params.courseId as string;
    
    const [course, setCourse] = useState<any>(null);
    const [currentLectureIndex, setCurrentLectureIndex] = useState(0);
    const [completedLectures, setCompletedLectures] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    // Fetch course data and progress
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Course Details
                const courseRes = await fetch(`/api/courses/${courseId}`);
                const courseData = await courseRes.json();
                
                if (courseData.success) {
                    setCourse(courseData.data);
                }

                // Fetch Progress
                const progressRes = await fetch(`/api/courses/progress?courseId=${courseId}`);
                const progressData = await progressRes.json();
                
                if (progressData.success && progressData.data) {
                    setCompletedLectures(progressData.data.completedLectures || []);
                } else {
                    // Enroll if not enrolled
                    await fetch('/api/courses/progress', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ courseId }),
                    });
                }
            } catch (error) {
                console.error("Error fetching course data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [courseId]);

    // Sync progress with backend
    const syncProgress = async (lectureIndex: number, action: 'complete' | 'uncomplete') => {
        setSyncing(true);
        try {
            const response = await fetch('/api/courses/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ courseId, lectureId: lectureIndex, action }),
            });
            const data = await response.json();
            if (data.success) {
                setCompletedLectures(data.data.completedLectures || []);
            }
        } catch (error) {
            console.error("Error syncing progress:", error);
        } finally {
            setSyncing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!course) {
        return <div className="p-8 text-center">Course not found</div>;
    }

    const currentLecture = course.modules[currentLectureIndex];
    const progress = Math.round((completedLectures.length / course.modules.length) * 100);
    const isCompleted = progress === 100;

    const toggleComplete = (index: number) => {
        const action = completedLectures.includes(index) ? 'uncomplete' : 'complete';
        syncProgress(index, action);
    };

    const isLocalVideo = (url: string) => {
        return url.startsWith('/');
    };

    const handleDownloadCertificate = () => {
        window.open(`/api/courses/certificate?courseId=${courseId}`, '_blank');
    };

    const getYouTubeEmbedUrl = (videoId: string) => {
        // Sanitize videoId in case it's a full URL or has extra params
        let cleanId = videoId;
        if (videoId.includes('v=')) {
            cleanId = videoId.split('v=')[1].split('&')[0];
        } else if (videoId.includes('youtu.be/')) {
            cleanId = videoId.split('youtu.be/')[1].split('?')[0];
        }
        
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        return `https://www.youtube.com/embed/${cleanId}?autoplay=1&rel=0&origin=${encodeURIComponent(origin)}`;
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 shadow-sm px-6 py-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/worker" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                        <ArrowLeftIcon className="w-6 h-6" />
                    </Link>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{course.title}</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Instructor: {course.instructor}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {isCompleted && (
                        <button
                            onClick={handleDownloadCertificate}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg animate-pulse"
                        >
                            <TrophyIcon className="w-5 h-5" />
                            <span className="hidden sm:inline">Download Certificate</span>
                            <span className="sm:hidden">🏆</span>
                        </button>
                    )}
                    <div className="text-right hidden sm:block">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {progress}% Complete {syncing && <span className="text-xs text-gray-400">(syncing...)</span>}
                        </div>
                        <div className="w-32 h-2 bg-gray-200 rounded-full mt-1 overflow-hidden">
                            <div className={`h-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-indigo-500'}`} style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Main Video Area */}
                <main className="flex-1 bg-black flex flex-col justify-center relative">
                    {isLocalVideo(currentLecture.videoUrl) ? (
                        <video
                            key={currentLecture.videoUrl}
                            controls
                            autoPlay
                            className="w-full h-full max-h-[calc(100vh-140px)] object-contain"
                            src={currentLecture.videoUrl}
                        >
                            Your browser does not support the video tag.
                        </video>
                    ) : (
                        <iframe
                            key={currentLecture.videoUrl}
                            className="w-full h-full max-h-[calc(100vh-140px)]"
                            src={getYouTubeEmbedUrl(currentLecture.videoUrl)}
                            title={currentLecture.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    )}
                </main>

                {/* Sidebar Playlist */}
                <aside className="w-full lg:w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="font-bold text-gray-900 dark:text-white mb-2">Course Content</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{completedLectures.length} / {course.modules.length} Lectures Completed</p>
                        {isCompleted && (
                            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                                <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-medium">
                                    <TrophyIcon className="w-5 h-5" />
                                    Course Completed! 🎉
                                </div>
                                <button
                                    onClick={handleDownloadCertificate}
                                    className="mt-2 w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                                >
                                    Download Certificate
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {course.modules.map((lecture: any, index: number) => {
                            const isActive = index === currentLectureIndex;
                            const isLectureCompleted = completedLectures.includes(index);

                            return (
                                <div
                                    key={index}
                                    className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${isActive ? 'bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-600' : ''}`}
                                    onClick={() => setCurrentLectureIndex(index)}
                                >
                                    <div className="flex items-start gap-3">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleComplete(index);
                                            }}
                                            disabled={syncing}
                                            className={`mt-1 flex-shrink-0 ${isLectureCompleted ? 'text-green-500' : 'text-gray-300 hover:text-gray-400'} ${syncing ? 'opacity-50' : ''}`}
                                        >
                                            <CheckCircleIcon className="w-5 h-5" />
                                        </button>
                                        <div className="flex-1">
                                            <h3 className={`text-sm font-medium mb-1 ${isActive ? 'text-indigo-700 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {lecture.title}
                                            </h3>
                                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 gap-2">
                                                <PlayCircleIcon className="w-4 h-4" />
                                                <span>{lecture.duration}</span>
                                            </div>
                                        </div>
                                        {isActive && (
                                            <div className="self-center">
                                                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </aside>
            </div>
        </div>
    );
}

