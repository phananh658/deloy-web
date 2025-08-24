// =========================
// 1️⃣ Import Firebase SDK
// =========================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";

// =========================
// 2️⃣ Cấu hình Firebase
// =========================
const firebaseConfig = {
  apiKey: "AIzaSyAiK1pjXwQFl7q-pbV_w_djwmlmb7s0e8Y",
  authDomain: "phan-anh-32989.firebaseapp.com",
  projectId: "phan-anh-32989",
  storageBucket: "phan-anh-32989.firebasestorage.app",
  messagingSenderId: "900663432207",
  appId: "1:900663432207:web:30bf0b30f923af90e8ff7a",
  measurementId: "G-7JLCK0Y055"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// =========================
// 3️⃣ Xử lý đăng ký Email/Password
// =========================
document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault(); // Ngăn form reload trang

  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const passwordError = document.getElementById("password-mismatch");
  const emailMessage = document.getElementById("email-message");

  // Xóa lỗi cũ
  passwordError.textContent = "";
  emailMessage.textContent = "";

  // ✅ Kiểm tra mật khẩu khớp
  if (password !== confirmPassword) {
    passwordError.textContent = "❌ Mật khẩu không khớp!";
    return;
  }

  // ✅ Tạo tài khoản mới bằng Firebase
  createUserWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      // userCredential.user chứa thông tin user
      console.log("Đăng ký thành công:", userCredential.user);

      // Lưu tên người dùng vào localStorage (hoặc Firestore nếu muốn)
      localStorage.setItem("username", username);

      // Chuyển sang trang đăng nhập
      alert("Đăng ký thành công! Hãy đăng nhập.");
      window.location.href = "login.html";
    })
    .catch((error) => {
      console.error("Lỗi đăng ký:", error.code, error.message);

      if (error.code === "auth/email-already-in-use") {
        emailMessage.textContent = "❌ Email này đã được sử dụng!";
      } else if (error.code === "auth/invalid-email") {
        emailMessage.textContent = "❌ Email không hợp lệ!";
      } else if (error.code === "auth/weak-password") {
        emailMessage.textContent = "❌ Mật khẩu phải từ 6 ký tự!";
      } else {
        emailMessage.textContent = "❌ Có lỗi xảy ra. Vui lòng thử lại.";
      }
    });
});

// =========================
// 4️⃣ Đăng nhập bằng Google
// =========================
document.getElementById("googleSignInButton").addEventListener("click", () => {
  signInWithPopup(auth, provider)
    .then((result) => {
      const user = result.user;
      console.log("Đăng nhập Google thành công:", user);

      // Lưu tên vào localStorage
      localStorage.setItem("username", user.displayName);

      // Chuyển sang trang game
      window.location.href = "index.html";
    })
    .catch((error) => {
      console.error("Lỗi đăng nhập Google:", error);
      alert("Không thể đăng nhập bằng Google!");
    });
});
