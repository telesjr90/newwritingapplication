import { database } from '@/utils/firebaseConfig';

export const setUserPresence = (userId: string, isOnline: boolean) => {
  const userRef = database.ref(`users/${userId}`);
  userRef.set({ online: isOnline });
};

// Call this function when the user connects or disconnects 
