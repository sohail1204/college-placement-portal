import { addDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Notification } from '../types';

export const createNotification = async (
  userId: string,
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error',
  link?: string
) => {
  try {
    const notification: Notification = {
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: Date.now(),
      link
    };
    await addDoc(collection(db, 'notifications'), notification);
  } catch (error) {
    console.error("Error creating notification", error);
  }
};

export const notifyAllStudents = async (
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error',
  link?: string
) => {
  try {
    const usersSnap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'student'), where('isReal', '==', true))
    );
    await Promise.all(usersSnap.docs.map(doc => createNotification(doc.id, title, message, type, link)));
  } catch (error) {
    console.error("Error notifying students", error);
  }
};

export const notifyAllAdmins = async (
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error',
  link?: string
) => {
  try {
    const usersSnap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'admin'), where('isReal', '==', true))
    );
    await Promise.all(usersSnap.docs.map(doc => createNotification(doc.id, title, message, type, link)));
  } catch (error) {
    console.error("Error notifying admins", error);
  }
};

// ← NEW: notify all HR users
export const notifyAllHR = async (
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error',
  link?: string
) => {
  try {
    const usersSnap = await getDocs(
      query(collection(db, 'users'), where('role', '==', 'hr'), where('isReal', '==', true))
    );
    await Promise.all(usersSnap.docs.map(doc => createNotification(doc.id, title, message, type, link)));
  } catch (error) {
    console.error("Error notifying HR", error);
  }
};