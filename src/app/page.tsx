import Link from "next/link";
import Image from "next/image";
import { ArrowRightIcon, UserGroupIcon, BuildingOfficeIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-[#184b7a] text-white py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('/assets/pattern.svg')]"></div> {/* Optional pattern */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            Find Your <span className="text-[#ffff00]">Ruchi</span> (Interest), <br />
            Get Your <span className="text-[#ffff00]">Rozgar</span> (Job).
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto mb-10 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Connecting skilled workers with the right employers. Simple, fast, and verified.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            <Link href="#roles" className="bg-[#ffff00] text-[#184b7a] px-8 py-4 rounded-full font-bold text-lg hover:bg-yellow-400 transition-transform hover:scale-105 shadow-lg">
              Get Started
            </Link>
            <Link href="/about" className="border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-transform hover:scale-105">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Role Selection Section */}
      <section id="roles" className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Choose Your Role</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Select how you want to use Rozgar Ruchi. Whether you are looking for work or hiring, we have a dedicated dashboard for you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Job Seeker Card */}
            <Link href="/login?role=worker" className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700">
              <div className="absolute top-0 left-0 w-full h-2 bg-[#ffff00] group-hover:h-full transition-all duration-500 opacity-10"></div>
              <div className="p-8 text-center relative z-10">
                <div className="w-20 h-20 mx-auto bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <UserGroupIcon className="w-10 h-10 text-[#184b7a] dark:text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Job Seeker</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Find jobs like Cook, Driver, Helper, and more. Build your profile and apply instantly.
                </p>
                <span className="inline-flex items-center text-[#184b7a] dark:text-blue-400 font-semibold group-hover:translate-x-1 transition-transform">
                  Join as Worker <ArrowRightIcon className="w-4 h-4 ml-2" />
                </span>
              </div>
            </Link>

            {/* Recruiter Card */}
            <Link href="/login?role=recruiter" className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700">
              <div className="absolute top-0 left-0 w-full h-2 bg-[#184b7a] group-hover:h-full transition-all duration-500 opacity-10"></div>
              <div className="p-8 text-center relative z-10">
                <div className="w-20 h-20 mx-auto bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BuildingOfficeIcon className="w-10 h-10 text-[#184b7a] dark:text-indigo-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Recruiter</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Post jobs, manage applications, and hire the best local talent for your needs.
                </p>
                <span className="inline-flex items-center text-[#184b7a] dark:text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform">
                  Hire Talent <ArrowRightIcon className="w-4 h-4 ml-2" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section (Optional) */}
      <section id="features" className="py-20 bg-white dark:bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Why Choose Rozgar Ruchi?</h2>
              <ul className="space-y-4">
                {[
                  "Verified Profiles & Jobs",
                  "Direct Mobile OTP Login (No Passwords)",
                  "Local Jobs Near You",
                  "Skill Development Courses",
                  "Instant Application Updates"
                ].map((item, i) => (
                  <li key={i} className="flex items-center text-lg text-gray-700 dark:text-gray-300">
                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      ✓
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative h-96 bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg">
              <Image
                src="/assets/inclusivity.jpg"
                alt="Diverse group of workers representing Rozgar Ruchi's inclusivity"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
