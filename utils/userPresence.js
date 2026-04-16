"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setUserPresence = void 0;
const firebaseConfig_1 = require("../firebaseConfig");
const setUserPresence = (userId, isOnline) => {
    const userRef = firebaseConfig_1.database.ref(`users/${userId}`);
    userRef.set({ online: isOnline });
};
exports.setUserPresence = setUserPresence;
// Call this function when the user connects or disconnects 
