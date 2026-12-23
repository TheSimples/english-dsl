# Lingua DSL
Конструктор тестів з англійської на власній мові розмітки. React + Vite, без сервера.

## Запуск
Потрібен Node.js 18+.

    npm install
    npm run dev      # розробка
    npm test         # тести парсера
    npm run build    # готовий сайт у dist/

## Завантаження на GitHub
Створіть порожній репозиторій, далі в папці проєкту:

    git init && git add . && git commit -m "Initial version"
    git branch -M main
    git remote add origin https://github.com/USER/REPO.git
    git push -u origin main

## Мова розмітки (версія 1)
Приклади: `src/data/*.dsl`. Рядок = команда, значення в лапках, `#` — коментар.

- Документ: `DSL 1`, `TEST`, `DESCRIPTION`, `CATEGORY`, `LEVEL`.
- Теорія (необов’язкова): `THEORY` … `END`; усередині `TITLE`, `SECTION`, `HEADING`, `TEXT`, `LIST`, `RULE`, `NOTE`, `WARNING`, `EXAMPLE "en" "переклад"`, `ROW "a" "b"`, `IMAGE`. Виділення: `**жирний**`, `==маркер==`. `SECTION` закривати не обов’язково.
- Завдання: `QUESTION "..."`, `TYPE`, …, `END`.
- У reading можна додати друге `QUESTION "..."` після `TEXT`: це запитання до тексту.
- Типи: single, multiple (`OPTION "..." CORRECT`); text, translation, error (`ANSWER`, варіанти через `|`); fill (`___` і по одному `ANSWER` на пропуск); truefalse (`ANSWER "true"`); matching (`PAIR "a" "b"`); ordering (`ITEM` у правильному порядку); flashcard (`FRONT`, `BACK`); reading, listening (`OPTION` або `ANSWER`; для listening також `SPEAK` чи `AUDIO`).
- Додатково: `HINT`, `EXPLANATION`, `IMAGE` (URL або емодзі), `AUDIO`, `SPEAK`, `SHUFFLE`, `ATTEMPTS n`, `POINTS n`.
