---
source: blearning/openu-cs/databases/12-chapter-12/_index.md
---
- מבחן 1 דוגמה
  - 4 - אם רוצים למצוא מקסימום (או מינימום) אז אי אפשר לשאול ישירות, עדיף למצוא את כל מי שקטן (או גדול) מאיבר אחר כלשהו ולחסר מהקבוצה הכללית
- מבחן 4 דוגמה
  - 1 - אסור להעביר פריט ממדף למדף כי התאריך אינו חלק מהמפתח
- מבחן 5 דוגמה
  - 2 - אם מבקשים "לפחות 2 פריטים שונים מאותה קטגוריה" צריך לבצע עוד join עם תנאי מתאים
  - 5 - "ציינו מהו הפירוק הזה" - האם 3NF או BCNF
- מבחן 6 דוגמה
  - 2א - המוצר השני הכי יקר

SELECT B.cid FROM Buys B, Product P WHERE B.pid = P.Pid AND P.Price =\
ALL (SELECT MAX(P2.Price) FROM Product P2 WHERE P2.Price \<\
ALL (SELECT MAX(P3.Price) FROM Product P3))

- 2ב - לשים לב לאגריגציה, אני חשבתי שזה מוצר שקנו אותו מעל 100 לקוחות אבל זה מוצר שיצרו אותו מעל 100 יצרנים

SELECT C.cid FROM Customer C, Buys B, Product P WHERE C.cid = B.cid and B.pid = P.pid GROUP BY C.cid HAVING count(\*) \> 100

- מבחן 2022a 88
  - 4 - כשרוצים להעריך גודל ועושים צירוף ביחד עם בחירה, אפשר לעשות קודם את הצירוף ואז לחלק את מספר הרשומות לפי התדירות שלהם בכל יחס בנפרד $500000*\frac{1}{40}*\frac{1}{500}$
- הכנות למבחן
  - נכסים ומתווכים
    - דוגמה לפונקציה $f(x\ varchar(9),\ y\ integer)\ returns\ void$
    - קריאה $select\ func('abc',10);$
    - השוואה $where\ A.x\  < \ (select\ sum(y)\ from\ R);\$
  - כנסים ומרצים
    - כשעושים אגריגציה לא חייבים לבצע אותה בשאילתה המרכזית, אפשר לעשות משהו בסגנון: $select\ *\ from\ R\ where\ 3\  < (select\ count(a)\ from\ T)$
    - השוואת שנה - $where\ date\_ part('year',current\_ date)\  = \ 2024$
    - ב-if אין סוגריים סביב התנאי
