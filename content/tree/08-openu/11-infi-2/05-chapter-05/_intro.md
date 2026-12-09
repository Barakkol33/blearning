---
source: blearning/openu-cs/infi-2/05-chapter-05/_index.md
---
## 3.1 האינטגרל המוכלל בקטעים סופיים

- אם פונקציה מוגדרת רק בקטע $(a,b]$ וחסומה בו אפשר להרחיב אותה לפונקציה אחרת שמוגדרת ב-$\left[a,b\right]$. אם השניה אינטגרבילית אז גם הראשונה (למה 1.25). לדוגמה - $`g\left(x\right)=\begin{cases}
  \frac{\sin x}{x} & x\neq 0\\
  1 & x=0
  \end{cases}`$.
- שאלה 1 - $\sin\frac{1}{x}$ רציפה וחסומה ב-$(0,1]$
- שאלה 2 - אם פונקציה חסומה בקטע חצי פתוח ופונקציית ההרחבה לקטע סגור לא אינטגרבילית אז גם המקורית לא.
- ‏$\int_{t}^{\frac{\pi}{2}}\frac{1}{\sin x}dx=\int\frac{\sin x}{\sin^{2}x}dx=\int\frac{-\left(\cos x\right)'}{1-\cos^{2}x}dx=...\int_{\cos t}^{0}\frac{1}{2}\ln\left(\frac{1+\cos t}{1-\cos t}\right)$ (הערה: קיים גם בדף נוסחאות אינטגרציה השני, מוכיח ש-$\frac{1+\cos x}{1-\cos x}=\tan^{2}\frac{x}{2}$).
- שאלה 5 - גם $\int_{a}^{b}\frac{1}{\left(b-x\right)^{\alpha}}dx,\int_{a}^{b}\frac{1}{\left(x-a\right)^{\alpha}}dx$ מתכנסים כאשר $\alpha<1$.
- שאלה 6 - $\int\frac{1}{x|\ln x|^{\alpha}}$ - בקטע $(0,\frac{1}{2}]$ מתכנס אם רק אם $1<\alpha$, בקטע $[\frac{1}{2},1)$ מתכנס אם ורק אם $\alpha<1$.
- פונקציה שמתכנסת ולא בהחלט - $\int_{0}^{1}\frac{\cos\frac{1}{x}}{x}dx$. מתכנס - אינטגרציה בחלקים וקיים גבול. לא בהחלט - ערך מוחלט חוסם את $\left(\cos\frac{1}{x}\right)^{2}$, ויש בו גם את $\frac{1}{x}$ שמתבדר.
- שאלה 9 - $\int_{0}^{1}\frac{1}{1-\cos x}$ מתבדר, אפשר להראות על ידי מבחן הגבול עם $\frac{1}{x^{2}}$ ולופיטל.
  - הערה: $\left(-\frac{\cos\frac{x}{2}}{\sin\frac{x}{2}}\right)'=\frac{1}{2\sin^{2}\frac{x}{2}}=\frac{1}{1-\cos x}$
  - הערה (לא בספר): $\int\frac{1}{1-\sin x}dx=\frac{2\sin\frac{x}{2}}{\cos\frac{x}{2}-\sin\frac{x}{2}}$
- שאלה 10 - $\int_{a}^{b}f\left(x\right)dx=B-A$ (חיסור של גבולות חד צדדיים)
- שאלה 15 - בקטע סגור ניתן לחבר אינטגרלים מוכללים
- שאלה 16 - לינאריות של אינטגרלים מוכללים - $\int_{a}^{b}h\left(x\right)dx=\alpha\int_{a}^{b}f\left(x\right)dx+\beta\int_{a}^{b}g\left(x\right)dx$

## 3.2 אינטגרלים מוכללים בקטעים לא סופיים

- ‏$\int_{2}^{\infty}\frac{1}{x\left(\ln x\right)^{\alpha}}dx$ מתכנס אם ורק אם $1<\alpha$
- שאלה 22 - $\int_{a}^{\infty}f\left(x\right)dx=F\left(\infty\right)-F\left(a\right)$, $\int_{-\infty}^{\infty}f\left(x\right)dx=F\left(\infty\right)-F\left(-\infty\right)$
- שאלה 24 - $\int_{0}^{\infty}\frac{x^{n}}{e^{x}}dx=n!$ (הוכחה באינדוקציה)
- דוגמאות 3.11 - $\int_{1}^{\infty}\frac{\sin x}{x^{2}}dx$ מתכנס (חסום על ידי $\frac{1}{x^{2}}$), $\int_{1}^{\infty}\frac{p\left(x\right)}{e^{x}}$ מתכנס (מבחן השוואה עם $\frac{1}{x^{2}}$, $\lim_{x\rightarrow\infty}\frac{P\left(x\right)}{e^{x}}=0$ בגלל לופיטל)
- מבחן דיריכלה
  - שאלה 32 - $\int_{1}^{\infty}\frac{\sin x}{x^{\alpha}}dx,\int_{1}^{\infty}\frac{\cos x}{x^{\alpha}}dx$ ($0<\alpha$) מתכנסים, $\int_{2}^{\infty}\frac{\cos x}{\ln x}dx$
  - ‏$\int\frac{\sin x}{x\ln x}dx$ מתכנס בתנאי
  - ‏$\int_{0}^{1}\frac{\sin\frac{1}{x}}{x^{\alpha}}dx$ - $\alpha<2$ מתכנס, $2\leq\alpha$ מתבדר
- פונקציות בלתי חסומות
  - ייתכן שפונקציה לא חסומה אבל בכל זאת השטח שלה מתכנס!
  - שאלה 33 - אם $\int_{a}^{\infty}f\left(x\right)dx$ מתכנס וקיים הגבול $\lim_{x\rightarrow\infty}f\left(x\right)$ (סופי או אינסופי) אז בהכרח $\lim_{x\rightarrow\infty}f\left(x\right)=0$ (למה? - כי אם הגבול לא 0 אז הפונקציה בהכרח גדולה מגודל חיובי / שלילי קבוע והוא בהכרח מתבדר).

## טענות עזר

($\ast$)

פונקציות מעניינות לשימוש במבחן המנה: $\left[\frac{1}{x^{2}},\rightarrow 1\right],\left[\frac{1}{\sqrt{x}},\rightarrow\infty\right],\left[\frac{\sin x}{x},\rightarrow 0\right]$

($\ast$)

פונקציות מתבדרות: $\frac{\sin^{2}x}{x}$ (הוכחה: $\sin^{2}x=\frac{1}{2}-\frac{1}{2}\cos 2x$)

($\ast$)

בתחום $[a,\infty)$ אם $f\left(x\right)$ מתכנסת ו-$g\left(x\right)$ רציפה וחסומה אז לא בהכרח $\int f\left(x\right)g\left(x\right)$ מתכנסת (דוגמה נגדית $f\left(x\right)=\frac{\sin x}{x},g\left(x\right)=\sin x$)

אבל אם $f$ מתכנסת בהחלט אז כן (כי $|f\left(x\right)g\left(x\right)|\leq M|f\left(x\right)|$ ולכן לפי מבחן חסימה).

($\ast$)

‏$\int_{0}^{\frac{\pi}{2}}\frac{\left(\frac{\pi}{2}-x\right)^{p}}{x^{p}\left(\cos x\right)^{q}}$ - כדי לנטרל את 0 לחלק ב$\frac{1}{x^{p}}$, כדי לנטרל את $\frac{\pi}{2}$ לחלק ב-$\left(\frac{\pi}{2}-x\right)^{p-q}$

($\ast$)

‏$\int\frac{\arctan x}{x\ln^{2}x}$ בקטע $\left[0,\infty\right]$- אפשר לחלק ב-$\frac{1}{\left(x-1\right)^{2}}$ (מתבדרת) ולקבל בשאיפה ל-1 גבול סופי $\frac{\arctan x}{x}\cdot\left(\frac{x-1}{\ln x}\right)^{2}\rightarrow\frac{\pi}{2}$ ולכן הפונקציה מתבדרת.

($\ast$)

אם $f$ מוגדרת ורציפה ב-$(a,b]$ אז $f$ אינטגרבילית ב-$\left[a,b\right]$ - לא נכון כי $\frac{1}{x}$

($\ast$)

$$
g'\left(x\right){\color{gray}\overset{t=\frac{1}{x}}{\overbrace{{=}}}}g'\left(\frac{1}{t}\right)\frac{-1}{t^{2}}
$$

($\ast$)

‏$\frac{\ln^{2}x}{x}\cos x$ אינטגרל מתכנס לפי דיריכלה

($\ast$)

אם $f\left(x\right)$ מתכנסת על כל החלק החיובי של ציר ה$x$ אז $\frac{f\left(x\right)}{x}$ מתכנסת בגלל דירכלה
