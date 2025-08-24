// ✅ login.js - đăng nhập bằng email hoặc tên đăng nhập từ Firestore
import { auth, provider } from "./google.js";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const db = getFirestore();

// 🔍 Truy vấn Firestore để tìm email từ tên đăng ký (username)
async function getEmailFromUsername(usernameOrEmail) {
  if (usernameOrEmail.includes("@")) return usernameOrEmail; // Đã là email

  try {
    const usersSnapshot = await getDocs(collection(db, "users"));
    for (const docSnap of usersSnapshot.docs) {
      const data = docSnap.data();
      if (data.name?.trim().toLowerCase() === usernameOrEmail.trim().toLowerCase()) {
        return data.email;
      }
    }
    return null;
  } catch (err) {
    console.error("Lỗi truy vấn người dùng:", err);
    return null;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const errorMessage = document.getElementById("error-message");

  async function handleLogin() {
    const rawInput = emailInput.value.trim();
    const password = passwordInput.value;

    errorMessage.textContent = "";

    const email = await getEmailFromUsername(rawInput);

    if (!email) {
      errorMessage.textContent = "❌ Tài khoản không tồn tại. Vui lòng đăng ký.";
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "index.html";
    } catch (error) {
      if (error.code === "auth/wrong-password") {
        errorMessage.textContent = "❌ Mật khẩu không đúng.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage.textContent = "❌ Email không hợp lệ.";
      } else if (error.code === "auth/user-not-found") {
        errorMessage.textContent = "❌ Tài khoản không tồn tại. Vui lòng đăng ký.";
      } else {
        errorMessage.textContent = "❌ Lỗi: " + error.message;
      }
      console.error(error);
    }
  }

  // Sự kiện submit form
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await handleLogin();
  });

  // Sự kiện Enter từ input
  [emailInput, passwordInput].forEach((input) => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleLogin();
      }
    });
  });

  // Đăng nhập bằng Google
  document.getElementById("googleSignInButton").addEventListener("click", async () => {
    try {
      await signInWithPopup(auth, provider);
      window.location.href = "index.html";
    } catch (error) {
      console.error(error);
      alert("❌ Đăng nhập bằng Google thất bại: " + error.message);
    }
  });

  // Kiểm tra nếu đã đăng nhập thì chuyển hướng
  onAuthStateChanged(auth, (user) => {
    if (user) {
      console.log("Đã đăng nhập:", user.email);
      // Nếu muốn chuyển hướng tự động khi người dùng đã đăng nhập:
        //window.location.href = "index.html";
    }
  });
});

