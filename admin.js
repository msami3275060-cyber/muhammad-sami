
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const loginBtn = document.getElementById("loginBtn");
    const loginMessage = document.getElementById("loginMessage");

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";
    loginMessage.textContent = "";

    try {
        const response = await fetch(
            "http://localhost:5000/api/admin/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        sessionStorage.setItem("adminToken", data.token);

        loginMessage.style.color = "#b8ff35";
        loginMessage.textContent = "Login successful! Opening dashboard...";

        window.location.href = "dashboard.html";

    } catch (error) {
        loginMessage.style.color = "#ff5555";
        loginMessage.textContent = error.message;

    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Login to Dashboard →";
    }
});
