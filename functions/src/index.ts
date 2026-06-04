import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { GoogleGenerativeAI } from '@google/generative-ai';

admin.initializeApp();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy-key');

export const analyzeProfileMatch = onCall(async (request) => {
  const { data, auth } = request;

  // Ensure the user is authenticated (can add more strict checks for hr/admin)
  if (!auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const { studentProfile, job } = data;

  if (!studentProfile || !job) {
    throw new HttpsError('invalid-argument', 'Missing studentProfile or job details.');
  }

  try {
    const prompt = `
      You are an AI assistant that analyzes a student's profile against a job description.
      
      Job Details:
      Title: ${job.title}
      Company: ${job.companyName}
      Description: ${job.description}
      Required Skills: ${job.requiredSkills?.join(', ')}
      Minimum CGPA: ${job.minCgpa}
      Allowed Branches: ${job.allowedBranches?.join(', ')}
      Expected Graduation Year: ${job.graduationYear}

      Student Profile:
      Name: ${studentProfile.name}
      CGPA: ${studentProfile.cgpa}
      Branch: ${studentProfile.branch}
      Skills: ${studentProfile.skills?.join(', ')}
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
  } catch (error) {
    console.error('Error analyzing profile match:', error);
    throw new HttpsError('internal', 'Failed to analyze profile match.');
  }
});