const mockAuth = {
  currentUser: null,
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  onAuthStateChanged: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
};

const mockFirestore = {
  collection: jest.fn(() => ({
    doc: jest.fn(() => ({
      get: jest.fn(),
      set: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    })),
    add: jest.fn(),
    get: jest.fn(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
  })),
};

const mockStorage = {
  ref: jest.fn(() => ({
    put: jest.fn(),
    getDownloadURL: jest.fn(),
    delete: jest.fn(),
  })),
};

const mockDatabase = {
  ref: jest.fn(() => ({
    set: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    push: jest.fn(),
    once: jest.fn(),
    on: jest.fn(),
    off: jest.fn(),
  })),
};

export const getAuth = jest.fn(() => mockAuth);
export const getFirestore = jest.fn(() => mockFirestore);
export const getStorage = jest.fn(() => mockStorage);
export const getDatabase = jest.fn(() => mockDatabase);

export const initializeApp = jest.fn();
export const connectAuthEmulator = jest.fn();
export const connectFirestoreEmulator = jest.fn();
export const connectStorageEmulator = jest.fn();
export const connectDatabaseEmulator = jest.fn();
