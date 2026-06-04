# Viva Questions and Answers

### React & Frontend Architecture
**1. What is the advantage of using Vite over Create React App (CRA)?**
Vite uses native ES modules during development, resulting in significantly faster server start times and Hot Module Replacement (HMR) compared to CRA, which bundles the entire application using Webpack.

**2. How does React manage state in this application?**
State is managed using React Hooks (`useState`, `useEffect`) for local component state, and React Context (`AuthContext`) for global state like user authentication status and role.

**3. What is the purpose of the `ProtectedRoute` component?**
It acts as a wrapper around specific routes. It checks if a user is authenticated and, optionally, if they have the correct role (e.g., admin, student, company_hr). If not, it redirects them to the login page or an unauthorized page.

**4. Why use Tailwind CSS instead of traditional CSS files?**
Tailwind is a utility-first CSS framework. It allows for rapid UI development by applying pre-existing classes directly in the JSX, reducing the need for custom CSS files and ensuring a consistent design system.

### TypeScript
**5. What are the main benefits of using TypeScript in this project?**
TypeScript provides static typing, which catches errors at compile-time rather than run-time. It also improves developer experience with better autocomplete and self-documenting code through interfaces (e.g., `User`, `Job`, `Application`).

**6. What is an Interface in TypeScript?**
An interface defines the structure of an object. In this project, interfaces define the exact fields a user document or a job document must have, ensuring consistency when reading from or writing to Firestore.

### Firebase & Firestore
**7. What is Firebase Authentication?**
It's a backend service that provides easy-to-use SDKs and ready-made UI libraries to authenticate users. It supports various providers (email/password, Google, GitHub, etc.) and manages user sessions securely.

**8. How is Cloud Firestore different from a traditional SQL database?**
Firestore is a NoSQL document database. Data is stored in documents, which are organized into collections. It does not use tables or strict schemas, making it flexible. It also supports real-time listeners for instant UI updates.

**9. How do you ensure data integrity in a NoSQL database like Firestore?**
Data integrity is maintained through application-level validation (enforced by TypeScript and form validation) and database-level validation using Firestore Security Rules, which verify data types and authorization before allowing writes.

**10. What are Firestore Security Rules?**
They are conditions written in a custom language that determine who has read and write access to specific documents in the database. They evaluate the user's auth token and the incoming data.

### Cloud Functions & AI Integration
**11. What are Firebase Cloud Functions?**
They are serverless backend code that runs in response to events triggered by Firebase features (like database writes or HTTPS requests). We use them to run secure, backend-only logic.

**12. Why calculate the AI Match Score in a Cloud Function instead of the frontend?**
To keep the Gemini API key secure. If the API call was made from the frontend, the key would be exposed to the client, leading to potential unauthorized usage and billing issues.

**13. How does the system communicate with the Google Gemini API?**
The Cloud Function uses the `@google/genai` SDK. It constructs a prompt combining the student's skills and the job's requirements, sends it to the `gemini-2.5-flash` model, and awaits a JSON response containing the score and rationale.

**14. What happens if the Gemini API fails or times out?**
The Cloud Function is wrapped in a `try...catch` block. If an error occurs, it logs the error and updates the application document with an error state or a default score, ensuring the frontend doesn't crash.

### Storage & File Handling
**15. How are resumes stored in this application?**
Resumes are uploaded to Firebase Cloud Storage. A reference URL (download URL) is generated upon successful upload and saved in the user's Firestore profile document.

**16. How do you restrict access to uploaded resumes?**
Using Firebase Storage Rules. We ensure that only authenticated users can read the files, and only the specific student owner can upload or overwrite their resume file.

### Security
**17. What is Role-Based Access Control (RBAC)?**
RBAC is a method of restricting network access based on the roles of individual users within an enterprise. In this app, users are assigned roles (`student`, `company_hr`, `admin`), which dictate what UI elements they see and what database operations they can perform.

**18. How is a user's role determined and verified securely?**
The role is stored in the user's Firestore document. While the frontend uses this document to render the UI, the ultimate source of truth is the Firestore Security Rules, which fetch the user's document during a transaction to verify their role before allowing a write operation.

**19. What prevents a student from changing their role to 'admin'?**
Firestore Security Rules. The rules specify that a user can only update their own document if they don't modify restricted fields, or specifically, we can write rules that prevent the `role` field from being changed unless the requester is already an admin.

### Deployment & DevOps
**20. What is Vite's build process?**
Running `npm run build` triggers Vite to use Rollup to bundle the application. It minifies the JavaScript and CSS, optimizes assets, and outputs static files into a `dist` directory ready for deployment.

**21. How is the application deployed to Firebase?**
Using the Firebase CLI. After building the app, `firebase deploy` reads the `firebase.json` configuration, uploads the static files to Firebase Hosting, deploys Cloud Functions, and applies the Firestore/Storage security rules.

**22. What is environment variable management?**
It's the practice of keeping sensitive or environment-specific data (like API keys and project IDs) out of the source code. They are stored in `.env` files locally and configured in the hosting environment for production.

### Project Architecture & General
**23. What is a Single Page Application (SPA)?**
An SPA interacts with the user by dynamically rewriting the current web page with new data from the web server, instead of the default method of a web browser loading entire new pages. This results in faster transitions that make the website feel more like a native app.

**24. Why did you choose React for this project?**
React's component-based architecture allows for reusable UI elements. Its virtual DOM ensures efficient updates, which is crucial for real-time applications like this portal where job statuses and notifications change dynamically.

**25. If you had to scale this application for 100,000 users, what would you change?**
I would implement pagination/infinite scrolling for job listings and applications. I would also add Firestore indexing to speed up complex queries. Finally, I would implement caching strategies and consider using Firebase App Check to prevent abuse of the backend services.
