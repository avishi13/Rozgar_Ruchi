# Rozgar Ruchi

<p align="center">
  <img src="assets/logo-removebg-preview.png" alt="Rozgar Ruchi Logo" width="200" />
</p>

Rozgar Ruchi is a comprehensive digital platform designed to bridge the gap between skill development and employment opportunities. It empowers users by providing access to verified job listings and specialized vocational courses, fostering industrial growth and individual prosperity.

---

## Tech Stack

| Frontend | Backend | Database | AI & Tools |
| :--- | :--- | :--- | :--- |
| **Next.js 16** | **Node.js** | **MongoDB** | **NVIDIA AI (Mistral)** |
| **React 19** | **Next API Routes** | **Mongoose** | **Twilio (OTP)** |
| **Tailwind CSS** | **Axios** | **In-memory Store** | **Yup & Hook Form** |

---

## Core Features

- **Intelligent Job Matching**: Leveraging NVIDIA's Mistral 7B to connect workers with the most relevant job opportunities based on their skill sets.
- **Vocational Training**: A dedicated section for diverse courses to enhance user employability and skill depth.
- **Secure Authentication**: Robust login system featuring OTP-based verification via Twilio for enhanced security.
- **Multi-Role Dashboard**: Tailored experiences for Admins, Recruiters, and Workers to manage postings, applications, and profiles seamlessly.
- **Responsive Interface**: A modern, mobile-first design built with Tailwind CSS for accessibility across all devices.

---

## Project Structure

```text
rozgar-ruchi/
├── assets/             # Project brand assets and logos
├── public/             # Static files (SVGs, icons)
├── src/
│   ├── app/            # Next.js App Router (Pages & API Routes)
│   │   ├── api/        # Backend API logic and database connectors
│   │   ├── dashboard/  # Role-based user dashboards
│   │   ├── login/      # Authentication pages
│   │   └── verify-otp/ # OTP verification flow
│   ├── components/     # Reusable UI components
│   ├── lib/            # Utility functions and shared libraries
│   └── models/         # Mongoose database schemas
├── DB_MIGRATION_GUIDE  # Instructions for MongoDB setup
├── package.json        # Project dependencies and scripts
└── tailwind.config.ts  # Design tokens and styling configuration
```

---

## Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- MongoDB Atlas account or local MongoDB instance

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd rozgar-ruchi
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Create a `.env.local` file in the root directory and add:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=your_phone_number
   NVIDIA_API_KEY=your_nvidia_api_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## Database Configuration

The project supports both in-memory storage for rapid development and MongoDB for production-ready persistence. Detailed migration steps can be found in the [DB_MIGRATION_GUIDE.md](DB_MIGRATION_GUIDE.md).

---

## Development and Deployment

- **Next.js Docs**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **Deployment**: Optimized for Vercel [https://vercel.com/new](https://vercel.com/new)
