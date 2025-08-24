window.addEventListener("DOMContentLoaded", () => {
    onAuthStateChanged(auth, (user) => {
        const usernameDisplay = document.getElementById("usernameSpan");
        if (user) {
            usernameDisplay.textContent = user.displayName || user.email;
        } else {
            usernameDisplay.textContent = "Đăng nhập";
        }
    });
});

let countries = [];
let score = 0;
let attempts = 3;
let currentCountry = {};

// Lấy dữ liệu từ API và khởi tạo game
async function initGame() {
    try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,flags,capital');
        const allCountries = await response.json();
        countries = allCountries.filter(country =>
            country.flags && country.flags.png &&
            country.capital && country.capital.length > 0
        );

        score = 0;
        attempts = 3;
        document.getElementById('score').innerText = score;
        document.getElementById('attempts').innerText = attempts;
        document.getElementById('retryButton').style.display = 'none';
        document.getElementById('countryName').disabled = false;
        document.querySelector('.input-container button').disabled = false;

        selectRandomCountry();
        document.getElementById('message').innerText = 'Hãy đoán tên quốc gia này!';
        document.getElementById('message').className = '';
    } catch (error) {
        console.error('Lỗi tải dữ liệu quốc gia:', error);
        document.getElementById('message').innerText = 'Không thể tải dữ liệu quốc gia. Vui lòng thử lại sau.';
        document.getElementById('message').className = 'incorrect';
    }
}

// Chọn quốc gia ngẫu nhiên
function selectRandomCountry() {
    if (countries.length === 0) {
        document.getElementById('message').innerText = 'Không còn quốc gia nào để đoán! Hãy thử lại.';
        document.getElementById('message').className = 'incorrect';
        document.getElementById('countryName').disabled = true;
        document.querySelector('.input-container button').disabled = true;
        document.getElementById('retryButton').style.display = 'inline-block';
        return;
    }

    const randomIndex = Math.floor(Math.random() * countries.length);
    currentCountry = countries[randomIndex];

    const flagUrl = currentCountry.flags.png || currentCountry.flags.svg || '';
    document.getElementById('flag').src = flagUrl;
    document.getElementById('flag').alt = `Quốc kỳ của ${currentCountry.name.common}`;

    document.getElementById('capitalHint').innerText = currentCountry.capital ? currentCountry.capital[0] : 'Không có thủ đô';
    document.getElementById('message').innerText = '';
    document.getElementById('message').className = '';
    document.getElementById('countryName').value = '';
    document.getElementById('countryName').focus();
}

// Kiểm tra dự đoán
function checkGuess() {
    if (attempts <= 0 || document.getElementById('countryName').disabled) {
        return;
    }

    const userGuess = document.getElementById('countryName').value.trim();
    const messageElement = document.getElementById('message');
    const countryNameInput = document.getElementById('countryName');

    messageElement.innerText = '';
    messageElement.className = '';

    if (userGuess === '') {
        messageElement.innerText = 'Vui lòng nhập tên quốc gia!';
        messageElement.className = 'incorrect';
        countryNameInput.focus();
        return;
    }

    const isCorrect = userGuess.toLowerCase() === currentCountry.name.common.toLowerCase();

    if (isCorrect) {
        score++;
        messageElement.innerText = '🎉 Chính xác! Bạn thật giỏi!';
        messageElement.className = 'correct';
        countryNameInput.value = '';

        setTimeout(selectRandomCountry, 1500);
    } else {
        attempts--;
        messageElement.innerText = `❌ Sai rồi! Còn ${attempts} lượt.`;
        messageElement.className = 'incorrect';
        countryNameInput.value = '';
        countryNameInput.focus();
    }

    document.getElementById('score').innerText = score;
    document.getElementById('attempts').innerText = attempts;

    // Xử lý khi hết lượt chơi
    if (attempts === 0) {
        messageElement.innerText = '💀 Trò chơi kết thúc! Điểm của bạn: ' + score + ' (Nhấn "Thử lại" để chơi lại)';
        countryNameInput.disabled = true;
        document.querySelector('.input-container button').disabled = true;
        document.getElementById('retryButton').style.display = 'inline-block';

        // XỬ LÝ LƯU ĐIỂM THEO TÊN ĐĂNG NHẬP
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        const loggedInUsername = localStorage.getItem('username'); // Lấy tên người dùng từ localStorage

        if (isLoggedIn && loggedInUsername) {
            saveScoreToLeaderboard(loggedInUsername, score);
            alert(`Điểm của bạn (${score}) đã được lưu với tên: ${loggedInUsername}!`);
        } else {
            const confirmLogin = confirm("Bạn chưa đăng nhập. Đăng nhập ngay để lưu điểm với tên của mình?");
            if (confirmLogin) {
                sessionStorage.setItem('pendingScore', score); 
                window.location.href = 'login.html'; 
                return;
            } else {
                const playerName = prompt("Nếu không đăng nhập, điểm của bạn sẽ được lưu là 'Người chơi ẩn danh'. Bạn có muốn nhập tên khác không (hoặc để trống để dùng 'Người chơi ẩn danh')?");
                if (playerName && playerName.trim() !== '') {
                    saveScoreToLeaderboard(playerName.trim(), score);
                } else if (score > 0) {
                    saveScoreToLeaderboard("Người chơi ẩn danh", score);
                }
                alert("Điểm của bạn đã được lưu! Đăng nhập lần sau để dùng tên thật nhé.");
            }
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const retryBtn = document.getElementById("retryButton");
    if (retryBtn) {
        retryBtn.addEventListener("click", () => {
            retryGame();
            loadLeaderboard();
        });
    }
});

window.retryGame = function() {
    initGame();
    loadLeaderboard();
};

document.addEventListener("DOMContentLoaded", function () {
  const guessInput = document.getElementById("countryName");
  const guessBtn = document.querySelector(".input-container button");

  guessBtn.addEventListener("click", checkGuess);
  guessInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      checkGuess();
    }
  });
});

// Chạy hàm khởi tạo và tải bảng xếp hạng khi DOM đã tải xong
document.addEventListener('DOMContentLoaded', () => {
    const pendingScore = sessionStorage.getItem('pendingScore');
    const isLoggedInAfterRedirect = localStorage.getItem('isLoggedIn') === 'true';
    const loggedInUsernameAfterRedirect = localStorage.getItem('username');

    if (pendingScore && isLoggedInAfterRedirect && loggedInUsernameAfterRedirect) {
        sessionStorage.removeItem('pendingScore');
        saveScoreToLeaderboard(loggedInUsernameAfterRedirect, parseInt(pendingScore));
        alert(`Chào mừng ${loggedInUsernameAfterRedirect}! Điểm của bạn (${pendingScore}) từ ván trước đã được lưu!`);
    }

    initGame();
    loadLeaderboard();

    // Logic hiển thị nút đăng nhập/đăng xuất
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (isLoggedIn) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'block';
    } else {
        loginBtn.style.display = 'block';
        logoutBtn.style.display = 'none';
    }

    if (logoutBtn) {
        logoutBtn.querySelector('#logout').addEventListener('click', (event) => {
            event.preventDefault();
            localStorage.removeItem('isLoggedIn'); 
            localStorage.removeItem('username'); 
            alert('Bạn đã đăng xuất thành công!');
            location.reload();
        });
    }
});

// **Phần login Firebase đã chỉnh sửa**
const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = loginForm['email'].value;
        const password = loginForm['password'].value;

        signInWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('username', user.displayName || user.email);

                const pendingScore = sessionStorage.getItem('pendingScore');
                if (pendingScore) {
                    saveScoreToLeaderboard(user.displayName || user.email, parseInt(pendingScore));
                    sessionStorage.removeItem('pendingScore');
                    alert(`Điểm của bạn (${pendingScore}) đã được lưu với tên: ${user.displayName || user.email}!`);
                }

                window.location.href = 'index.html';
            })
            .catch((error) => {
                let message = '';
                switch (error.code) {
                    case 'auth/wrong-password':
                        message = '❌ Sai mật khẩu!';
                        break;
                    case 'auth/user-not-found':
                        message = '❌ Tài khoản không tồn tại!';
                        break;
                    case 'auth/invalid-email':
                        message = '❌ Email không hợp lệ!';
                        break;
                    default:
                        message = error.message;
                }
                loginMessage.textContent = message;
                loginMessage.className = 'incorrect';
            });
    });
}

// Cập nhật cho Bảng Xếp Hạng (Leaderboard)
const loadLeaderboard = () => {
    const leaderboardBody = document.querySelector('#leaderboard tbody');
    if (!leaderboardBody) return;

    leaderboardBody.innerHTML = '';

    const scores = JSON.parse(localStorage.getItem('leaderboardScores')) || [];
    scores.sort((a, b) => b.score - a.score);

    scores.slice(0, 10).forEach((entry, index) => {
        const row = leaderboardBody.insertRow();
        row.insertCell(0).textContent = index + 1;
        row.insertCell(1).textContent = entry.name;
        row.insertCell(2).textContent = entry.score;
    });
};

const saveScoreToLeaderboard = (playerName, finalScore) => {
    const scores = JSON.parse(localStorage.getItem('leaderboardScores')) || [];
    scores.push({ name: playerName, score: finalScore });
    localStorage.setItem('leaderboardScores', JSON.stringify(scores));
    loadLeaderboard();
};

document.addEventListener("DOMContentLoaded", () => {
  const usernameDisplay = document.getElementById("usernameDisplay");
  const username = localStorage.getItem("username");

  if (usernameDisplay && username) {
    usernameDisplay.textContent = username;
  }
});