---
source: blearning/openu-cs/infi-2/04-chapter-04/_index.md
---
- שיטה יעילה - לנחש מה הנגזרת וללכת לפיה
- סוגים של אינטגרלים: $\int_{a}^{b}f\left(x\right)dx$ - מספר ממשי. $\int_{a}^{x}f\left(x\right)dx$ - פונקציה. $\int f\left(x\right)dx$ - משפחה של פונקציות.
- שיטה בפונקציית מנה - להשלים לשלם. דוגמה: $\frac{x^{2}}{1+x^{2}}=1-\frac{1}{1+x^{2}}$. (הערה: אפשר תמיד לעשות חילוק פולינומים).
- $\frac{5x^{4}+7}{x^{2}+1}=\frac{5\left(x^{2}+1\right)\left(x^{2}-1\right)}{x^{2}+1}+\frac{7}{x^{2}+1}$
- $\int\frac{1}{\sin^{2}x\cos^{2}x}dx=\int\frac{\sin^{2}x+\cos^{2}x}{\sin^{2}x\cos^{2}x}dx=\int\frac{1}{\cos^{2}x}dx+\int\frac{1}{\sin^{2}x}dx=\tan x+\cot x+C$
- שאלה 8.יב: $\int\frac{1}{1+\sin 2x}dx=\int\frac{1}{1+\cos{\left(\frac{\pi}{2}-2x\right)}}dx=\int\frac{1}{\cos^{2}\left(\frac{\pi}{4}-x\right)}dx\Rightarrow\tan x$
- אינטגרציה בחלקים (לקרוא כתוצאה של מכפלה)
  - אפשר גם לקרוא פונקציה בודדת כאינטגרציה בחלקים כאשר הפונקציה השנייה היא $x$
  - אם יש $e^{x}$ - לקרוא אותו כנגזרת (דוגמה: $x^{2}e^{x}$).
  - אם יש סינוס/קוסינוס - לקרוא אותו כנגזרת (דוגמה: $x\cos x$).
  - אם אין את מה שצוין למעלה אבל יש פולינום - לקרוא אותו כנגזרת (דוגמה: $x\ln x$ - לבחור ב-$x$).
- אם בחישוב אינטגרל מגיעים שוב לאינטגרל המקורי - אפשר לבודד ולהעביר אגף (דוגמה: $\cos^{3}x$)
- דוגמה 2.12 - $\int\frac{1}{\left(x^{2}+a^{2}\right)^{m}}dx$ $\Leftarrow$ $I_{1}=\frac{1}{a}\arctan\frac{x}{a}+C,\ I_{m}=\frac{1}{2ma^{2}}\cdot\left(\frac{x}{\left(x^{2}+a^{2}\right)^{m}}+\left(2m-1\right)I_{m}\right)$
- שיטת ההצבה
  - $t=g\left(x\right)$
    - ‏$\int x^{3}\left(3x^{2}+1\right)^{17}dx$ - יותר פשוט לסמן $t=3x^{2}+1$
  - ‏$x=g\left(t\right)$ ("לסבך" את הפונקציה)
    - דוגמאות: $\left(\frac{1}{\sqrt{x}\left(1+\sqrt[3]{x}\right)},t^{6}\right),\left(\frac{1}{x^{2}\sqrt{x^{2}-1}},\frac{1}{\cos t}\right)$, $\left(\sqrt{1-x^{2}},\sin^{2}t\right)$
  - חייבים להיות מודעים אם תחום ההגדרה משתנה! - לבדוק ואם השתנה אז לרשום.
  - אם רואים $\sqrt{a^{2}-x^{2}}$- לנסות להציב $x=a\sin t$
  - אם רואים $\sqrt{a^{2}+x^{2}}$- לנסות להציב $x=a\tan t$
  - אם רואים $\sqrt{x^{2}-a^{2}}$- לנסות להציב $x=a\frac{1}{\cos t}$
  - אם רואים $\sin x,\cos x$ - לנסות להציב $t=\tan\frac{x}{2}$
    - $dx=\frac{2}{1+t^{2}}dt,\cos x=\frac{1-t^{2}}{1+t^{2}},\sin x=\frac{2t}{1+t^{2}}$
    - לדוגמה: $\frac{1}{\sin x}$
  - אם האינטגרל הוא מהצורה $f\left(\cos x\right)\sin x$ לנסות להציב $t=\cos x$.
    - $\cos^{3}x=\left(1-\sin^{2}x\right)\cos x$, $t=\sin x$
  - אם יש חזקות זוגיות של $\sin x,\cos x$ - לנסות להציב $t=\tan x$
- נגזרת לוגריתמית: $\left(\ln\left(f\left(x\right)\right)\right)'=\frac{f'\left(x\right)}{f\left(x\right)}$ (מקרה פרטי של נגזרת מורכבת)
- פונקציות רציונליות פשוטות
  - אם מעלת המונה גדולה או שווה למעלת המכנה - חילוק פולינומים
  - $\int\frac{a}{\left(x-p\right)^{k}}dx$
    - אם $k=1$: $a\ln|x-p|+C$
    - אם $2\leq k$: $\frac{a}{1-k}\left(x-p\right)^{1-k}+C$
  - $\frac{ax+b}{\left(x^{2}+px+q\right)^{k}}$
  - $\frac{ax+b}{\left(x^{2}+px+q\right)^{k}}=\frac{\frac{a}{2}\left(2x+p\right)+b-\frac{ap}{2}}{\left(x^{2}+px+q\right)^{k}}=\frac{a}{2}\frac{2x+p}{\left(x^{2}+px+q\right)^{k}}+\left(b-\frac{ap}{2}\right)\frac{1}{x^{2}+px+q}$
  - שבר ראשון - באמצעות $\ln t$ או $t^{n}$
  - שבר שני - $\frac{1}{x^{2}+px+q}=\frac{1}{\left(\left(x+\frac{p}{2}\right)^{2}+d^{2}\right)^{k}}=\frac{1}{\left(t^{2}+d^{2}\right)^{k}}$
  - $\frac{1}{\left(x-2\right)\left(x-3\right)^{2}}=\frac{a}{x-2}+\frac{b}{x-3}+\frac{c}{\left(x-3\right)^{2}}=\frac{...}{\left(x-2\right)\left(x-3\right)^{2}}$
- בחישוב אינטגרל מסוים - אפשר לבצע הנחות מסוימות כמו שהפונקציה אי שלילית בתחום, או בתחום $\left[-1,1\right]$ ולכן אפשר לכתוב $x=\sin t$, וכו'.
- דוגמה 2.35 - הכפילו את האינטגרל ב-2, מחובר אחד המירו בצורה אחרת, והסכום ביחד יצא אינטגרל פתיר
- שאלה 43 - אם $f$ רציפה ואי זוגית אז $\int_{-a}^{a}f\left(x\right)dx=0$
- שאלות להערכה עצמית
  - 4ו - $\int_{0}^{1}\ln xdx=-1$ (וכמובן מתכנס)

## טענות עזר

($\ast$)

$$
\int\ln\left(x+1\right)dx=\left(x+1\right)\ln\left(x+1\right)-x
$$

($\ast$)

אם יש $\left\lfloor x\right\rfloor$ - לפצל לתחומים
