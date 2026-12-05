class Message {
    #sender;
    #text;
    #isPhishing;
    #explanation;

    constructor(sender, text, isPhishing, explanation) {
        this.#sender = sender;
        this.#text = text;
        this.#isPhishing = isPhishing;
        this.#explanation = explanation;
    }

    get IsPhishing() {
        return this.#isPhishing;
    }

    get Explanation() {
        return this.#explanation;
    }

    getType() {
        return "Повідомлення";
    }

    render() {
        let div = document.createElement("div");
        div.classList.add("message");
        div.innerHTML = `<p class="message-type">[ ${this.getType()} ] ${this.#sender}</p><p class="message-text">${this.#text}</p>`;
        return div;
    }
}

class EmailMessage extends Message {
    getType() {
        return "Лист";
    }
}

class SmsMessage extends Message {
    getType() {
        return "SMS";
    }
}

class ChatMessage extends Message {
    getType() {
        return "Месенджер";
    }
}

class PhishingTrainer {
    #root;
    #messages;
    #index = 0;
    #score = 0;

    constructor(root, messages) {
        this.#root = root;
        this.#messages = messages;
    }

    createButton(text, onClick) {
        let button = document.createElement("button");
        button.classList.add("button");
        button.innerText = text;
        button.addEventListener("click", onClick);
        this.#root.append(button);
    }

    start() {
        this.#index = 0;
        this.#score = 0;
        this.showMessage();
    }

    showMessage() {
        let message = this.#messages[this.#index];

        this.#root.innerHTML = `<p class="trainer-counter">> Повідомлення ${this.#index + 1} из ${this.#messages.length}</p>`;
        this.#root.append(message.render());

        this.createButton("СПРАВЖНЄ", function () {
            trainer.answer(false);
        });
        this.createButton("ФІШИНГ", function () {
            trainer.answer(true);
        });
    }

    answer(userSaysPhishing) {
        let trainer = this;
        let message = this.#messages[this.#index];
        let result = "[X] Помилка!";

        if (userSaysPhishing === message.IsPhishing) {
            this.#score++;
            result = "[OK] Правильно!";
        }

        for (const button of this.#root.querySelectorAll("button")) {
            button.remove();
        }

        let feedback = document.createElement("div");
        feedback.classList.add("feedback");
        feedback.innerHTML = `<p class="feedback-result">${result}</p><p class="feedback-explanation">${message.Explanation}</p>`;
        this.#root.append(feedback);

        this.createButton("Далі →", function () {
            trainer.next();
        });
    }

    next() {
        this.#index++;
        if (this.#index < this.#messages.length) {
            this.showMessage();
        } else {
            this.showResult();
        }
    }

    showResult() {
        let trainer = this;
        this.#root.innerHTML = `<p class="trainer-result">> Результат: ${this.#score} из ${this.#messages.length}</p>`;

        this.createButton("Пройти ще раз", function () {
            trainer.start();
        });
    }
}

let messages = [
    new SmsMessage("+380 67 ***-**-41",
        "Привіт, це Саша! Тобі прийшов код, я випадково ввів твій номер. Скинь його, дуже терміново!",
        true, "Фішинг: просять код з SMS і квапять. Код не можна повідомляти нікому."),
    new EmailMessage("no-reply@accounts.google.com",
        "У ваш акаунт виконано вхід з нового пристрою. Якщо це були не ви, перевірте налаштування акаунта.",
        false, "Справжнє: адреса google.com, немає посилань і прохань ввести пароль."),
    new ChatMessage("FreeNitro_Bot",
        "Тобі подарували Discord Nitro! Забери до кінця дня: discord-gifts.net/claim",
        true, "Фішинг: «подарунок» від незнайомця, терміновість і підроблена адреса замість discord.com."),
    new ChatMessage("Мама",
        "Не забудь, о 17:00 тренування. Вечеря в холодильнику.",
        false, "Справжнє: знайомий контакт, немає посилань, прохань про гроші чи коди."),
    new SmsMessage("+380 93 ***-**-07",
        "Ви виграли iPhone! Оплатіть доставку 150 грн",
        true, "Фішинг: «ти виграв», просять гроші і дають скорочене посилання.")
];

let trainer = new PhishingTrainer(document.querySelector("#trainer-root"), messages);
trainer.start();
