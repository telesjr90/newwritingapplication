'use strict';

const mockFirebase = {
  database: {
    ref: jest.fn().mockReturnThis(),
    push: jest.fn(),
    on: jest.fn(),
    once: jest.fn(),
    set: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
  auth: {
    createUserWithEmailAndPassword: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
    signOut: jest.fn(),
    onAuthStateChanged: jest.fn(),
    currentUser: null,
  },
};

export default mockFirebase;
