---
source: blearning/openu-cs/data-structures-algorithms/03-chapter-03/_index.md
---
- פרטים טכניים
  - מוגדר רק עבור מספרים שלמים אז צריך לציין גם ערכי רצפה/תקרה. לפעמים הם כן מהותיים ויש להתייחס אליהם.
  - שינוי $T\left(1\right)$ יגרום לשינוי בקבוע בסה"כ, לכן לא מהותי להתייחס אליו. בכללי עבור ערכי $n$ קטנים זמן הריצה הוא $\Theta\left(1\right)$.
- שיטת ההצבה
  - שלבים: ניחוש הפתרון הכללי, הוכחה באמצעות אינדוקציה (מוכיחים ל-1, מניחים ל-$n-1$ ומוכיחים ל-$n$).
  - אפשר להתחיל עם חסם עליון ותחתון חלשים ולהתקדם.
  - אי דיוקים - לפעמים מקבלים תוצאה קטנה/גדולה במספר מסוים, אם כך אפשר להוסיף/לחסר מהניחוש המקורי.
    - לדוגמה עבור $T\left(n\right)=T\left(\left\lfloor \frac{n}{2}\right\rfloor \right)+T\left(\lceil\frac{n}{2}\rceil\right)+1$ (עמוד 56) והניחוש $cn$ מקבלים $T\left(n\right)\leq cn+1$. הניחוש $cn-b$ עובד, כאשר $b$ נקבע כרצוננו.
  - לשים לב להוכיח בדיוק את האינדוקציה.
    - לדוגמה אם $T\left(n\right)=T\left(\left\lfloor \frac{n}{2}\right\rfloor \right)+n$ אז צריך להוכיח $T\left(\left\lfloor \frac{n}{2}\right\rfloor \right)+n\leq cn$ ולא $T\left(\left\lfloor \frac{n}{2}\right\rfloor \right)+n\leq cn+n$.
  - החלפת משתנים - ניתן להחליף משתנים וגם את נוסחת הנסיגה בביטוי שקול.
    - לדוגמה $T\left(n\right)=2T\left(\left\lfloor \sqrt{n}\right\rfloor \right)+\lg n$ אפשר לסמן $n=2^{m},S\left(m\right)=T\left(2^{m}\right)$. נקבל:\
      $T\left(n\right)=T\left(2^{m}\right)=S\left(m\right)=2S\left(\left\lfloor \frac{n}{2}\right\rfloor \right)+m=O\left(m\lg m\right)=O\left(\lg n\lg\lg n\right)$.
- שיטת עץ הרקורסיה
  - כל קריאה היא ענף, כל צומת היא עלות חישוב, הגובה של העץ הוא מספר הקריאות, לא תמיד העץ מאוזן, הסכום הכולל הוא היעילות, לרוב הוא סכום של רמה כפול סכום באותה הרמה.
  - לדוגמה: $T\left(n\right)=3T\left(\frac{n}{4}\right)+cn^{2}$, אז

$$
T\left(n\right)=\sum^{\log_{4}n-1}\left(\frac{3}{16}\right)^{i}cn^{2}+\Theta\left(n^{\log_{4}3}\right)=\frac{\left(\frac{3}{16}\right)^{\log_{4}n}-1}{\frac{3}{16}-1}+\Theta\left(n^{\log_{4}3}\right){\color{gray}\overset{\text{חסם עליון}}{\overbrace{{<}}}}\sum^{\infty}\left(\frac{3}{16}\right)^{i}+\Theta\left(n^{\log_{4}3}\right)=\frac{13}{16}cn^{2}+\Theta\left(n^{\log_{4}3}\right)=O\left(n^{2}\right)
$$

- לא תמיד העץ הוא עץ מלא, אבל עדיין אפשר להשתמש בשיטת ההצבה כדי לחשב חסם.
