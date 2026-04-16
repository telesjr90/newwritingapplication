import { vi } from 'vitest';

const mockFirestore = {
  collection: vi.fn().mockReturnThis(),
  doc: vi.fn().mockReturnThis(),
  get: vi.fn().mockResolvedValue({
    exists: true,
    data: () => ({
      id: 'mock-doc-id',
      title: 'Mock Document',
      content: 'Mock content',
    }),
  }),
  set: vi.fn().mockResolvedValue(undefined),
  update: vi.fn().mockResolvedValue(undefined),
  delete: vi.fn().mockResolvedValue(undefined),
  where: vi.fn().mockReturnThis(),
  orderBy: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
};

const mockAuth = {
  currentUser: {
    uid: 'mock-user-id',
    email: 'mock@example.com',
  },
  signInWithEmailAndPassword: vi.fn().mockResolvedValue({
    user: {
      uid: 'mock-user-id',
      email: 'mock@example.com',
    },
  }),
  signOut: vi.fn().mockResolvedValue(undefined),
  onAuthStateChanged: vi.fn(),
};

export const mockFirebase = {
  firestore: () => mockFirestore,
  auth: () => mockAuth,
};

export default mockFirebase;
