"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeProfileMatch = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const generative_ai_1 = require("@google/generative-ai");
admin.initializeApp();
const genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || ((_a = functions.config().gemini) === null || _a === void 0 ? void 0 : _a.key) || 'dummy-key');
exports.analyzeProfileMatch = functions.https.onCall(async (data, context) => {
    var _a, _b, _c;
    // Ensure the user is authenticated (can add more strict checks for hr/admin)
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const { studentProfile, job } = data;
    if (!studentProfile || !job) {
        throw new functions.https.HttpsError('invalid-argument', 'Missing studentProfile or job details.');
    }
    try {
        const prompt = `
      You are an AI assistant that analyzes a student's profile against a job description.
      
      Job Details:
      Title: ${job.title}
      Company: ${job.companyName}
      Description: ${job.description}
      Required Skills: ${(_a = job.requiredSkills) === null || _a === void 0 ? void 0 : _a.join(', ')}
      Minimum CGPA: ${job.minCgpa}
      Allowed Branches: ${(_b = job.allowedBranches) === null || _b === void 0 ? void 0 : _b.join(', ')}
      Expected Graduation Year: ${job.graduationYear}

      Student Profile:
      Name: ${studentProfile.name}
      CGPA: ${studentProfile.cgpa}
      Branch: ${studentProfile.branch}
      Skills: ${(_c = studentProfile.skills) === null || _c === void 0 ? void 0 : _c.join(', ')}
      Graduation Year: ${studentProfile.graduationYear}

      Based on these details, generate a JSON response strictly with the following schema:
      {
        "score": number (0-100 representing the match percentage),
        "strengths": string[] (array of top strengths of the student for this job),
        "improvementTips": string[] (array of exactly 3 improvement suggestions)
      }
      
      Do not include any formatting, markdown, or other text outside the JSON object.
    `;
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        // Attempt to parse JSON from the text, removing potential markdown block
        const cleanedText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsedData = JSON.parse(cleanedText);
        return {
            score: parsedData.score,
            strengths: parsedData.strengths,
            improvementTips: parsedData.improvementTips
        };
    }
    catch (error) {
        console.error('Error analyzing profile match:', error);
        throw new functions.https.HttpsError('internal', 'Failed to analyze profile match.');
    }
});
//# sourceMappingURL=index.js.map