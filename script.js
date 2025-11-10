// script.js
console.log("script.js loaded");

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  deleteDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmIYlh7PB-THoSwEDZVgV_JaaNZEzEbRU",
  authDomain: "expensetracker-e6c6b.firebaseapp.com",
  projectId: "expensetracker-e6c6b",
  storageBucket: "expensetracker-e6c6b.firebasestorage.app",
  messagingSenderId: "617557037322",
  appId: "1:617557037322:web:c9544b72a29f176b142af3"
};


let app, auth, db;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  console.log("✅ Firebase initialized");
} catch (err) {
  console.error("❌ Firebase init error:", err);
}

// DOM Elements
const signupBtn = document.getElementById("signup");
const loginBtn = document.getElementById("login");
const logoutBtn = document.getElementById("logout");
const addExpenseBtn = document.getElementById("addExpense");
const expensesList = document.getElementById("expenses");
const totalDisplay = document.getElementById("total");

// 🧠 Sign Up
signupBtn.onclick = async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    console.log("✅ User signed up");
  } catch (e) {
    alert(e.message);
    console.error("Sign up error:", e);
  }
};

// 🧠 Login
loginBtn.onclick = async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  try {
    await signInWithEmailAndPassword(auth, email, password);
    console.log("✅ User logged in");
  } catch (e) {
    alert(e.message);
    console.error("Login error:", e);
  }
};

// 🧠 Logout
logoutBtn.onclick = async () => {
  try {
    await signOut(auth);
    console.log("✅ User logged out");
  } catch (e) {
    console.error("Logout error:", e);
  }
};

// 💸 Add Expense
addExpenseBtn.onclick = async () => {
  const user = auth.currentUser;
  const desc = document.getElementById("desc").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);

  if (!user) return alert("Please log in first.");
  if (!desc || isNaN(amount)) return alert("Enter valid description and amount.");

  try {
    const docRef = await addDoc(collection(db, "expenses"), {
      uid: user.uid,
      desc,
      amount,
      date: new Date().toISOString(),
    });
    console.log("💾 Expense added with ID:", docRef.id);
    document.getElementById("desc").value = "";
    document.getElementById("amount").value = "";
    loadExpenses(user.uid);
  } catch (e) {
    console.error("Add expense failed:", e);
  }
};

// 📜 Load Expenses
async function loadExpenses(uid) {
  expensesList.innerHTML = "";
  let total = 0;

  try {
    const q = query(collection(db, "expenses"), where("uid", "==", uid));
    const snap = await getDocs(q);

    snap.forEach((docItem) => {
      const data = docItem.data();
      total += data.amount;
      const li = document.createElement("li");
      li.textContent = `${data.desc} - ₹${data.amount}`;
      li.onclick = async () => {
        if (confirm("Delete this expense?")) {
          await deleteDoc(doc(db, "expenses", docItem.id));
          loadExpenses(uid);
        }
      };
      expensesList.appendChild(li);
    });

    totalDisplay.textContent = `Total: ₹${total}`;
  } catch (e) {
    console.error("Load expenses failed:", e);
  }
}

// 👤 Auth state listener
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("User logged in:", user.email);
    document.getElementById("auth-section").style.display = "none";
    document.getElementById("expense-section").style.display = "block";
    logoutBtn.style.display = "block";
    loadExpenses(user.uid);
  } else {
    console.log("No user logged in");
    document.getElementById("auth-section").style.display = "block";
    document.getElementById("expense-section").style.display = "none";
    logoutBtn.style.display = "none";
  }
});

// 🧩 Register service worker
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("service-worker.js")
    .then((reg) => console.log("SW registered:", reg.scope))
    .catch((err) => console.error("SW registration failed:", err));
}
