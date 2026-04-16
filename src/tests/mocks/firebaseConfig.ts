export const auth = {
  createUserWithEmailAndPassword: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  onAuthStateChanged: jest.fn(),
  currentUser: null
};

export const database = {
  ref: jest.fn().mockReturnThis(),
  push: jest.fn(),
  set: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  on: jest.fn(),
  off: jest.fn(),
  once: jest.fn()
};

export const firestore = {
  collection: jest.fn().mockReturnThis(),
  doc: jest.fn().mockReturnThis(),
  get: jest.fn(),
  set: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  onSnapshot: jest.fn()
};

export default {
  auth: () => auth,
  database: () => database,
  firestore: () => firestore,
  initializeApp: jest.fn()
};
