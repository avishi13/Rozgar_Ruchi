"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        const cookieStr = document.cookie;
        const authCookie = cookieStr.split('; ').find(row => row.startsWith('auth-token='));
        
        if (authCookie) {
            const tokenValue = authCookie.split('=')[1];
            if (tokenValue && tokenValue.startsWith('mock-jwt-token-')) {
                setIsLoggedIn(true);
                const parts = tokenValue.split('-');
                // Format: mock-jwt-token-{mobile}-{role}
                // Indices: 0:mock, 1:jwt, 2:token, 3:mobile, 4:role
                if (parts.length >= 5) {
                    setUserRole(parts[parts.length - 1]);
                }
            }
        }
    }, []);

    const dashboardLink = userRole === 'admin' ? '/dashboard/admin' 
        : userRole === 'recruiter' ? '/dashboard/recruiter' 
        : '/dashboard/worker';

    return (
        <nav className="bg-white dark:bg-[#0f172a] shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20">
                    <div className="flex items-center">
                        <Link href="/" className="flex-shrink-0 flex items-center gap-3">
                            {/* Logo Image */}
                            <div className="relative w-12 h-12">
                                <Image
                                    src="/assets/OnlyLogo.png"
                                    alt="Rozgar Ruchi Logo"
                                    fill
                                    sizes="(max-width: 768px) 48px, 48px"
                                    className="object-contain"
                                />
                            </div>
                            <span className="font-bold text-2xl text-[#184b7a] dark:text-white tracking-tight">
                                Rozgar Ruchi
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link href="/" className="text-[#184b7a] dark:text-gray-300 hover:text-[#ffff00] dark:hover:text-[#ffff00] font-medium transition-colors">
                            Home
                        </Link>
                        <Link href="#features" className="text-[#184b7a] dark:text-gray-300 hover:text-[#ffff00] dark:hover:text-[#ffff00] font-medium transition-colors">
                            Features
                        </Link>
                        <Link href="#about" className="text-[#184b7a] dark:text-gray-300 hover:text-[#ffff00] dark:hover:text-[#ffff00] font-medium transition-colors">
                            About Us
                        </Link>
                        {isLoggedIn ? (
                            <Link
                                href={dashboardLink}
                                className="bg-[#184b7a] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                Go to Dashboard →
                            </Link>
                        ) : (
                            <Link
                                href="/login"
                                className="bg-[#184b7a] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                Login / Register
                            </Link>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-gray-700 dark:text-gray-300 hover:text-[#184b7a] focus:outline-none"
                        >
                            {isOpen ? (
                                <XMarkIcon className="h-8 w-8" />
                            ) : (
                                <Bars3Icon className="h-8 w-8" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-white dark:bg-[#0f172a] border-t border-gray-100 dark:border-gray-800">
                    <div className="px-4 pt-2 pb-4 space-y-2">
                        <Link
                            href="/"
                            className="block px-3 py-2 rounded-md text-base font-medium text-[#184b7a] dark:text-gray-300 hover:text-[#ffff00] hover:bg-gray-50 dark:hover:bg-gray-800"
                            onClick={() => setIsOpen(false)}
                        >
                            Home
                        </Link>
                        <Link
                            href="#features"
                            className="block px-3 py-2 rounded-md text-base font-medium text-[#184b7a] dark:text-gray-300 hover:text-[#ffff00] hover:bg-gray-50 dark:hover:bg-gray-800"
                            onClick={() => setIsOpen(false)}
                        >
                            Features
                        </Link>
                        <Link
                            href="#about"
                            className="block px-3 py-2 rounded-md text-base font-medium text-[#184b7a] dark:text-gray-300 hover:text-[#ffff00] hover:bg-gray-50 dark:hover:bg-gray-800"
                            onClick={() => setIsOpen(false)}
                        >
                            About Us
                        </Link>
                        <div className="pt-4">
                            {isLoggedIn ? (
                                <Link
                                    href={dashboardLink}
                                    className="block w-full text-center bg-[#184b7a] text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-800"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Go to Dashboard →
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    className="block w-full text-center bg-[#184b7a] text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-800"
                                    onClick={() => setIsOpen(false)}
                                >
                                    Login / Register
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
