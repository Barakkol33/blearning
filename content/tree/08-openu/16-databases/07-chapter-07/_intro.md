---
source: blearning/openu-cs/databases/07-chapter-07/_index.md
---
- מידע מובנה למחצה - אינו בעל תבניות מוגדרות במו ב-SQL
- מידע מילולי
  - חיפוש לפי מילות מפתח - TF-IDF
  - דירוג דפים לפי חשיבות - PageRank
    - ממלאים טבלה מתוך הגרף, אם A מצביע ל-k קודקודים אז בשורה של A ממלאים $\frac{1}{k}$ עבור כל קודקוד יעד.
    - מתחילים עם $P\lbrack V_{i}\rbrack = \frac{1}{n}$, יוצרים מערכת משוואות של משוואות PageRank מבצעים איטרציות עד שאין עוד שינוי עד כדי דלתא (לדוגמה 0.02)

דוגמה:\
![image1](content/tree/08-openu/16-databases/07-chapter-07/_files/image1.png)

- מידע מרחבי
  - ייצוג באמצעות פרמטרים גיאומטריים - כמו מעגל באמצעות מרכז רדיוס
  - ייצוג באמצעות קודקודים - שימושי לייצוג פוליגון
  - ייצוג באמצעות משולשים - אפשר לחלק את הפוליגון למשולשים
  - גם צורות שאינן פוליגונים אפשר לייצג בקירוב עם פוליגונים
  - ייצוג באמצעות מפות סיביות / מפות פיקסלים - לפעמים יותר נוח ויזואלית
  - אפשר לייצג סוגים שונים של מידע באמצעות שכבות מידע, כל אחת תכיל מידע שונה
- JSON
- XML\
- RDF
  - כל שורה היא שלשה - נושא, יחס, מושא
  - ניתן לייצוג באמצעות גרף
  - ‏SPARQL - כתיבת שאילתות, ב-WHERE כותבים תנאי שהוא רשימה של שלשות כמו ב-RDF, ניתן להשתמש בו בשמות של משתנים ואז לבחור אותם ב-SELECT.
  - בסוף כל שורה יש נקודה

volunteer1 instanceof volunteer .

volunteer1 vid "1" .

volunteer1 vname "ruth cohen" .

select ?shelter-name, ?supply-name

where {

?shelter instance-of shelter .

?supply instance-of supplies .

?request instance-of request .

?request hasShelter ?shelter .

?request requestedSupply ?supply .

?shelter name ?shelter-name .

?supply name ?supply-name .

}
