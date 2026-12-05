class PasswordChecker {
    constructor(form, input, output, toggle) {
        this.form = form;
        this.input = input;
        this.output = output;
        this.toggle = toggle;
        this.busy = false;

        this.popularPasswords = new Set([
            "123456", "123456789", "12345678", "12345", "1234567",
            "qwerty", "qwerty123", "password", "password1", "admin",
            "111111", "000000", "abc123", "iloveyou", "dragon",
            "letmein", "monkey", "welcome", "пароль", "йцукен",
            "1234567890"
        ]);

        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.execute();
        });

        this.toggle.addEventListener("click", () => this.toggleVisibility());

        this.printInitial();
    }

    printInitial() {
        this.addLine("> Система готова. Введи help для списку команд.", "muted");
    }

    addLine(text, type = "") {
        const line = document.createElement("p");
        line.className = `terminal-line ${type}`.trim();
        line.textContent = text;
        this.output.append(line);
        this.output.scrollTop = this.output.scrollHeight;
        return line;
    }

    async printLines(lines, delay = 280) {
        this.busy = true;
        for (const item of lines) {
            await new Promise(resolve => setTimeout(resolve, delay));
            this.addLine(item.text, item.type || "");
        }
        this.busy = false;
    }

    clear() {
        this.output.replaceChildren();
        this.addLine("> Екран очищено.", "muted");
    }

    toggleVisibility() {
        const isHidden = this.input.type === "password";
        this.input.type = isHidden ? "text" : "password";
        this.toggle.textContent = isHidden ? "Сховати" : "Показати";
        this.toggle.setAttribute(
            "aria-label",
            isHidden ? "Сховати пароль" : "Показати пароль"
        );
        this.input.focus();
    }

    execute() {
        if (this.busy) return;

        const value = this.input.value;
        const command = value.trim().toLowerCase();
        if (!value) return;

        this.addLine(`> ${command === "generate" || command === "help" || command === "tips" || command === "clear" ? command : "••••••••••"}`);
        this.input.value = "";

        if (command === "help") {
            this.showHelp();
        } else if (command === "tips") {
            this.showTips();
        } else if (command === "clear") {
            this.clear();
        } else if (command === "generate") {
            this.generatePassword();
        } else {
            this.checkPassword(value);
        }
    }

    showHelp() {
        const lines = [
            { text: "> ДОСТУПНІ КОМАНДИ", type: "ok" },
            { text: "help      — показати список команд", type: "muted" },
            { text: "generate  — створити випадковий надійний пароль", type: "muted" },
            { text: "clear     — очистити термінал", type: "muted" },
            { text: "tips      — показати короткі поради", type: "muted" },
            { text: "Будь-яке інше введення буде перевірено як пароль.", type: "muted" }
        ];
        this.printLines(lines, 100);
    }

    showTips() {
        const lines = [
            { text: "> КОРОТКІ ПОРАДИ", type: "ok" },
            { text: "1. Використовуй пароль довжиною від 12–16 символів.", type: "muted" },
            { text: "2. Створюй окремий пароль для кожного акаунта.", type: "muted" },
            { text: "3. Не використовуй ім'я, дату народження та прості послідовності.", type: "muted" },
            { text: "4. Зберігай паролі в надійному менеджері.", type: "muted" },
            { text: "5. Увімкни двофакторний захист (2FA).", type: "muted" }
        ];
        this.printLines(lines, 130);
    }

    generatePassword() {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?";
        const bytes = new Uint32Array(20);

        if (!window.crypto || !window.crypto.getRandomValues) {
            this.addLine("[X] Генератор недоступний у цьому браузері.", "error");
            return;
        }

        window.crypto.getRandomValues(bytes);
        let password = "";
        for (const byte of bytes) {
            password += chars[byte % chars.length];
        }

        this.addLine("[OK] Випадковий приклад створено локально:", "ok");
        this.addLine(password, "strong");
        this.addLine("Збережи його в менеджері паролів. Не використовуй цей приклад як пароль від важливого акаунта.", "muted");
    }

    isPopular(password) {
        const normalized = password.toLowerCase().replace(/\s+/g, "");
        return this.popularPasswords.has(normalized);
    }

    hasSimpleSequence(password) {
        const lower = password.toLowerCase();
        const sequences = [
            "0123", "1234", "2345", "3456", "4567", "5678", "6789",
            "abcd", "bcde", "cdef", "qwer", "wert", "erty", "asdf",
            "sdfg", "zxcv", "йцук", "цукен", "фыва"
        ];

        if (sequences.some(sequence => lower.includes(sequence))) return true;
        if (/(.)\1{2,}/u.test(password)) return true;

        return false;
    }

    looksLikeDateOrName(password) {
        const lower = password.toLowerCase();
        const datePattern = /(?:19|20)\d{2}|(?:0?[1-9]|[12]\d|3[01])(?:0?[1-9]|1[0-2])(?:19|20)?\d{2}/;
        const commonNames = [
            "alex", "andrew", "anna", "dima", "ivan", "max", "maria",
            "mike", "nikita", "sasha", "alexander", "анна", "алекс",
            "дима", "иван", "максим", "саша", "миша", "настя"
        ];

        return datePattern.test(lower) || commonNames.some(name => lower.includes(name));
    }

    calculateScore(password) {
        let score = 0;
        const length = password.length;

        if (length >= 16) score += 30;
        else if (length >= 12) score += 25;
        else if (length >= 8) score += 15;

        const checks = {
            upper: /[A-ZА-ЯЁ]/.test(password),
            lower: /[a-zа-яё]/.test(password),
            digit: /\d/.test(password),
            special: /[^A-Za-zА-Яа-яЁё0-9]/.test(password),
            popular: this.isPopular(password),
            sequence: this.hasSimpleSequence(password),
            personal: this.looksLikeDateOrName(password)
        };

        if (checks.upper) score += 10;
        if (checks.lower) score += 10;
        if (checks.digit) score += 10;
        if (checks.special) score += 15;
        if (!checks.popular) score += 15;
        if (!checks.sequence) score += 5;
        if (!checks.personal) score += 5;

        return { score: Math.min(score, 100), checks };
    }

    getLevel(score, popular) {
        if (popular || score <= 29) return "ДУЖЕ СЛАБКИЙ";
        if (score <= 49) return "СЛАБКИЙ";
        if (score <= 69) return "СЕРЕДНІЙ";
        if (score <= 89) return "НАДІЙНИЙ";
        return "ДУЖЕ НАДІЙНИЙ";
    }

    estimateTime(score, length) {
        if (score < 30 || length < 8) return "миттєво або дуже швидко";
        if (score < 50) return "від кількох секунд до кількох годин";
        if (score < 70) return "від кількох годин до кількох місяців";
        if (score < 90) return "від кількох років до сотень років";
        return "багато сотень років і більше";
    }

    getAdvice(checks, length) {
        const advice = [];

        if (length < 12) advice.push("Збільш довжину хоча б до 12–16 символів.");
        if (!checks.upper || !checks.lower) advice.push("Додай поєднання великих і малих літер.");
        if (!checks.digit) advice.push("Додай цифри, не використовуючи очевидні дати.");
        if (!checks.special) advice.push("Додай спеціальні символи, наприклад !, @ або #.");
        if (checks.popular) advice.push("Не використовуй популярні та поширені паролі.");
        if (checks.sequence) advice.push("Прибери повтори та прості послідовності символів.");
        if (checks.personal) advice.push("Не використовуй імена та дати, які можна пов'язати з тобою.");
        if (advice.length === 0) {
            advice.push("Критерії виконано. Використовуй цей пароль лише для одного акаунта.");
            advice.push("Зберігай його в менеджері паролів і увімкни 2FA.");
        }

        return advice.slice(0, 3);
    }

    async checkPassword(password) {
        const { score, checks } = this.calculateScore(password);
        const popular = checks.popular;
        const level = this.getLevel(score, popular);
        const lines = [
            { text: "> Сканування пароля...", type: "ok" },
            { text: `[OK] Довжина: ${password.length} символів`, type: "ok" },
            { text: `${checks.upper ? "[OK] Є великі літери" : "[!!] Немає великих літер"}`, type: checks.upper ? "ok" : "warn" },
            { text: `${checks.lower ? "[OK] Є малі літери" : "[!!] Немає малих літер"}`, type: checks.lower ? "ok" : "warn" },
            { text: `${checks.digit ? "[OK] Є цифри" : "[!!] Немає цифр"}`, type: checks.digit ? "ok" : "warn" },
            { text: `${checks.special ? "[OK] Є спеціальні символи" : "[X] Немає спеціальних символів (!, @, # тощо)"}`, type: checks.special ? "ok" : "error" },
            { text: `${!popular ? "[OK] Немає у списку популярних паролів" : "[X] Пароль знайдено у списку популярних"}`, type: !popular ? "ok" : "error" },
            { text: `${!checks.sequence ? "[OK] Немає простих послідовностей і повторів" : "[!!] Виявлено повтори або просту послідовність"}`, type: !checks.sequence ? "ok" : "warn" },
            { text: `${!checks.personal ? "[OK] Не виявлено очевидних дат або поширених імен" : "[!!] Схоже на дату або поширене ім'я"}`, type: !checks.personal ? "ok" : "warn" }
        ];

        await this.printLines(lines, 240);
        this.showResult(score, level, popular, checks, password.length);
    }

    showResult(score, level, popular, checks, length) {
        const wrapper = document.createElement("div");
        wrapper.className = "strength-wrap";

        const label = document.createElement("p");
        label.className = "strength-label";
        label.textContent = "> Рівень надійності:";
        wrapper.append(label);

        const bar = document.createElement("div");
        bar.className = "strength-bar";
        bar.setAttribute("role", "img");
        bar.setAttribute("aria-label", `Надійність ${score} відсотків`);

        const filledCount = Math.round(score / 10);
        const colorClass = score < 50 ? "weak" : score < 70 ? "medium" : "strong";

        for (let i = 0; i < 10; i++) {
            const cell = document.createElement("span");
            cell.className = "strength-cell";
            if (i < filledCount) cell.classList.add("filled", colorClass);
            bar.append(cell);
        }

        wrapper.append(bar);

        const percent = document.createElement("p");
        percent.className = "strength-percent";
        percent.textContent = `[${"█".repeat(filledCount)}${"░".repeat(10 - filledCount)}] ${score}%`;
        wrapper.append(percent);
        this.output.append(wrapper);

        const title = document.createElement("p");
        title.className = `terminal-line result-title ${colorClass}`;
        title.textContent = `ПІДСУМОК: ${level}`;
        this.output.append(title);

        const time = document.createElement("p");
        time.className = "terminal-line muted";
        time.textContent = `Підбір займе приблизно: ${this.estimateTime(score, length)}.`;
        this.output.append(time);

        const adviceTitle = document.createElement("p");
        adviceTitle.className = "terminal-line ok";
        adviceTitle.textContent = "> ЩО МОЖНА ПОКРАЩИТИ:";
        this.output.append(adviceTitle);

        for (const tip of this.getAdvice(checks, length)) {
            this.addLine(`- ${tip}`, "muted");
        }

        if (popular) {
            this.addLine("[!] Популярний пароль завжди вважається дуже слабким.", "error");
        }

        this.output.scrollTop = this.output.scrollHeight;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#password-form");
    const input = document.querySelector("#password-input");
    const output = document.querySelector("#terminal-output");
    const toggle = document.querySelector("#toggle-password");

    if (form && input && output && toggle) {
        new PasswordChecker(form, input, output, toggle);
    }
});