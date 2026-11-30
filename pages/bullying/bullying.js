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
        return "Ситуация";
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
        return "Травля";
    }
}

class HackSituation extends Situation {
    getType() {
        return "Взлом";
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

        this.#root.innerHTML = `<p class="game-counter">> Ситуация ${this.#index + 1} из ${this.#situations.length}</p>`;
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
            feedback.innerHTML = `<p class="feedback-result">[OK] Верно!</p>`;
        } else {
            feedback.classList.add("feedback-wrong");
            feedback.innerHTML = `<p class="feedback-result">[X] Лучше поступить иначе</p>`;
        }

        let explanation = document.createElement("p");
        explanation.classList.add("feedback-explanation");
        explanation.innerText = situation.Explanation;
        feedback.append(explanation);
        this.#root.append(feedback);

        let text = "Дальше →";
        if (this.#index === this.#situations.length - 1) {
            text = "Показать результат";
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
            return "Отлично! Ты точно знаешь, что делать в трудной ситуации.";
        } else if (percent >= 60) {
            return "Хорошо! Перечитай блоки выше, где ошибся, и всё получится.";
        } else {
            return "Стоит ещё раз прочитать раздел. Главное: не молчи и расскажи взрослому.";
        }
    }

    showResult() {
        let game = this;

        this.#root.innerHTML = `<p class="game-result">> Результат: ${this.#score} из ${this.#situations.length}</p><p class="game-verdict">${this.getVerdict()}</p><p class="game-verdict">Если тебе плохо прямо сейчас, звони <strong>116 111</strong>: бесплатно и анонимно.</p>`;

        this.createButton(this.#root, "Пройти ещё раз", "button", function () {
            game.start();
        });
    }
}

let situations = [
    new BullyingSituation(
        "Одноклассники создали общий чат, где выкладывают про тебя обидные мемы.",
        [
            new Choice("Написать в чат что-то ещё обиднее в ответ", false),
            new Choice("Сделать скриншоты, выйти из чата и рассказать взрослому", true),
            new Choice("Молча терпеть, пока само не пройдёт", false)
        ],
        "Скриншоты — доказательства, без них взрослым и школе сложнее помочь. Ответная агрессия только раззадорит обидчиков, а молчание затягивает травлю."
    ),
    new BlackmailSituation(
        "Незнакомец из игры просит прислать фото, а после отказа пишет, что «всем расскажет», если ты не согласишься.",
        [
            new Choice("Прислать фото, чтобы отстал", false),
            new Choice("Попробовать договориться и попросить не писать", false),
            new Choice("Не отвечать, заблокировать, сохранить переписку и рассказать взрослому", true),
            new Choice("Удалить переписку и забыть", false)
        ],
        "Шантажист не остановится после первого фото: требования будут расти. Переписка нужна как доказательство, а взрослый поможет обратиться в полицию."
    ),
    new HackSituation(
        "Ты не можешь войти в Instagram, а друзья пишут, что от твоего имени им приходят просьбы скинуть деньги.",
        [
            new Choice("Восстановить доступ через официальную поддержку и предупредить друзей", true),
            new Choice("Создать новый аккаунт и забыть про старый", false),
            new Choice("Написать в комментариях под постом: «меня взломали»", false)
        ],
        "Старый аккаунт продолжит обманывать твоих друзей. Восстанови доступ через официальную форму, смени пароль, включи 2FA и предупреди всех другим способом."
    ),
    new BullyingSituation(
        "Кто-то сделал фейковый аккаунт с твоим именем и фото и пишет от него гадости.",
        [
            new Choice("Написать фейку и потребовать удалить страницу", false),
            new Choice("Пожаловаться на аккаунт в соцсеть и попросить друзей тоже отправить жалобу", true),
            new Choice("Ничего не делать, всё равно все поймут, что это не ты", false)
        ],
        "В каждой соцсети есть жалоба «Выдаёт себя за другого». Чем больше жалоб, тем быстрее страницу удалят. Переписка с фейком ничего не даст."
    ),
    new BlackmailSituation(
        "Тебе пишут: «У меня есть твоя переписка. Переведи 500 грн, или я выложу её в сеть».",
        [
            new Choice("Перевести деньги, это небольшая сумма", false),
            new Choice("Не платить, сохранить сообщения и вместе со взрослым обратиться в киберполицию", true),
            new Choice("Пригрозить шантажисту в ответ", false)
        ],
        "После оплаты шантажист почти всегда просит ещё. Шантаж — преступление, о нём сообщают в полицию (102) или киберполицию."
    ),
    new BullyingSituation(
        "Ты видишь, что в общем чате травят твоего одноклассника.",
        [
            new Choice("Поставить смайлик, чтобы не стать следующим", false),
            new Choice("Промолчать, это не моё дело", false),
            new Choice("Поддержать его в личных сообщениях и рассказать учителю", true)
        ],
        "Даже одно сообщение поддержки много значит для того, кого травят. А взрослые могут остановить травлю, о которой знают."
    )
];

let game = new SituationGame(document.querySelector("#game-root"), situations);
game.start();
