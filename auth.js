import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

window.addEventListener("DOMContentLoaded", () => {
  const loginLink = document.getElementById("loginLink");
  const usernameSpan = document.getElementById("usernameDisplay");
  const logoutContainer = document.getElementById("logoutContainer");
  const logoutBtn = document.getElementById("logoutBtn");

  // Ẩn hiện logoutContainer khi click vào tên người dùng
 loginLink.addEventListener("click", (e) => {
  if (loginLink.href.endsWith("login.html")) {
    // Chưa đăng nhập, link bình thường => cho phép chuyển trang login
    return; // không preventDefault
  }
  // Đã đăng nhập, không chuyển trang, toggle nút logout
  e.preventDefault();
  if (logoutContainer.style.display === "none") {
    logoutContainer.style.display = "block";
  } else {
    logoutContainer.style.display = "none";
  }
});

  logoutBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      await signOut(auth);
      // Sau đăng xuất, ẩn logoutContainer luôn
      logoutContainer.style.display = "none";
    } catch (err) {
      console.error("Lỗi đăng xuất:", err);
      alert("Đăng xuất thất bại, thử lại.");
    }
  });

  onAuthStateChanged(auth, (user) => {
    if (user) {
      const name = user.displayName || (user.email ? user.email.split("@")[0] : "Người dùng");
      usernameSpan.textContent = name;
      loginLink.href = "#";  // tránh link về trang login khi đã đăng nhập
      logoutContainer.style.display = "none"; // ẩn nút logout lúc mới đăng nhập
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("username", name);
    } else {
      usernameSpan.textContent = "Đăng nhập";
      loginLink.href = "login.html"; // dẫn tới trang đăng nhập nếu chưa login
      logoutContainer.style.display = "none";
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("username");
    }
  });
});
