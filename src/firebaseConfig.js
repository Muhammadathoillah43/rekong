import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCYvY54e30gwlv3PDrj4NNMNE6DcakvT5Q",
  authDomain: "rekong-e0790.firebaseapp.com",
  databaseURL: "https://rekong-e0790-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "rekong-e0790",
  storageBucket: "rekong-e0790.firebasestorage.app",
  messagingSenderId: "167568533411",
  appId: "1:167568533411:web:ade0f0c10531e7591f1c16"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

const secondaryApp = initializeApp(firebaseConfig, "Secondary");
const secondaryAuth = getAuth(secondaryApp);

export { app, database, auth, secondaryAuth };

