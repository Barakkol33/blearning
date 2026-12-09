---
source: blearning/openu-cs/infi-2/06-chapter-06/_index.md
---
## 4.1  פיתוח טיילור

- שאלה 1 - אם $f^{\left(n\right)}$ מוגדרת בקטע $I$ אז כל הנגזרות עד ל-$n$ מוגדרות ורציפות בו.
- שאלה 3 - מכפלה קבוע, חיבור וחיסור של נגזרות-$n$.
- שאלה 4/5 - $\sin^{\left(n\right)}\left(x\right)=\sin\left(x+\frac{\pi n}{2}\right)$ (כנל עם $\cos$)
- שאלה 11 - אם $f\left(x\right)=x^{k}$ אז $f\left(x\right)=R_{n}\left(x\right)$ ($n<k$) $f\left(x\right)=P_{n}\left(x\right)$ ($k\leq n$).
- שאלה 12 - פיתוח מקלורן של פולינום הוא הפולינום עצמו.
- שאלה 13 - פיתוח מקלורן של $\frac{1}{1-x}$ הוא $\sum x^{k}+R_{n}\left(x\right)$
- שאלה 14 - פולינום טיילור של נגזרת הוא הנגזרת של פולינום טיילור של פונקציה
- שאלה 15 - חיבור פולינומי טיילור, מכפלה בקבוע (לפי עמוד 78, גם שארית הסכום היא סכומי השאריות)
- שאלה 16 - עבור $f\left(-x\right)$ מתקבל פולינום מקלורן $P_{n}\left(-x\right)$ עם שארית $R_{n}\left(-x\right)$
- שאלה 17 - אם $f$ גזירה $m$ פעמים אז $R_{n}\left(x\right)$ גזירה $m$ פעמים ומקיימת $R_{n}^{\left(k\right)}\left(a\right)=0$ ($0\leq k\leq n$), $R_{n}^{\left(k\right)}\left(x\right)=f^{\left(k\right)}\left(x\right)$ ($n\leq k\leq m$) (כי הפולינום מתאפס).
- פולינומי מקלורן של פונקציות אלמנטריות

$$
e^{x}\Rightarrow\sum_{0}^{n}\frac{x^{k}}{k!}=1+\frac{x}{1!}+\frac{x^{2}}{2!}...
$$

$$
\sin x\Rightarrow\sum_{0}^{n}\frac{\left(-1\right)^{k}}{\left(2k+1\right)!}x^{2k+1}=x-\frac{x^{3}}{3!}+\frac{x^{5}}{5!}...
$$

$$
\cos x\Rightarrow\sum_{0}^{n}\frac{\left(-1\right)^{k}}{\left(2k\right)!}x^{2k+1}=1-\frac{x^{2}}{2!}+\frac{x^{4}}{4!}...
$$

$$
\ln\left(1+x\right)\Rightarrow\sum_{0}^{n}\frac{\left(-1\right)^{k-1}}{k}x^{k}=x-\frac{x^{2}}{2}+\frac{x^{3}}{3}...
$$

$$
\left(1+x\right)^{\alpha}\Rightarrow\sum_{0}^{n}{\alpha \choose k}x^{k}=1+\alpha x+\frac{\alpha\left(\alpha-1\right)}{2!}...\frac{\alpha...\left(\alpha-n+1\right)}{n!}
$$

- הערה - בסינוס וקוסינוס הם גם הפולינומים של $2n/2n+1$ כי השאר הם 0.
- נגזרתה ה-$n+1$ של $\ln\left(1+x\right)$: $\left(-1\right)^{n}\frac{n!}{\left(1+x\right)^{n+1}}$
- שאלה 18 - $P_{e^{x+1}}\left(x\right)=e\cdot P_{e^{x}}\left(x\right)=e\sum_{0}^{n}\frac{x^{k}}{k!}$ (אפשר גם דרך הנגזרת), $P_{e^{2x}}=2^{k}P_{e^{x}}$.
- שאלה 19 - חישוב פולינום מקלורן של $\tan$ - אפשר לפי הנגזרות והצבת $a$. (הערה: כנראה כל חזקה זוגית היא 0 ואי זוגית היא $2n+1\rightarrow n$) ${\tan x=x+\frac{x^{3}}{3}}$
- שאלה 20 - $\ln\left(\frac{1+x}{1-x}\right)=2\sum_{0}^{n}\frac{x^{2k+1}}{2k+1}+R_{2n+1}\left(=R_{2n+2}\right)$

## 4.2  תכונותיה של סדרת פולינומי טיילור

- הצגת השארית בצורת לגראנז'
  - הנקודה נמצאת בקטע הפתוח $\left(a,x\right)$
  - לשים לב שהביטוי בהצגת השארית תלוי ב-$x$
  - הפונקציה לא חייבת להיות גזירה בסוף הקטע
  - הפונקציה לא חייבת להיות גזירה $n+1$ פעמים בנקודה $a$ אלא בכל הקטע $\left(a,x\right)$
- תשובה 23 - מציאת $c$ כדי להציג את פונקציית השארית של הפונקציה $\frac{1}{1-x}$ מסדר $1$.
- שאריות של פונקציות אלמנטריות (חשוב)

$$
e^{x}\Rightarrow e^{c}\frac{x^{n+1}}{\left(n+1\right)!}
$$

$$
\sin x\Rightarrow\frac{\sin^{\left(2n+3\right)}\left(c\right)}{\left(2n+3\right)!}x^{2n+3}\Rightarrow|R_{2n+2}\left(x\right)|\leq\frac{|x|^{2n+3}}{\left(2n+3\right)!}
$$

לשים לב ש-$e^{c}$ תלוי גם ב-$n$.

- דוגמה 4.2 - הוכחה ש$\lim_{n\rightarrow\infty}R_{n_{e^{x}}}\left(x\right)=0$
- עמוד 72 - חישוב $e$: $0<\frac{e^{c}}{\left(n+1\right)!}{\color{gray}\overset{0<c<1}{\overbrace{{<}}}}\frac{e}{\left(n+1\right)!}<\frac{3}{\left(n+1\right)!}$
- שאלה 29 - חישוב פולינום טיילור של $\sin x$ סביב $a$ - כדי לחשב נגזרת $k$ - $\sin^{\left(k\right)}\left(x\right)=\sin\left(x+\frac{k\pi}{2}\right)=\sin\left(\alpha+\beta\right)...$
- סכום טלסקופי - סכומים שבהם כל איבר מופיע פעם בסימן חיובי ופעם בשלילי, ובסוף כמעט הכל מצטמצם.
- שארית של $\ln\left(1+x\right)$ בצורת קושי
  - ביטוי: $|R_{n}\left(x\right)|=|\frac{x}{1+c}||\frac{x-c}{1+c}|^{n}$
  - השארית אפסה ב-$\left(-1,0\right)$, $\left(1,0\right)$
  - הערכה: $|S_{n}\left(x\right)|<\frac{|x|^{n+1}}{1+x}<\Leftarrow\left(-1,0\right)$, $|S_{n}\left(x\right)|<x^{n+1}\Leftarrow\left(0,1\right)$
  - שאלה 33 - את השארית של $\ln\left(1-x\right)$ אפשר להעריך על ידי הצבת $-x$ ב-$\ln\left(1+x\right)$, והיא גם אפסה וניתנת להערכה.
  - עמוד 78 - איך למצוא קירוב של $\ln r$ כלשהו?

    ‏$\ln\left(r\right)=\ln\frac{1+x}{1-x}{\color{gray}\overset{\text{שאלה 20}}{\overbrace{{=}}}}\sum_{0}^{n}\frac{2\left(x\right)^{2k+1}}{2k+1}+R_{2n+2}=\sum_{0}^{n}\frac{2\left(x\right)^{2k+1}}{2k+1}+S_{2n+2}\left(x\right)-S_{2n+2}\left(x\right)$
  - והשארית הכוללת חסומה ב-$|S_{2n+2}\left(x\right)|+|S_{2n+2}\left(x\right)|$ (אי שיוויון המשולש)

## 4.3 פולינום טיילור $P_{n}\left(x;a\right)$ בסביבת  $a$

- משמעות משפט 4.7 - בסביבה קטנה של $a$ הפונקציה $f$ היא "כמעט" הפונקציה $P_{n}$
- משפט 4.8
  - משמעות - פולינום טיילור $P_{n}\left(x\right)$ הוא הפולינום ממעלה לא גדולה מ-$n$ המקרב את $f$ באופן הטוב ביותר בסביבת הנקודה.
  - דוגמה 4.5 - שימוש במשפט - נניח רוצים להוכיח שפולינום $P_{n}$ הוא פולינום טיילור של הפונקציה. נסמן $R_{n}\left(x\right)=f\left(x\right)-P_{n}\left(x\right)$ ונוכיח ש- $\lim_{x\rightarrow a}\frac{R_{n}\left(x\right)}{\left(x-a\right)^{n}}=0$
  - שאלה 39 - אם $f$ גזירה אינסוף פעמים בקטע המכיל את 0 אז $P_{n_{f\left(x^{m}\right)}}\left(x\right)=P_{n}\left(x^{m}\right)$ פולינום מקלורן ממעלה $nm$.
  - שאלה 40 - "כיוון ש-$Q_{15}\left(x\right)$ לא מכיל את המחובר עם חזקה $x^{13}$, אז גם $Q_{13}\left(x\right)$ לא מכיל איבר כזה), לכן $Q_{12}\left(x\right)=Q_{13}\left(x\right)$. (#לזכור)
- משפט 4.9
  - אפשר להשתמש בפיתוח טיילור כדי להכריע האם נקודות הן נקודות קיצון ומאיזה סוג.

## טענות עזר

### ($\ast$)

איך לחשב פולינום טיילור / מקלורן?

- לפי הגדרה - לגזור ולחשב מקדמים
- אם אפשר לסמן $g\left(x\right)=f'\left(x\right)$ ו-$f$ מוכרת - שאלה 14
- אם אפשר לסמן $R=f-P_{n}$ ומוכיחים לפי משפט 4.7
- אם אפשר לסמן $g\left(x\right)=f\left(x^{m}\right)$ ו-$f$ מוכרת - שאלה 39
- אפשר לפי טורי חזקות (טורי טיילור)

($\ast$)

2022ב1 שאלה 4ב – להוכיח ש-$supf''\left(x\right)\geq 8$ - עושים מקלורן עם שארית לגראנז' פעמיים בקטע $\left[0,1\right]$ וכיוון שבהכרח $\frac{1}{2}\leq a$ או $a\leq\frac{1}{2}$ אז $8\leq f''\left(c_{1}\right)$ או $8\leq f''\left(c_{2}\right)$

($\ast$)

כאשר מחשבים גבולות עם טיילור לא חובה לפשט את הביטוי עד הסוף לפני שמציבים את הגבול. לדוגמה אם זה שבר אפשר לחלק את המונה והמכנה ב-$\frac{1}{x^{n}}$, ולהציב $x\rightarrow a$. השאריות יתאפסו ואיפה שאפשר יוצב $x=a$, וזה יכול להגיע לגבול סופי.
