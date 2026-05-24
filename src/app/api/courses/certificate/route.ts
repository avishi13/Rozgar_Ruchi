import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import connectDB from '@/lib/db';
import CourseEnrollment from '@/models/CourseEnrollment';
import Course from '@/models/Course';
import User from '@/models/User';

// GET - Generate certificate HTML for a completed course
export async function GET(request: Request) {
    try {
        await connectDB();

        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const tokenParts = token.value.split('-');
        const mobile = tokenParts[3];

        const user = await User.findOne({ mobile });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { searchParams } = new URL(request.url);
        const courseId = searchParams.get('courseId');

        if (!courseId) {
            return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
        }

        // Dynamically look up the course from DB
        const course = await Course.findById(courseId);
        if (!course) {
            return NextResponse.json({ error: 'Course not found' }, { status: 404 });
        }

        // Check if course is completed
        const enrollment = await CourseEnrollment.findOne({ userId: user._id, courseId });

        if (!enrollment || enrollment.progress < 100) {
            return NextResponse.json({ error: 'Course not completed yet' }, { status: 400 });
        }

        // Mark certificate as issued
        if (!enrollment.certificateIssued) {
            enrollment.certificateIssued = true;
            await enrollment.save();
        }

        const userName = user.name || 'Student';
        const courseTitle = course.title;
        const courseInstructor = course.instructor || 'Rozgar Ruchi Team';
        const completionDate = enrollment.completedAt ? new Date(enrollment.completedAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }) : new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

        const certificateId = `RR-${courseId.toString().slice(-6).toUpperCase()}-${user._id.toString().slice(-4).toUpperCase()}`;

        // Generate beautiful certificate HTML
        const certificateHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Certificate - ${courseTitle}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Montserrat:wght@400;600&display=swap');
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
        }
        
        .certificate {
            width: 900px;
            height: 640px;
            background: linear-gradient(145deg, #ffffff 0%, #f8f9ff 100%);
            border-radius: 20px;
            box-shadow: 0 25px 80px rgba(0,0,0,0.3);
            position: relative;
            overflow: hidden;
            padding: 50px;
        }
        
        .border-decoration {
            position: absolute;
            top: 15px;
            left: 15px;
            right: 15px;
            bottom: 15px;
            border: 3px solid;
            border-image: linear-gradient(135deg, #667eea, #764ba2, #f093fb, #f5576c) 1;
            border-radius: 15px;
            pointer-events: none;
        }
        
        .corner-accent {
            position: absolute;
            width: 100px;
            height: 100px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            opacity: 0.1;
        }
        .corner-accent.top-left { top: 0; left: 0; border-radius: 0 0 100px 0; }
        .corner-accent.top-right { top: 0; right: 0; border-radius: 0 0 0 100px; }
        .corner-accent.bottom-left { bottom: 0; left: 0; border-radius: 0 100px 0 0; }
        .corner-accent.bottom-right { bottom: 0; right: 0; border-radius: 100px 0 0 0; }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .logo {
            font-family: 'Playfair Display', serif;
            font-size: 32px;
            font-weight: 700;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 10px;
        }
        
        .subtitle {
            font-family: 'Montserrat', sans-serif;
            font-size: 14px;
            color: #888;
            letter-spacing: 4px;
            text-transform: uppercase;
        }
        
        .main-title {
            font-family: 'Playfair Display', serif;
            font-size: 48px;
            color: #333;
            text-align: center;
            margin: 20px 0;
            position: relative;
        }
        
        .main-title::after {
            content: '';
            display: block;
            width: 100px;
            height: 3px;
            background: linear-gradient(90deg, #667eea, #764ba2);
            margin: 15px auto 0;
            border-radius: 2px;
        }
        
        .presented-to {
            font-family: 'Montserrat', sans-serif;
            font-size: 14px;
            color: #888;
            text-align: center;
            margin: 25px 0 10px;
            letter-spacing: 2px;
            text-transform: uppercase;
        }
        
        .name {
            font-family: 'Playfair Display', serif;
            font-size: 42px;
            font-weight: 700;
            text-align: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: 20px;
        }
        
        .course-info {
            font-family: 'Montserrat', sans-serif;
            font-size: 16px;
            color: #555;
            text-align: center;
            line-height: 1.8;
            max-width: 600px;
            margin: 0 auto;
        }
        
        .course-title {
            font-weight: 600;
            color: #333;
        }
        
        .footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-top: 40px;
            padding: 0 30px;
        }
        
        .signature-block {
            text-align: center;
        }
        
        .signature-line {
            width: 180px;
            height: 2px;
            background: linear-gradient(90deg, #667eea, #764ba2);
            margin-bottom: 8px;
        }
        
        .signature-name {
            font-family: 'Montserrat', sans-serif;
            font-size: 12px;
            color: #555;
            font-weight: 600;
        }
        
        .signature-title {
            font-family: 'Montserrat', sans-serif;
            font-size: 10px;
            color: #888;
        }
        
        .date-block {
            text-align: center;
        }
        
        .date-value {
            font-family: 'Montserrat', sans-serif;
            font-size: 14px;
            color: #333;
            font-weight: 600;
        }
        
        .date-label {
            font-family: 'Montserrat', sans-serif;
            font-size: 10px;
            color: #888;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .seal {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-family: 'Playfair Display', serif;
            font-size: 12px;
            font-weight: 700;
            text-align: center;
            line-height: 1.2;
            box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
        }

        .cert-id {
            font-family: 'Montserrat', sans-serif;
            font-size: 9px;
            color: #bbb;
            text-align: center;
            margin-top: 15px;
            letter-spacing: 2px;
        }
        
        @media print {
            body { background: white; padding: 0; }
            .certificate { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="certificate">
        <div class="border-decoration"></div>
        <div class="corner-accent top-left"></div>
        <div class="corner-accent top-right"></div>
        <div class="corner-accent bottom-left"></div>
        <div class="corner-accent bottom-right"></div>
        
        <div class="header">
            <div class="logo">🏆 Rozgar Ruchi</div>
            <div class="subtitle">Skills for Employment</div>
        </div>
        
        <div class="main-title">Certificate of Completion</div>
        
        <div class="presented-to">This is to certify that</div>
        <div class="name">${userName}</div>
        
        <div class="course-info">
            has successfully completed the course<br>
            <span class="course-title">"${courseTitle}"</span><br>
            taught by <strong>${courseInstructor}</strong>
        </div>
        
        <div class="footer">
            <div class="signature-block">
                <div class="signature-line"></div>
                <div class="signature-name">${courseInstructor}</div>
                <div class="signature-title">Course Instructor</div>
            </div>
            
            <div class="seal">ROZGAR<br>RUCHI</div>
            
            <div class="date-block">
                <div class="date-value">${completionDate}</div>
                <div class="date-label">Date of Completion</div>
            </div>
        </div>
        <div class="cert-id">Certificate ID: ${certificateId}</div>
    </div>
</body>
</html>`;

        return new NextResponse(certificateHtml, {
            headers: {
                'Content-Type': 'text/html',
            },
        });
    } catch (error) {
        console.error('Error generating certificate:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
