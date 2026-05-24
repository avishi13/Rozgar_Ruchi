export interface Job {
    id: string;
    title: string;
    salary: string;
    location: string;
    experience: string;
    type: string;
    description: string;
    postedBy: string; // Recruiter mobile number
    status: 'Active' | 'Closed';
    createdAt: number;
}

export interface Application {
    id: string;
    jobId: string;
    applicantMobile: string;
    applicantName: string; // Placeholder
    status: 'Pending' | 'Shortlisted' | 'Hired' | 'Rejected';
    appliedAt: number;
}

// Initial mock data
export const jobs: Job[] = [
    {
        id: '1',
        title: 'House Electrician',
        salary: '₹15,000/mo',
        location: 'Mumbai, Andheri',
        experience: '2 Years',
        type: 'Full-time',
        description: 'Need an experienced electrician for house wiring.',
        postedBy: '9876543210',
        status: 'Active',
        createdAt: Date.now() - 10000000,
    },
    {
        id: '2',
        title: 'Shop Helper',
        salary: '₹10,000/mo',
        location: 'Mumbai, Dadar',
        experience: 'Fresher',
        type: 'Full-time',
        description: 'Helper needed for kirana store.',
        postedBy: '9876543210',
        status: 'Active',
        createdAt: Date.now() - 5000000,
    }
];

export const applications: Application[] = [];
