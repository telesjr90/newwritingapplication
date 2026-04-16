import { vi } from 'vitest';

export const mockAuth = {
    currentUser: null,
    onAuthStateChanged: vi.fn(),
    signInWithEmailAndPassword: vi.fn(),
    signOut: vi.fn(),
    createUserWithEmailAndPassword: vi.fn()
};

export const mockFirestore = {
    collection: vi.fn(),
    doc: vi.fn(),
    getDoc: vi.fn(),
    getDocs: vi.fn(),
    setDoc: vi.fn(),
    updateDoc: vi.fn(),
    deleteDoc: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    orderBy: vi.fn(),
    limit: vi.fn()
};

export const mockApp = {
    auth: () => mockAuth,
    firestore: () => mockFirestore
};

export const getAuth = vi.fn(() => mockAuth);
export const getFirestore = vi.fn(() => mockFirestore);
export const initializeApp = vi.fn(() => mockApp);

// Add more mock implementations as needed 