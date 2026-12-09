---
source: blearning/openu-cs/linear-1/09-chapter-09/_index.md
---
הרחבת שדות

תת שדה, שדה הרחבה, תנאים לתת שדה

צמוד:

הגדרה $6.4.1$- $\overline{z}=a-bi$

משפט $6.4.2$ - תכונות הצמוד

- ‏$z=|z$ אם ורק אם $z$ ממשי.

שאלה $6.4.6$- $\overline{z^{n}}=\overline{z}^{n}$

הגדרה $6.4.3$- $|z|=\sqrt{a^{2}+b^{2}}$

משפט $6.4.4$- תכונות צמוד וערך מוחלט

- $|z|=|\overline{z}|$
- $z\overline{z}=|z|^{2}$

משפט $6.4.5$- תכונות של ערך מוחלט

- $|z_{1}+z_{2}|\leq|z_{1}|+|z_{2}|$

טענה $6.4.6$- הופכי של מספר מרוכב - $z^{-1}=\frac{\overline{z}}{|z|^{2}}$

שאלה $6.4.7$- אם מספר מרוכב הוא שורש של משוואה עם מקדמים ממשיים, אז גם הצמוד הוא שורש של המשוואה

שאלה $6.4.16$- $\overline{z^{-1}}=\left(\overline{z}\right)^{-1}$, $\overline{\left(\frac{w}{z}\right)}=\frac{\overline{w}}{\overline{z}}$

שאלה $6.4.17$ - $|z^{-1}|=|z|^{-1}$, $|\frac{w}{z}|=\frac{|w|}{|z|}$

הצגה טריגונומטרית

עמוד 77-

- $z=r\left(\cos\theta+i\sin\theta\right)$
- $r=\sqrt{x^{2}+y^{2}}$
- ‏$\tan\theta=\frac{y}{x}$ (הערה - צריך לראות באיזה רביע הזווית כי יש שתי תשובות).

עמוד 80 - כלל המכפלה $z_{1}z_{2}=r_{1}r_{2}\left(\cos\left(\theta_{1}+\theta_{2}\right)+i\sin\left(\theta_{1}+\theta_{2}\right)\right)$

שאלה $6.5.5$-

- $\overline{z}=r\left(\cos\theta-i\sin\theta\right)=r\left(\cos\left(-\theta\right)+i\sin\left(-\theta\right)\right)$
- $z^{-1}=\frac{1}{r}\left(\cos\left(-\theta\right)+i\sin\left(-\theta\right)\right)$
- $\frac{z_{1}}{z_{2}}=\frac{r_{1}}{r_{2}}\left(\cos\left(\theta_{1}-\theta_{2}\right)+i\sin\left(\theta_{1}-\theta_{2}\right)\right)$

עמוד 85 - חזקה של מספר מרוכב - $\left(r\left(\cos\theta+i\sin\theta\right)\right)^{n}=r^{n}\left(\cos n\theta\right)$

עמוד 85 - פתרון של $z^{n}=w=r\left(\cos\theta+i\sin\theta\right)$

- $z_{k}=\sqrt[n]{r}\left(\cos\left(\frac{\theta+2\pi k}{n}\right)+i\sin\left(\frac{\theta+2\pi k}{n}\right)\right)$

טענת עזר - עבור $n$ אי זוגי, הפתרונות של המשוואה $z^{n}=1$ מקיימים $z_{1}z_{2}...z_{n}=1$. (הוכחה - שימוש בדה-מואבר).

## פולינומים

הגדרה 6.7.1 - $P\left(x\right)=a_{0}+a_{1}x+...+a_{n}x^{n}$

הגדרה 6.7.2 - שיוויון פולינומים - $b_{i}=0$ (לכל $n<i\leq m$) $a_{i}=b_{i}$

הגדרה $6.7.10$- הגדרה של פולינום מתוקן

טענה $6.7.11$ - מקדם עליון שווה למכפלת המקדמים העליונים, $deg\left(PQ\right)=degP+degQ$

שאלה $6.7.5$ - אם מכפלה היא 0 אז אחד הפולינומים הוא 0, אפשר "לצמצם" בפולינום אם הוא שונה מ-0.

משפט $6.7.14$ - שורש של פולינום

שאלה 6.7.8 - $c$ הוא שורש של המכפלה $PQ$ אם ורק אם הוא שורש של $P$ או של $Q$.

משפט $6.8.1$ - חילוק פולינומים עם שארית

למה $6.8.2$ - c הוא שורש אם ורק אם $x-c$ מחלק את $P$

מסקנה $6.8.3$- לפולינום יהיה לכל היותר $n$ שורשים שונים.

משפט $6.9.1$ - לכל פולינום בעל מעלה גדולה מאפס יש שורש מעל שדה המרוכבים.

למה 6.9.2 - $deg\left(P^{k}\left(x\right)\right)=kdeg\left(P\left(x\right)\right)$.

למה 6.9.6 - הריבוי של $c$ ב-$P$ הוא $k$ אם ורק אם קיים $Q$ כך ש $P\left(x\right)=\left(x-c\right)^{k}Q\left(x\right)$ ו-$c$ אינו שורש של $Q$.

טענה 6.9.8 - כל פולינום מעל שדה המרוכבים ניתן להצגה כ- $P\left(x\right)=d\left(x-c_{1}\right)^{k_{1}}...\left(x-c_{m}\right)^{k_{m}}$. חיבור הריבויים של פולינום שווה למעלה של הפולינום.

פרק $6.10$ - מציאת שורשים רציונליים (מעבר על מחלקים של מקדם עליון ומקדם חופשי)

פרק $6.11$ - נגזרת - הגדרה, סכום, מכפלה בסקלאר, נגזרת מכפלה, שורש הוא פשוט אם ורק אם הוא לא שורש של הנגזרת
