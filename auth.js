let isLoginMode = true;

function toggleForm() {
    isLoginMode = !isLoginMode;
    const title = document.getElementById('form-title');
    const mainBtn = document.getElementById('main-btn');
    const secBtn = document.getElementById('secondary-btn');

    if (isLoginMode) {
        title.innerText = "Вхід у систему";
        mainBtn.innerText = "Увійти";
        secBtn.innerText = "Немає аккаунту? Реєстрація";
    } else {
        title.innerText = "Реєстрація";
        mainBtn.innerText = "Створити аккаунт";
        secBtn.innerText = "Вже є аккаунт? Увійти";
    }
}

function authAction() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (!user || !pass) { alert("Заповніть поля!"); return; }

    let users = JSON.parse(localStorage.getItem('wood_users')) || [];

    if (isLoginMode) {
        const foundUser = users.find(u => u.login === user && u.pass === pass);
        if (foundUser) {
            localStorage.setItem('isLoggedIn', 'true');
            window.location.href = 'admin.html';
        } else { alert("Невірний логін або пароль"); }
    } else {
        if (users.find(u => u.login === user)) { alert("Логін зайнятий"); return; }
        users.push({ login: user, pass: pass });
        localStorage.setItem('wood_users', JSON.stringify(users));
        alert("Успішно! Тепер увійдіть.");
        toggleForm();
    }
}