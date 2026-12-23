DSL 1
TEST "IN, ON, AT"
THEORY
    TITLE "Теорія"
    SECTION "1. IN"
        HEADING "IN для місця"
        EXAMPLE "in the room" "у кімнаті"
        RULE "IN = всередині."
    SECTION "6. Шпаргалка"
        ROW "IN" "ON" "AT"
        WARNING "Увага"
        NOTE "Примітка"
    END
END

QUESTION "Прочитай текст і дай відповідь"
TYPE reading
TEXT "Hello! I live in London."
QUESTION "Where does Tom live?"
OPTION "In London" CORRECT
OPTION "At London"
POINTS 2
END

QUESTION "З'єднай"
TYPE matching
PAIR "IN" "Місяці та роки"
PAIR "IN" "Перебування всередині"
PAIR "ON" "Поверхня"
SHUFFLE
END
