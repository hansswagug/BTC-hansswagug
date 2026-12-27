import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBzu47VOK7oJDjlrQBI_3-DAqn5oNNgV-s",
  authDomain: "btc-hansswag.firebaseapp.com",
  projectId: "btc-hansswag",
  storageBucket: "btc-hansswag.firebasestorage.app",
  messagingSenderId: "830067087636",
  appId: "1:830067087636:web:5c74abd2e15279843d8a01",
  measurementId: "G-5GHX4FMGFE",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);