DSL 1
TEST "Prepositions: IN / ON / AT"
DESCRIPTION "Прийменники часу та місця з практикою"
CATEGORY "Grammar"
LEVEL "A1"

THEORY
TITLE "Різниця між IN, ON та AT"
SECTION "IN: великі періоди та простір усередині"
TEXT "Місяці, роки, пори року, частини дня, міста, країни, приміщення."
EXAMPLE "in July, in 2026, in winter" "у липні, у 2026 році, взимку"
EXAMPLE "She is in the kitchen." "Вона на кухні."
SECTION "ON: дні, дати та поверхні"
EXAMPLE "on Monday, on 23 December" "у понеділок, 23 грудня"
EXAMPLE "The cup is on the table." "Чашка на столі."
EXAMPLE "on the bus" "в автобусі"
SECTION "AT: точний час і точка"
EXAMPLE "at 7 o'clock, at noon" "о сьомій, опівдні"
EXAMPLE "at the door, at the bus stop" "біля дверей, на зупинці"
HEADING "Коротко"
ROW "**IN**" "місяць, рік, місто"
ROW "**ON**" "день, дата, поверхня"
ROW "**AT**" "час, точка"
WARNING "Винятки: ==in the morning==, але ==at night==. У машині: ==in the car==."
END

QUESTION "Оберіть прийменник"
TYPE single
TEXT "I wake up ___ 7 o'clock."
OPTION "in"
OPTION "on"
OPTION "at" CORRECT
SHUFFLE
ATTEMPTS 2
EXPLANATION "Точний час: at."
END
QUESTION "Заповніть пропуски"
TYPE fill
TEXT "My birthday is ___ May. The party is ___ Saturday."
ANSWER "in"
ANSWER "on"
EXPLANATION "in + місяць, on + день тижня."
END
QUESTION "Оберіть усі правильні вирази"
TYPE multiple
OPTION "at night" CORRECT
OPTION "in Monday"
OPTION "on the wall" CORRECT
OPTION "at 2026"
EXPLANATION "Правильно: in 2026, on Monday."
END
QUESTION "Перекладіть англійською"
TYPE translation
TEXT "Я живу у Львові."
ANSWER "I live in Lviv."
EXPLANATION "Місто: in."
END
QUESTION "Виправіть помилку та запишіть усе речення"
TYPE error
TEXT "We have English on 5 o'clock."
ANSWER "We have English at 5 o'clock."
EXPLANATION "Точний час: at."
END
QUESTION "Встановіть відповідності"
TYPE matching
PAIR "in the box" "у коробці"
PAIR "on the box" "на коробці"
PAIR "at the door" "біля дверей"
END
QUESTION "Запам’ятайте вираз"
TYPE flashcard
FRONT "at the weekend"
BACK "на вихідних (британський варіант; в американському: on the weekend)"
END
QUESTION "Чи правильно вжито прийменник?"
TYPE truefalse
TEXT "The picture is on the wall."
ANSWER "true"
EXPLANATION "Поверхня: on."
END
QUESTION "Складіть речення"
TYPE ordering
ITEM "The"
ITEM "shop"
ITEM "opens"
ITEM "at"
ITEM "nine."
END
QUESTION "Прочитайте та дайте відповідь: When is Tom’s lesson?"
TYPE reading
TEXT "Tom lives in Kyiv. He has an art lesson on Friday at four o'clock."
OPTION "On Friday" CORRECT
OPTION "On Sunday"
END
QUESTION "Послухайте та напишіть речення"
TYPE listening
SPEAK "The keys are on the chair."
ANSWER "The keys are on the chair."
END
