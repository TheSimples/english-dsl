DSL 1
TEST "THIS / THAT / THESE / THOSE"
DESCRIPTION "Вказівні слова: кількість і відстань"
CATEGORY "Grammar"
LEVEL "A1"

THEORY
TITLE "Який, скільки і де?"
TEXT "Спочатку визначте **кількість**, потім **відстань**."
ROW "" "Поруч" "Далеко"
ROW "Один" "**this**" "**that**"
ROW "Багато" "**these**" "**those**"
EXAMPLE "This is my pen." "Це моя ручка (поруч)."
EXAMPLE "That is our house." "То наш дім (далеко)."
EXAMPLE "These are my keys." "Це мої ключі."
EXAMPLE "Those are birds." "То птахи."
RULE "З this/that дієслово **is**, з these/those — **are**."
END

QUESTION "Книга поруч із людиною. Оберіть слово"
TYPE single
IMAGE "🧑📕"
TEXT "___ is a book."
OPTION "This" CORRECT
OPTION "That"
OPTION "These"
EXPLANATION "Один предмет поруч: this."
END
QUESTION "Машина далеко"
TYPE fill
IMAGE "🧑 . . . . . . . . 🚗"
TEXT "___ is a car."
ANSWER "That"
END
QUESTION "Яблука поруч"
TYPE single
IMAGE "🧑🍎🍎🍎"
TEXT "___ are apples."
OPTION "These" CORRECT
OPTION "Those"
OPTION "This"
END
QUESTION "Дерева далеко"
TYPE fill
IMAGE "🧑 . . . . . . . . 🌳🌳🌳"
TEXT "___ are trees."
ANSWER "Those"
END
QUESTION "Оберіть слова для множини"
TYPE multiple
OPTION "this"
OPTION "these" CORRECT
OPTION "that"
OPTION "those" CORRECT
END
QUESTION "Перекладіть англійською"
TYPE translation
TEXT "Ці квіти красиві."
ANSWER "These flowers are beautiful.|These flowers are pretty."
END
QUESTION "Виправіть помилку"
TYPE error
TEXT "Those is my bags."
ANSWER "Those are my bags."
EXPLANATION "Множина: are."
END
QUESTION "Встановіть відповідності"
TYPE matching
PAIR "this" "один поруч"
PAIR "that" "один далеко"
PAIR "these" "багато поруч"
PAIR "those" "багато далеко"
END
QUESTION "Картка"
TYPE flashcard
FRONT "these"
BACK "ці (поруч): These shoes are new."
END
QUESTION "Створіть речення зі словом this про предмет поруч: ручка синя"
TYPE text
ANSWER "This pen is blue.|This is a blue pen."
HINT "Почніть зі слова This."
END
