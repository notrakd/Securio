class Choice {
    #text;
    #isCorrect;

    constructor(text, isCorrect) {
        this.#text = text;
        this.#isCorrect = isCorrect;
    }

    get Text() {
        return this.#text;
    }

    get IsCorrect() {
        return this.#isCorrect;
    }
}

class Situation {
    #text;
    #choices;
    #explanation;

    constructor(text, choices, explanation) {
        this.#text = text;
        this.#choices = choices;
        this.#explanation = explanation;
    }

    get Choices() {
        return this.#choices;
    }

    get Explanation() {
        return this.#explanation;
    }

    getType() {
        return "Ситуація";
    }

    render() {
        let div = document.createElement("div");
        div.classList.add("situation");
        div.innerHTML = `<p class="situation-type">${this.getType()}</p><p class="situation-text">${this.#text}</p>`;
        return div;
    }
}

class BullyingSituation extends Situation {
    getType() {
        return "Цькування";
    }
}

class HackSituation extends Situation {
    getType() {
        return "Злам";
    }
}

class BlackmailSituation extends Situation {
    getType() {
        return "Шантаж";
    }
}

class SituationGame {
    #root;
    #situations;
    #index = 0;
    #score = 0;

    constructor(root, situations) {
        this.#root = root;
        this.#situations = situations;
    }

    createButton(parent, text, className, onClick) {
        let button = document.createElement("button");
        button.classList.add(className);
        button.innerText = text;
        button.addEventListener("click", onClick);
        parent.append(button);
        return button;
    }

    start() {
        this.#index = 0;
        this.#score = 0;
        this.showSituation();
    }

    showSituation() {
        let game = this;
        let situation = this.#situations[this.#index];

        this.#root.innerHTML = `<p class="game-counter">> Ситуація ${this.#index + 1} из ${this.#situations.length}</p>`;
        this.#root.append(situation.render());

        let options = document.createElement("div");
        options.classList.add("options");
        this.#root.append(options);

        for (const choice of situation.Choices) {
            this.createButton(options, choice.Text, "option", function () {
                game.answer(choice);
            });
        }
    }

    answer(selected) {
        let game = this;
        let situation = this.#situations[this.#index];
        let buttons = this.#root.querySelectorAll(".option");
        let choices = situation.Choices;

        for (let i = 0; i < buttons.length; i++) {
            buttons[i].disabled = true;
            if (choices[i].IsCorrect) {
                buttons[i].classList.add("option-right");
            } else if (choices[i] === selected) {
                buttons[i].classList.add("option-wrong");
            }
        }

        let feedback = document.createElement("div");
        feedback.classList.add("feedback");

        if (selected.IsCorrect) {
            this.#score++;
            feedback.classList.add("feedback-right");
            feedback.innerHTML = `<p class="feedback-result">[OK] Правильно!</p>`;
        } else {
            feedback.classList.add("feedback-wrong");
            feedback.innerHTML = `<p class="feedback-result">[X] Краще вчинити інакше</p>`;
        }

        let explanation = document.createElement("p");
        explanation.classList.add("feedback-explanation");
        explanation.innerText = situation.Explanation;
        feedback.append(explanation);
        this.#root.append(feedback);

        let text = "Далі →";
        if (this.#index === this.#situations.length - 1) {
            text = "Показати результат";
        }

        this.createButton(this.#root, text, "button", function () {
            game.next();
        });
    }

    next() {
        this.#index++;
        if (this.#index < this.#situations.length) {
            this.showSituation();
        } else {
            this.showResult();
        }
    }

    getVerdict() {
        let percent = this.#score / this.#situations.length * 100;

        if (percent === 100) {
            return "Чудово! Ти точно знаєш, що робити у складній ситуації.";
        } else if (percent >= 60) {
            return "Добре! Перечитай блоки вище, де помилився, і все вийде.";
        } else {
            return "Варто ще раз прочитати розділ. Головне: не мовчи і розкажи дорослому.";
        }
    }

    showResult() {
        let game = this;

        this.#root.innerHTML = `<p class="game-result">> Результат: ${this.#score} из ${this.#situations.length}</p><p class="game-verdict">${this.getVerdict()}</p><p class="game-verdict">Якщо тобі погано прямо зараз, телефонуй <strong>116 111</strong>: безкоштовно й анонімно.</p>`;

        this.createButton(this.#root, "Пройти ще раз", "button", function () {
            game.start();
        });
    }
}

let situations = [
    new BullyingSituation(
        "Однокласники створили спільний чат, де викладають про тебе образливі меми.",
        [
            new Choice("Написати в чат щось ще образливіше у відповідь", false),
            new Choice("Зробити скриншоти, вийти з чату і розповісти дорослому", true),
            new Choice("Мовчки терпіти, поки само не минеться", false)
        ],
        "Скриншоти – докази, без них дорослим і школі складніше допомогти. Агресія у відповідь лише розпалить кривдників, а мовчання затягує цькування."
    ),
    new BlackmailSituation(
        "Незнайомець із гри просить надіслати фото, а після відмови пише, що «всім розповість», якщо ти не погодишся.",
        [
            new Choice("Надіслати фото, щоб відчепився", false),
            new Choice("Спробувати домовитися і попросити не писати", false),
            new Choice("Не відповідати, заблокувати, зберегти листування і розповісти дорослому", true),
            new Choice("Видалити листування і забути", false)
        ],
        "Шантажист не зупиниться після першого фото: вимоги зростатимуть. Листування потрібне як доказ, а дорослий допоможе звернутися до поліції."
    ),
    new HackSituation(
        "Ти не можеш увійти в Instagram, а друзі пишуть, що від твого імені їм приходять прохання скинути гроші.",
        [
            new Choice("Відновити доступ через офіційну підтримку і попередити друзів", true),
            new Choice("Створити новий акаунт і забути про старий", false),
            new Choice("Написати в коментарях під постом: «мене зламали»", false)
        ],
        "Старий акаунт і далі обманюватиме твоїх друзів. Віднови доступ через офіційну форму, зміни пароль, увімкни 2FA і попередь усіх іншим способом."
    ),
    new BullyingSituation(
        "Хтось зробив фейковий акаунт з твоїм ім'ям і фото та пише з нього гидоти.",
        [
            new Choice("Написати фейку і вимагати видалити сторінку", false),
            new Choice("Поскаржитися на акаунт у соцмережу і попросити друзів теж надіслати скаргу", true),
            new Choice("Нічого не робити, все одно всі зрозуміють, що це не ти", false)
        ],
        "У кожній соцмережі є скарга «Видає себе за іншу особу». Що більше скарг, то швидше сторінку видалять. Листування з фейком нічого не дасть."
    ),
    new BlackmailSituation(
        "Тобі пишуть: «У мене є твоє листування. Переведи 500 грн, або я викладу його в мережу».",
        [
            new Choice("Перевести гроші, це невелика сума", false),
            new Choice("Не платити, зберегти повідомлення і разом із дорослим звернутися до кіберполіції", true),
            new Choice("Пригрозити шантажисту у відповідь", false)
        ],
        "Після оплати шантажист майже завжди просить ще. Шантаж – злочин, про нього повідомляють у поліцію (102) або кіберполіцію."
    ),
    new BullyingSituation(
        "Ти бачиш, що в спільному чаті цькують твого однокласника.",
        [
            new Choice("Поставити смайлик, щоб не стати наступним", false),
            new Choice("Промовчати, це не моя справа", false),
            new Choice("Підтримати його в особистих повідомленнях і розповісти вчителю", true)
        ],
        "Навіть одне повідомлення підтримки багато важить для того, кого цькують. А дорослі можуть зупинити цькування, про яке знають."
    )
];

let game = new SituationGame(document.querySelector("#game-root"), situations);
game.start();
