# Documentation

## 1. Abstract
The College Placement Portal is a robust, role-based web application designed to streamline the recruitment process within educational institutions. By bridging the gap between students seeking employment, company HR professionals seeking talent, and the Training and Placement Officers (TPO) overseeing the process, this platform brings efficiency, transparency, and data-driven insights to campus placements. A key innovation of this system is the integration of an AI Match Score, utilizing Google Gemini to automatically evaluate student profiles against job requirements, thus saving time and improving placement quality.

## 2. Problem Statement
Traditional college placement processes are heavily reliant on manual administrative tasks, physical resumes, and disparate communication channels (emails, notice boards). This leads to inefficiencies, delayed communications, and a higher chance of human error. HR professionals spend an inordinate amount of time filtering through hundreds of resumes, while students often struggle to identify which roles best suit their skills. There is a pressing need for a unified platform that automates profile matching, application tracking, and communication.

## 3. Proposed Solution
A centralized cloud-based platform accessible to three distinct user groups: Students, Company HRs, and Administrators (TPO). 
- **Students** can build detailed digital profiles, upload resumes, browse active job listings, and apply with a single click.
- **Company HRs** can post job requirements, manage applications, and leverage an AI Match Score to instantly shortlist top candidates.
- **Administrators** maintain full oversight, managing users, reviewing system-wide metrics, and dispatching targeted notifications.

## 4. System Architecture
The application employs a modern Single Page Application (SPA) architecture combined with a serverless backend.
- **Frontend Layer:** Built with React, TypeScript, and Vite. It manages UI state, routing (via React Router), and interacts with the backend via Firebase SDKs.
- **Backend Layer (BaaS):** Firebase handles Authentication, real-time database updates (Firestore), and file storage (Storage).
- **Compute Layer:** Firebase Cloud Functions provide a secure environment to execute complex logic, such as integrating with the Gemini API to compute AI Match Scores without exposing API keys to the client.

## 5. Database Design
The system uses Google Cloud Firestore, a NoSQL document database. Key collections include:
- `users`: Stores profile data (role, skills, GPA, resume URL).
- `jobs`: Stores job postings (title, company, description, requirements, eligibility criteria).
- `applications`: Links a user to a job, tracking the application status, resume snapshot, and AI Match Score.
- `notifications`: Stores alerts sent to users regarding application updates or new job postings.

## 6. Module Description
- **Authentication Module:** Secure login/registration using Firebase Auth. Role-based routing ensures users only access appropriate dashboards.
- **Profile Management Module:** Allows students to update their academic details, skills, and upload a resume (PDF) to Firebase Storage.
- **Job Management Module:** Enables HRs and Admins to perform CRUD operations on job postings.
- **Application Tracking Module:** Allows students to track application status (Pending, Reviewed, Accepted, Rejected) and HRs to update these statuses.
- **AI Match Module:** Automatically generates a compatibility score between a student's profile and a job's requirements.

## 7. AI Match Score Explanation
When a student applies for a job, a Firebase Cloud Function (`calculateMatchScore`) is triggered. 
1. The function retrieves the student's profile (skills, experience, GPA) and the job's requirements.
2. A structured prompt is sent to the Google Gemini API, asking it to evaluate the match on a scale of 0 to 100 and provide a brief rationale.
3. The resulting score and rationale are saved within the `application` document in Firestore.
4. HRs view this score on their dashboard, allowing them to sort and filter candidates efficiently.

## 8. Security Design
- **Authentication:** All database reads and writes require a valid Firebase Auth token.
- **Firestore Rules:** Strict role-based access control (RBAC) is enforced at the database level. For example, students can only modify their own profiles, while HRs can only edit jobs they created.
- **Storage Rules:** File uploads are restricted to the owner's specific directory.
- **API Security:** The Gemini API key is securely stored in Cloud Functions environment variables and is never exposed to the frontend.

## 9. Deployment Architecture
- **Frontend Hosting:** Deployed via Firebase Hosting for global CDN delivery, automated SSL provisioning, and fast load times.
- **Backend Functions:** Deployed to Google Cloud via Firebase CLI, executing in a fully managed Node.js environment.
- **CI/CD:** Can be integrated with GitHub Actions for automated testing and deployment upon push to the main branch.

## 10. Future Enhancements
- **Interview Scheduling:** Integration with Google Calendar API to allow HRs to schedule interviews directly within the portal.
- **Analytics Dashboard:** Advanced charting to show placement statistics, average packages, and top recruiting companies over time.
- **Resume Parsing:** Automatic extraction of skills and details from uploaded PDFs using OCR and NLP.
- **Alumni Network:** A module for placed alumni to mentor current students and share interview experiences.
