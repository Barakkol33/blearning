---
source: blearning/openu-cs/linear-2/12-chapter-12/_index.md
---
## 11.1 מטריצת ז'ורדן ניל' יסודית

- הגדרה 11.1.1 - $J_{n}\left(0\right)$ ($\left[J\right]_{i}^{c}=e_{i}$)
- טענה 11.1.2 - $M_{J_{n}\left(0\right)}=P_{J_{n}\left(0\right)}=x^{n}$. $J_{n}\left(0\right)$ מטריצה ניל' מסדר $n$.
- שאלה 11.1.2 -
  - ‏$T^{k}\left(v_{j}\right)=v_{j-k}$ או 0.
  - $\rho\left(J_{n}^{k}\left(0\right)\right)=max\left(n-k,0\right)$
- טענה 11.1.3 - נסמן $B=\left(T^{k-1}\left(v\right),...,T^{0}\left(v\right)\right)$.
  - אם $v\in Ker\left(T^{k}\right)\backslash Ker\left(T^{k-1}\right)$ אז $B$ היא בסיס ל-$Orb_{T}\left(v\right)$ ו-$\left[T|_{Orb_{T}\left(v\right)}\right]_{B}=J_{k}\left(0\right)$
  - אם $dimOrb_{T}\left(v\right)=k$ אז $B$ בסיס ל-$Orb_{T}\left(v\right)$ ו-$v\notin KerT^{k-1}$
  - נניח ש-$T$ ניל'. אם $dimOrb_{T}\left(v\right)=k$ אז $v\in Ker\left(T^{k}\right)\backslash Ker\left(T^{k-1}\right)$.
- ? שאלה 11.1.3 -
  - לכל $v$ קיים בסיס כך ש- $\left[T|_{Orb_{T}\left(v\right)}\right]_{B}=J_{m}\left(0\right)$ ($1\leq m\leq k$).
  - לכל $1\leq m\leq k$ קיים תת מרחב $T$ מסלולי שממדו $m$.

## 11.2  מטריצת זו'רדן ניל'

- הגדרה 11.2.1 - מטריצת ז'ורדן ניל' - $diag(J_{n_{1}}...J_{n_{l}})$.
- הגדרה 11.2.2 - $\tau_{m}\left(J,0\right)$ - מספר מטריצות ז'ורדן
- שאלה 11.2.1 -
  - מטריצת ז'ורדן ניל' היא ניל' עם אינדקס $k=max\left(n_{1}...n_{l}\right)$.
  - $l=n-\rho\left(J\right)$.
- שאלה 11.2.2
  - ‏$\sum\tau_{m}\left(J,0\right)=l$ (כמות המטריצות הכוללת היא $l$)
  - ‏$\sum m\tau_{m}\left(J,0\right)=n$ (סכום המימדים הוא $n$)
- טענה 11.2.4 - $\tau_{m}\left(J,0\right)+\tau_{k}\left(J,0\right)=\rho\left(J^{m-1}\right)-\rho\left(J^{m}\right)$ ($1\le m\le k$)
- טענה 11.2.5 - $\tau_{m}\left(J,0\right)=\rho\left(J^{m-1}\right)-2\rho\left(J^{m}\right)+\rho\left(J^{m+1}\right)$

## 11.3  מטריצת ז'ורדן המתאימה לערך עצמי

- הגדרה 11.3.1 - מטריצת ז'ורדן יסודית המתאימה לערך עצמי $J_{n}\left(\lambda\right)=\lambda I+J_{n}\left(0\right)$
- טענה 11.3.2 -
  - $M_{J_{n}\left(\lambda\right)}=P_{J_{n}\left(\lambda\right)}=\left(x-\lambda\right)^{n}$
  - ‏$J_{n}\left(\lambda\right)$ הפיכה אם ורק אם $\lambda\neq 0$.
  - אם $n>1$ אז $J_{n}\left(\lambda\right)$ לא לכסינה מעל שום שדה הרחבה.
- הגדרה 11.3.3 - מטריצת ז'ורדן המתאימה לערך העצמי $\lambda$.
- הערה 11.3.4 - כדי לעבור בין מטריצת ז'ורדן של 0 ל-$\lambda$ אפשר להוסיף $\lambda I$, $\tau_{m}\left(J,\lambda\right)=\tau_{m}\left(J-I\lambda,0\right)$.
- שאלה 11.3.2 (כאן ב-$J$ יכולים להיות כמה בלוקים, המתאימים לאותו ערך עצמי)
  - $P_{J}=\left(x-\lambda\right)^{n}$
  - $M_{J}=\left(x-\lambda\right)^{k}$ ($k=max\left(n_{i}\right)$)
  - $\tau_{m}\left(J,\lambda\right)=\rho\left(\left(J-\lambda I\right)^{m-1}\right)-2\rho\left(\left(J-\lambda I\right)^{m}\right)+\rho\left(\left(J-\lambda I\right)^{m+1}\right)$
    - לשים לב שזה נכון עבור כל $\lambda$, גם ערכים שהם לא הערך העצמי של המטריצה.
- טענה 11.3.5 - אם $A,B$ מתחלפות אז $\left(A+B\right)^{m}=\sum{m \choose k}A^{m-k}B^{k}$
- טענה 11.3.6 - $J_{n}^{m}\left(\lambda\right)=\sum_{i=0}^{min\left(m,n-1\right)}{m \choose i}\lambda^{m-i}J_{n}\left(0\right)^{i}$
- שאלה 11.3.4 - חישוב $J_{n}^{m}\left(\lambda\right)$ - שימוש ב11.3.6, הכפלת המטריצות במקדמים וחיבור

## 11.4  מטריצת ז'ורדן כללית

- ְהגדרה 11.4.1 - $A=diag\left(J_{i}...\right)$
- שאלה 11.4.1 -
  - $P_{J}=\prod P_{J_{i}}=\prod\left(x-\lambda_{i}\right)^{n_{i}}$
  - $M_{J}=\prod M_{J_{i}}$
- טענה 11.4.3 - $\tau_{m}\left(J,\lambda\right)=\rho\left(\left(J-\lambda I\right)^{m-1}\right)-2\rho\left(\left(J-\lambda I\right)^{m}\right)+\rho\left(\left(J-\lambda I\right)^{m+1}\right)$

## 11.5  יחידות צורת ז'ורדן

- הגדרה 11.5.1 - צורת ז'ורדן - מטריצת ז'ורדן הדומה ל-$A$ או $T$
  - הערה: $\rho\left(A^{n}\right)=\rho\left(J^{n}\right)$ כי הן מטריצות דומות
- שאלה 11.5.1 -
  - מספר הבלוקים היסודיים ב-$\left[T\right]_{B}$ שווה לממד של $KerT$.
  - אם $T$ ניל' מאינדקס $n$ אז $\left[T\right]=J_{n}\left(0\right)$.
- טענה 11.5.2 - אם קיימת צורת ז'ורדן ל-$A$ אז $P_{A}$ מתפרק לגורמים לינאריים.
- משפט 11.5.3 - צורות ז'ורדן שונות של אותה העתקה/מטריצה נבדלות בסדר הבלוקים.
  - מתבסס על מסקנה 11.4.4 - שתי מטריצות ז'ורדן דומות זו לזו אם ורק אם הן שונות רק בסדר הבלוקים
- שאלה 11.5.3 - במקרה של אינדקס ניל' $n$ (שאלה 11.5.1) אז $\left[T\right]_{B}=\left[T\right]_{B'}$ (מתקיים כי הן נבדלות בסדר הבלוקים אבל יש רק בלוק אחד).

## 11.6  טענות עזר

- שאלה 11.6.1 - $D\subset V\backslash W$ בת"ל
  - לכל בסיס $B$ של $W$ האיחוד $B\cup D$ הוא איחוד זר
  - ‏$SpD\cap W=\left\{ 0\right\}$ אם ורק אם הקבוצה $B\cup D$ בת"ל
- טענה 11.6.1 - $B$ בסיס של $W$, $D$ משלימה לבסיס של $V$. לכל בסיס $B'$ של $W$ הקבוצה $B'\cup D$ בסיס של $V$.
- שאלה 11.6.2 - $D\subset V\backslash KerT$ בת"ל, אם $SpD\cap KerT$ אז $T\left(D\right)$ בת"ל ומספר איבריה שווה ל-$D$
- טענה 11.6.2 - $B_{j}$ בסיס ל-$Ker\left(T^{j}\right)$, $B_{j-1}\subset Ker\left(T^{j-1}\right)$ תת קבוצה בת"ל ו-$D\subset V\backslash KerT^{j-1}$ בת"ל, $D\cup B_{j}$ בת"ל.
  - ‏$T\left(D\right)\cup B_{j-1}$ בת"ל
  - מספר איברי הקבוצה $T\left(D\right)$ שווה למספר האיברים ב-$D$
  - מספר האיברים בקבוצה $T\left(D\right)\cup B_{j-1}$ שווה למספר האיברים בקבוצות הנפרדות.
- טענה 11.6.3 - $V_{i}=KerT^{i}$. $D_{i}\subset V_{i}\backslash V_{i-1}$ משלימה את $B_{i-1}$ לבסיס של $V_{i}$.
  - ‏$B_{i-2}\cup T\left(D_{i}\right)\subset V_{i-1}$ בת"ל
  - ‏$T\left(D_{i}\right)V_{i-1}\backslash V_{i-2}$. בפרט $B_{i-2}\cup T\left(D_{i}\right)$ הוא איחוד זר.
  - מספר האיברים בקבוצה $B_{i-2}\cup T\left(D_{i}\right)$ שווה לסכום הקבוצות הנפרדות.
- שאלה 11.6.5 - אם $V_{i}=KerT^{i}$ אז $dimV_{i+1}-dimV_{i}\ge dimV_{i+2}-dimV_{i+1}$.

## 11.7  קיום צורת ז'ורדן להעתקות ומטריצות ניל'

- אלגוריתם: בסוף הפרק
- מסקנה 11.7.2 - לכל מטריצה ניל' יש צורת ז'ורדן. אפשר להשתמש ב-$P$ כדי לז'רדן (דומה ללכסן)
- שאלה 11.7.4 - $U$ תת מרחב $T$ מסלולי שממדו $m$. אם $m=k$ אז קיים תת מרחב $T$ שמור כך ש-$U\oplus W=V$, אם לא אז לא.
  - ‏$TODO$: להבין מה המשפט הזה אומר בעצם

## 11.8 חישוב צורת ז'ורדן של מטריצות והעתקות ניל'

- טענה 11.8.1 - $k$ אינדקס ניל'.
  - ‏$k=max\left(n_{i}\right)$ (אינדקס הניל' מעיד על הסדר הכי גדול של מטריצת ז'ורדן בסיסית).
  - מספר מטריצות ז'ורדן יסודיות הוא $n-\rho\left(A\right)$, וגם הריבוי הגיאומטרי של הערך העצמי 0.
- ? שאלה 11.8.3 - $A,B$ ניל' מאינדקס $k$. (#)
  - אם $n-3\leq k\leq n$ אז $A$ ו-$B$ דומות אם ורק אם $\rho\left(A\right)=\rho\left(B\right)$.\
    (הוכחה: בתנאי זה מספר הבלוקים היסודיים שווה, מחלקים למקרים $n-1,n-2,n-3$ ומראים שבכל מקרה יש כמות שונה).
  - אם $n\leq 6$ אז $A$ ו-$B$ דומות אם ורק אם $\rho\left(A\right)=\rho\left(B\right)$.
- שאלה 11.8.4 - $\rho\left(A\right)\leq n\left(1-\frac{1}{k}\right)$ ($\#\#$)
  - $\sum_{m=1}^{k}m\tau_{m}\left(J,0\right)\leq\sum_{1}^{m}k\tau_{m}\left(J,0\right)=k\sum_{1}^{n}\tau_{m}\left(J,0\right)=kl$
- טענה 11.8.5 - אם $A$ צורת ז'ורדן של מטריצה ניל' אז $\tau_{m}\left(J,0\right)=\rho\left(A^{m-1}\right)-2\rho\left(A^{m}\right)+\rho\left(A^{m+1}\right)$\
  (נובע מ-11.2.5 ומזה ש-$J,A$ דומות ולכן לפי טענה 8.2.3ג $\rho\left(A^{n}\right)=\rho\left(J^{n}\right)$)
- שאלה 11.8.8 - אם $n=kq+d$ אז יש $d$ בלוקים יסודיים מסדר $q+1$ ו-$k-d$ בלוקים יסודיים מסדר $q$. (שיטה - שימוש ב11.8.5 לחישוב $q,q+1$).
- שאלה 11.8.9 - $\tau_{i}\left(J,0\right)=dimKer\left(T^{i}\right)-dimKerT^{i-1}-\left(dimKerT^{i+1}-dimKerT^{i}\right)$
- שאלה 11.8.10 - $A,B$ ניל'
  - ‏$A,B$ דומות אם ורק אם לכל $1\le m\le n-1$ מתקיים $\rho\left(A^{m}\right)=\rho\left(B^{m}\right)$
  - ‏$A$ דומה ל-$A^{t}$, $A$ דומה ל-$\lambda A$ ($\lambda\neq 0$).

## 11.9 קיום צורת ז'ורדן עבור העתקות בעלות ערך עצמי יחיד

- משפט 11.9.2 - אם ל-$A$ יש ערך עצמי יחיד אז קיימת לה צורת ז'ורדן ו-$B=A-\lambda I$ ניל' ואפשר להשתמש במטריצה שמז'רדנת אותה כדי לז'רדן את $A$. וגם - $\tau_{m}\left(J,0\right)=\tau_{m}\left(J',\lambda\right)$
- שאלה 11.9.2 - חישוב $l$, פולינום מינימלי, מספר בלוקים לפי $B$ (שימוש במשפטים שהוצגו מקודם).
- שאלה 11.9.4 - $J_{k}\left(\lambda\right)^{-1}=J_{k}\left(\lambda^{-1}\right)$
- ? שאלה 11.9.5 - מטריצה שהפולינום האופייני שלה מתפרק לגורמים לינאריים דומה ל-$A^{t}$.
- שאלה 11.9.7 - שימוש במטריצת ז'ורדן כדי לחשב סדרת נסיגה: מגדירים $`v_{n}=\begin{bmatrix}\begin{array}{c}
  a_{n+1}\\
  a_{n}
  \end{array}\end{bmatrix}`$, מראים שמתקיים $v_{n+1}=Av_{n}$, מוכיחים באינדוקציה $v_{n}=A^{n}v_{0}$.

## 11.10 קיום ויחידות צורת ז'ורדן במקרה הכללי

- משפט 11.10.1 - אם הפולינום האופייני של מטריצה מתפרק לגורמים לינאריים אז יש לה צורת ז'ורדן ומטריצה מז'רדנת.
  - מציאת מטריצה מז'רדנת למטריצה כללית - $P=diag\left(P_{1},...,P_{l}\right)$ (ז'רדון כל בלוק ואיחוד כל המטריצות המז'רדנות)
  - 11.10.3 - העתקות
- מסקנה 11.10.2 - הצורה יחידה עד כדי סדר הבלוקים.
- שאלה 11.10.4 - תהי $A$ מטריצה המקיימת $M_{A}=\prod\left(x-\lambda_{i}\right)^{b_{i}},P_{A}=\prod\left(x-\lambda_{i}\right)^{a_{i}}$
  - ‏$\tau_{m}\left(J,\lambda_{i}\right)=\rho\left(\left(A-\lambda_{i}I\right)^{m-1}\right)-2\rho\left(\left(A-\lambda_{i}I\right)^{m}\right)+\rho\left(\left(A-\lambda_{i}I\right)^{m+1}\right)$ (11.4.3 + $A,J$ דומות + 8.2.3ה)
  - סדרו של הבלוק היסודי הגדול ביותר המתאים לע"ע $\lambda_{i}$ הוא $b_{i}$ (מסקנה 10.2.10 + משפט 11.9.2).
  - סכום הסדרים של כל הבלוקים היסודיים המתאימים לע"ע $\lambda_{i}$ הוא $a_{i}$ (מסקנה 10.2.10 + משפט 11.9.2 + משפט 11.5.3).
  - מספר הבלוקים היסודיים המתאימים לע"ע $\lambda_{i}$ הוא הריבוי הגיאומטרי של $\lambda_{i}$ ב-$A$ (ושווה ל-$n-\rho\left(A-\lambda_{i}I\right)$).
- שאלה 11.10.7 -
  - אם מטריצה הפיכה ויש לה צורת ז'ורדן גם להופכית יש.
  - $\tau_{m}\left(J_{A},\lambda\right)=\tau_{m}\left(J_{A^{-1}},\lambda^{-1}\right)$
  - $M_{A^{-1}}=\prod\left(x-\lambda_{i}^{-1}\right)^{b_{i}}$
- שאלה 11.10.8 -
  - ‏$P_{A}=M_{A}$ אם ורק אם כל ערך עצמי מופיע בדיוק בבלוק יסודי אחד.
  - אם הפולינום האופייני של מטריצה מתפרק לגורמים לינאריים אז $P_{A}=M_{A}$ אם ורק אם הריבוי הגיאומטרי של כל ערך עצמי הוא 1.
- משפט 11.10.7 - התנאים הבאים שקולים:
  - ‏$A,B$ דומות.
  - לכל $m,\lambda$ מתקיים $\rho\left(\left(A-\lambda I\right)^{m}\right)=\rho\left(\left(B-\lambda I\right)^{m}\right)$.
  - לכל ע"ע $\lambda$ ולכל $1\leq m\leq n$ מתקיים $\rho\left(\left(A-\lambda I\right)^{m}\right)=\rho\left(\left(B-\lambda I\right)^{m}\right)$.

## טענות עזר

### ($\ast$)

$`\left[T_{V_{1},V_{2}}\right]=\begin{bmatrix}\begin{array}{cc}
I_{k} & 0\\
0 & 0
\end{array}\end{bmatrix}`$.

($\ast$)

ממן 16 שאלה 4 - אם למטריצה $A$ יש צורת ז'ורדן $J=diag\left(J_{n_{1}}\left(\lambda_{1}\right)...J_{n_{l}}\left(\lambda_{l}\right)\right)$ (פולינום אופייני $P\left(x\right)=\prod\left(x-\lambda_{i}\right)^{n_{i}}$) אז ל-$A^{r}$ יש פולינום אופייני $P\left(x\right)=\prod\left(x-\lambda_{i}^{r}\right)^{n_{i}}$.

הוכחה:

- קיימות מטריצות הפיכות כך ש- $J=\left(MP\right)^{-1}A\left(MP\right)=N^{-1}AN$.
- ‏$A^{r}=\left(MP\right)J^{r}\left(MP\right)^{-1}$ ולכן צורת הז'ורדן של $A^{r}$ היא $J^{r}$.
- ‏$J$ מטריצה משולשית ולכן איברי האלכסון של $J^{r}$ הם $\lambda_{i}^{r}$ פעמים. כל איבר כזה מופיע $n_{i}$ פעמים (כמו ב-$J$) לכן הפולינום האופייני הוא $P\left(x\right)=\prod\left(x-\lambda_{i}^{r}\right)^{n_{i}}$

הערה: אם נתון מטריצה שיש לה צורת ז'ורדן כך שהערכים העצמיים הם מהצורה $\lambda_{i}^{r}$, כנראה אפשר לומר שיש למטריצה $B^{r}=A$ צורת ז'ורדן של $\lambda_{i}$ (כי איברי האלכסון מוכפלים זה בזה לכן אפשר להוציא להם שורש $r$).

### ($\ast$)

אם יצא פולינום אופייני מהצורה $\left(x-\lambda\right)^{n}$, אפשר לומר שיש ערך עצמי יחיד $\lambda$ ולכן לפי 11.9.2 קיימת צורת ז'ורדן, ו-$B-\lambda I$ היא מטריצה נילפוטנטית.

### ‏($\ast$) מציאת ז'ורדן ובסיס מז'רדן למטריצה

#### מציאת צורת זו'רדן

- מציאת פולינום אופייני - אמור לצאת $\left(x-\lambda\right)^{n}$.
- מציאת אינדקס נילפוטנטיות – בדרך כלל חישוב $A^{2},A^{3}$... עד שמגיעים לאפס.
  - אינדקס הנילפוטנטיות הוא הסדר של הבלוק הגדול ביותר.
- משוואות שימושיות - סכום דרגות: $n=\sum n_{i}$ ומספר בלוקים: $l=n-\rho\left(A\right)$.
- יש למצוא את $n_{1}...n_{l}$.

#### מציאת בסיס מז'רדן

- נעזר ב11.7 כדי למצוא מטריצה שממירה את $C$ לצורת ז'ורדן נסמן $\boldsymbol{x}=\left(x_{1}...x_{4}\right)^{t}$, $T\left(v\right)=Cv$ (אפשר לסמן גם $T_{C}$ או $S$).
- אם $\lambda\neq 0$ - נחליף את $\lambda$ ב-0 ונמצא את הבסיס המז'רדן שלה (לפי 11.9.2 זו גם המטריצה שממירה את $B=C+\lambda I$).
- הכנה: מציאת $Sp\left(B_{i}\right)=KerT^{i}$ עד $Sp\left(E\right)=KerT^{k}=\mathbb{R}^{n}$ (מרחב הפתרונות של $C^{i}\boldsymbol{x}=0$).
- הערה: כדי להשלים לבסיס אפשר להוכיח שיש $n$ וקטורים בת"ל על ידי חישוב דטרמיננטה ולהראות שהיא שונה מ-0.
- שלב ראשון - נשלים את $B_{2}$ ל-$B_{3}$ (בסיס של $KerT^{3}=\mathbb{R}^{3}$). הקבוצה המשלימה היא $D_{3}=E_{3}$.
- שלב שני: נתבונן בקבוצה $B_{1}\cup T\left(D_{3}\right)$, נשלים את קבוצה זו ל-$B_{2}$ (בסיס של $KerT^{2}$). הקבוצה המשלימה היא $E_{2}$. נסמן $D_{2}=T\left(D_{3}\right)\cup E_{2}$.
- שלב שלישי ואחרון: נתבונן בקבוצה $T\left(D_{2}\right)$ ונשלים אותה ל-$B_{1}$ (בסיס של $KerT$). הקבוצה המשלימה היא $E_{1}$. נסמן $D_{1}=T\left(D_{2}\right)\cup E_{1}$.
- הבסיס הסדור $D=D_{1}\cup D_{2}\cup D_{3}$ הוא בסיס ז'ורדן עבור $A$. המטריצה שמצאנו היא $P=\left[d_{1}^{t},d_{2}^{t}...\right]$ והיא מקיימת $J=P^{-1}AP$.
  - ‏$TODO$: להבין יותר לעומק את הסדר של $D$. דוגמה: $D=\left(T^{2}\left(e_{7}\right),T\left(e_{7}\right),e_{7},T\left(e_{5}\right),e_{5},T\left(e_{6}\right),e_{6}\right)$

ֹֹּּּדוגמה (מימד 2):

- נתונה המטריצה $`A=\begin{bmatrix}\begin{array}{cc}
  0 & 1\\
  -16 & 8
  \end{array}\end{bmatrix}`$.
- יש לה פולינום אופייני $\left(x-4\right)^{2}$ ולכן ערך עצמי יחיד 4 והיא מהצורה $A=B+4I$ כאשר $`B=\begin{bmatrix}\begin{array}{cc}
  -4 & 1\\
  -16 & 4
  \end{array}\end{bmatrix}`$ נילפוטנטית מאינדקס 2 (כמובן לא 1).
- לכן צורת הז'ורדן היא $J_{2}\left(4\right)$.
- נמצא מטריצה מז'רדנת:
  - $KerT_{B}=SpB_{1}=Sp\left\{ \left(1,4\right)\right\} ,KerT_{B}^{2}=SpB_{2}=\mathbb{R}^{2}$.
  - נשלים את $B_{1}$ לבסיס $B_{2}$ עם $D_{2}=E_{2}=\left\{ e_{2}\right\}$.
  - נשלים את $T\left(D_{2}\right)=\left\{ \left(1,4\right)\right\}$ לבסיס $B_{1}$ עם $E_{1}=\phi$. לכן $D_{1}=T\left(D_{2}\right)\cup E_{1}=\left\{ \left(1,4\right)\right\}$.
  - מתקבל $D=D_{1}\cup D_{2}=\left(T\left(e_{2}\right),e_{2}\right)$ (לשים לב שקודם $T\left(e_{2}\right)$). לכן $`P=\begin{bmatrix}\begin{array}{cc}
    1 & 0\\
    4 & 1
    \end{array}\end{bmatrix}`$. ע"י פעולות שורה נמצא את $`P^{-1}=\begin{bmatrix}\begin{array}{cc}
    1 & 0\\
    -4 & 1
    \end{array}\end{bmatrix}`$.
  - סה"כ קיבלנו $P^{-1}BP=J_{2}\left(0\right)$ לפי משפט 11.9.2 נקבל $P^{-1}AP=J_{4}\left(0\right)$.

#### דוגמה

- נמצא בסיס ל-$KerT_{C}=Sp\left(B_{1}\right)$ (מרחב הפתרונות של $C\boldsymbol{x}=0$):

$$
\begin{bmatrix}\begin{array}{ccc} 0 & -3 & 3\\ -2 & -7 & 13\\ -1 & -4 & 7 \end{array}\end{bmatrix}\stackrel{R_{1}\rightarrow-R_{1}}{\Rightarrow}\begin{bmatrix}\begin{array}{ccc} 0 & -3 & 3\\ -2 & -7 & 13\\ 1 & 4 & -7 \end{array}\end{bmatrix}\stackrel{R_{2}\rightarrow R_{2}+R_{1}}{\Rightarrow}\begin{bmatrix}\begin{array}{ccc} 0 & -3 & 3\\ 0 & 1 & -1\\ 1 & 4 & -7 \end{array}\end{bmatrix}\stackrel{R_{1}\rightarrow R_{1}+3R_{2}}{\Rightarrow}\begin{bmatrix}\begin{array}{ccc} 0 & 0 & 0\\ 0 & 1 & -1\\ 1 & 4 & -7 \end{array}\end{bmatrix}\stackrel{R_{3}\rightarrow R_{3}-4R_{2}}{\Rightarrow}\begin{bmatrix}\begin{array}{ccc} 0 & 0 & 0\\ 0 & 1 & -1\\ 1 & 0 & -3 \end{array}\end{bmatrix}=0
$$

- מתקבל הפתרון הכללי $\left(3x_{3},x_{3},x_{3}\right)$ ולכן $KerT_{C}=Sp\left\{ \left(3,1,1\right)\right\}$.
- נמצא בסיס ל-$KerT_{C}^{2}=Sp\left(B_{2}\right)$ (מרחב הפתרונות של $C\boldsymbol{x}=0$):

$$
\begin{bmatrix}\begin{array}{ccc} 3 & 9 & -18\\ 1 & 3 & -6\\ 1 & 3 & -6 \end{array}\end{bmatrix}\stackrel{R_{3}\rightarrow R_{3}-R_{2}}{\Rightarrow}\begin{bmatrix}\begin{array}{ccc} 3 & 9 & -18\\ 1 & 3 & -6\\ 0 & 0 & 0 \end{array}\end{bmatrix}\stackrel{R_{1}\rightarrow R_{1}-3R_{2}}{\Rightarrow}\begin{bmatrix}\begin{array}{ccc} 0 & 0 & 0\\ 1 & 3 & -6\\ 0 & 0 & 0 \end{array}\end{bmatrix}=0
$$

מתקבל הפתרון הכללי $\left(-3x_{2}+6x_{3},x_{2},x_{3}\right)=x_{2}\left(-3,1,0\right)+x_{3}\left(6,0,1\right)$ ולכן $KerT_{C}^{2}=Sp\left\{ \left(6,0,1\right),\left(0,2,1\right)\right\}$ (לאחר ביצוע פעולות שורה על איברי הבסיס שלא משנות את המרחב הנפרש).

וכמובן $KerT_{C}^{3}=\mathbb{R}^{3}=Sp\left(B_{3}\right)$.

בשלב ראשון נשלים את $B_{2}$ לבסיס של $\mathbb{R}^{3}$. מתקיים $`det\left(\begin{bmatrix}\begin{array}{ccc}
6 & 0 & 1\\
0 & 2 & 1\\
1 & 0 & 0
\end{array}\end{bmatrix}\neq 0\right)`$ ולכן $D_{3}=E_{3}=\left\{ e_{1}\right\}$ היא הקבוצה המשלימה את $B_{2}$.

שלב שני: נתבונן בקבוצה $B_{1}\cup T_{C}\left(D_{3}\right)=\left\{ \left(3,1,1\right),\left(0,-2,-1\right)\right\}$ קבוצה זו היא קבוצה בלתי תלויה לינארית (הוקטורים אינם פרופורציוניים) והיא מוכלת ב- $KerT_{C}^{2}$, שהוא ממימד 2 ולכן היא מהווה בסיס עבורו (הוכח בקורס הקודם).

לכן $E_{2}=\phi$, $D_{2}=T_{C}\left(D_{3}\right)\cup E_{2}=T_{C}\left(D_{3}\right)=\left\{ \left(0,-2,-1\right)\right\}$.

שלב שלישי ואחרון: נתבונן בקבוצה $T_{C}\left(D_{2}\right)=\left\{ \left(3,1,1\right)\right\}$ קבוצה זו שווה ל-$B_{1}$ ולכן $E_{1}=\phi$, $D_{1}=T_{A}\left(D_{2}\right)\cup E_{1}=\left\{ \left(3,1,1\right)\right\}$.

הבסיס הסדור $D=D_{1}\cup D_{2}\cup D_{3}=\left(\left(3,1,1\right),\left(0,-2,-1\right),\left(1,0,0\right)\right)$ הוא בסיס ז'ורדן עבור $T_{C}$.

לפי משפט 11.9.2 וסעיף 7, $`P^{-1}=\begin{bmatrix}\begin{array}{ccc}
3 & 0 & 1\\
1 & -2 & 0\\
1 & -1 & 0
\end{array}\end{bmatrix}`$. מתקיים $`\begin{bmatrix}\begin{array}{ccc}
3 & 0 & 1\\
1 & -2 & 0\\
1 & -1 & 0
\end{array}\end{bmatrix}\begin{bmatrix}\begin{array}{ccc}
0 & -1 & 2\\
0 & -1 & 1\\
1 & 3 & -6
\end{array}\end{bmatrix}=I`$ (לפי הקורס הקודם זהו תנאי מספיק להוכחת הפיכות), ולכן $`\left(P^{-1}\right)^{-1}=P=\begin{bmatrix}\begin{array}{ccc}
0 & -1 & 2\\
0 & -1 & 1\\
1 & 3 & -6
\end{array}\end{bmatrix}`$.

## דברים כלליים שפספסתי בלמידה למבחן

- נתון $P\left(S\right)$ פולינום מינימלי לא הפיכה - דרמיננטה של המטריצה אפס - דטרמיננטה של $\left(S-\lambda I\right)$ אפס - מרחב פתרונות גדול מ-0 (לינארית 1 עע) - $\lambda$ ע"ע
- העתקה אי שלילית היא צמודה לעצמה (הגדרה)
- מבקשים למצוא מכפלה פנימים שבה $\left\{ \left(1+2x\right),\left(2+5x\right)\right\}$ בסיס אורתונורמלי
  - המטריצה המייצגת את המכפלה היא התבנית הבילינארית $I$ בסיס הנתון.
  - כדי למצוא את הייצוג שלה בבסיס הסטנדרטי צריך למצוא את מטריצת המעבר מהבסיס המיוחד לבסיס הסטנדרטי, על ידי ייצוג הוקטורים בבסיס הסטנדרטי $e_{i}=\sum\lambda_{j}b_{i}$.
  - בסוף המטריצה היא $\left[A\right]_{E}=M^{t}\left[A\right]_{B}M$.
- האם עבור כל מכפלה של שתי מטריצות לכסינות התוצאה לכסינה? לא - $`\begin{bmatrix}\begin{array}{cc}
  1 & 1\\
  0 & \frac{1}{2}
  \end{array}\end{bmatrix}\begin{bmatrix}\begin{array}{cc}
  1 & 1\\
  0 & 2
  \end{array}\end{bmatrix}=\begin{bmatrix}\begin{array}{cc}
  1 & 3\\
  0 & 1
  \end{array}\end{bmatrix}`$
- אם נתון לי הצגה ריבועית בבסיס הסטנדרטי (לדוגמה $q\left(x,y\right)=\left(x+y\right)^{2}+y^{2}$) אז אני יכול לומר שזוהי הצגה ריבועית של התבנית על ידי כך שמראים שהמטריצה המתקבלת על ידי החלפת הקוארדינטות (מוצאים על ידי הצבה $t_{1}=x+y,t_{2}=y,$) היא הפיכה ולכן זוהי מטריצת מעבר לבסיס אחר.
- מטריצה אורתוגונלית = מטריצה אוניטרית בממשיים (שכחתי את ההגדרה). אם $A=P^{t}BP$ אז היא גם חופפת וגם דומה.
- אם מטריצה מאפסת פולינום כלשהו אז הפולינום המינימלי שלה מחלק אותו.
  - זה לא בהכרח אומר שכל שורש הוא ערך עצמי. צריך להניח בשלילה שכל שורש של הפולינום כלשהו הוא לא של המינימלי.
  - אם לדוגמה הפולינום הוא $\left(x-a\right)\left(x-b\right)$ זה אומר שהפולינום המינימלי הוא ממעלה 1 או 2 והוא מהצורה $x-a,x-b,\left(x-a\right)\left(x-b\right)$ (אחת מהן).
  - איך אפשר לבדוק כל תת פולינום?
- טענה:אם כל תת-מרחב של העתקה הוא $T$-שמור אז $T$ העתקה סקלארית. הוכחה:
  - נניח $v_{i}$ וקטורי בסיס. מתקיים: $T\left(v_{i}\right){\color{gray}\overset{Sp\left\{ v_{i}\right\} \ T-saved}{\overbrace{{=}}}}\lambda_{i}v_{i},T\left(u\right)=T\left(\sum v_{i}\right)=\sum\lambda_{i}v_{i}{\color{gray}\overset{Sp\left\{ u\right\} \ T-saved}{\overbrace{{=}}}}\alpha u=\sum\alpha v_{i}$. מסקנה היא ש-$\lambda_{i}=\alpha$
- לא כל מטריצה נורמלית מתפרקת לגורמים לינאריים מעל $\mathbb{R}$ - $`\begin{bmatrix}\begin{array}{cc}
  0 & -1\\
  1 & 0
  \end{array}\end{bmatrix}`$
- "לפי פרק 4.3, אם פולינום ריבועי הומוגני מוצג בצורה $x^{t}Ax$ כאשר $A$ היא מטריצה ממשית סימטרית, אז $A$ היא המטריצה המייצגת של הפולינום בבסיס הנתון".
- כל מטריצה חיובית לחלוטין היא הפיכה כי $\left(Av,v\right)\neq 0$ לכל $v\neq 0$ ומזה מסיקים $Av\neq 0$ לכל $v\neq 0$. (אם זה לא מתקיים אז יש סתירה). נכון גם כי כל מטריצה חיובית לחלוטין דומה למטריצה אלכסונית שבה האיברים באלכסון חיוביים, לכן האלכסונית מדרגה $n$ ולשתי מטריצות דומות אותה דרגה לכן גם המטריצה המקורית הפיכה.
- שאלה: מצאו $m$ מינימלי כך ש-$q\left(x,y,z\right)\le m\left(x^{2}+y^{2}+z^{2}\right)$. הוכחה: המטריצה המייצגת היא סימטרית ולכן לכסינה אורתוגונלית ולכן קיים בסיס אורתוגונלי של ווקטורים עצמיים ואז סכום הריבועים בבסיס זה זה הנורמה בריבוע, ומשם מוצאים את התנאי על m מניחים בשלילה שיש m קטן שגם מקיים את התנאי ומגיעים לסתירה
  - אם צריך להוכיח ש$Tv$ הוא בגודל מסוים זאת כנראה ההוכחה: מוכיחים ש-$T$ צמודה לעצמה לכן היא נורמלית לכן היא לכסינה אוניטרית ואז $Tv=\sum\lambda_{i}a_{i}v_{i}$ ואז $||Tv||=\sum\lambda_{i}{}^{2}|a_{i}|{}^{2}$. בנוסף מתקיים $||v||^{2}=\left(v,v\right)=\sum|a_{i}|^{2}$. עוד דבר: $\sum\lambda_{max}^{2}v_{i}^{2}=\lambda_{max}^{2}||v||^{2}$ ואותו דבר עם מינימום, ולכן $\lambda_{min}||v||\leq||Tv||\le\lambda_{max}||v||$.
- נתון $A^{-1}\in Sp\left\{ I,A,A^{2}...\right\}$ אז גם $g\left(A\right)\in\left\{ I,g\left(A\right),g\left(A\right)^{2}...\right\}$. בנוסף $g\left(A\right)$ הוא צירוף לינארי של חזקות של $A$ ולכן $g\left(A\right)\in Sp\left\{ I,A,A^{2}...\right\}$.
- כדי להוכיח שההעתקה הפיכה אפשר לנסות להוכיח שהוקטור היחיד המקיים $Av=0$ הוא $v=0$ על ידי הוכחה בשלילה.
- אם $A^{2}$ לכסינה וכל הע"ע שלה ממשיים חיוביים אז $A$ לכסינה. הוכחה: נסמן $D^{2}=P^{-1}A^{2}P$, כיוון ששתי המטריצות שרשומות הן אלכסוניות אז $\pm D=P^{-1}AP$ ולכן $A$ לכסינה.
- הוכחת הפיכות - עמוד 61 כרך א' - אם דטרמיננטת גרהם של וקטורים $u_{1}...u_{k}$ היא אפס אז הוקטורים תלויים לינארית.
- להוכיח שהעתקה צמודה לעצמה: $\left(Tu,v\right)=\left(u,Tv\right)$.
- כשאני בספק: להוכיח שמטריצה או העתקה צמודה לעצמה או אוניטרית או נורמלית (אם $V=\mathbb{C}$) ואז לכסינה אוניטרית.
- נניח $tr\left(B^{t}\left(M^{t}-M\right)A\right)=0$ וצריך להוכיח $M^{t}=M$. נבחר $B=M^{t}-M,A=I$ ונקבל ש-$B=0$ כלומר $M^{t}=M$.
- מצאו תת מרחב מממימד מקסימלי שעליו התבנית $q$ היא תבנית חיובית לחלוטין - מראים שיש מרחב $\left\{ e_{3}\right\}$ שבו התבנית חיובית, ואז מניחים שקיים וקטור בת"ל שלא במרחב ${\left(a,b,c\right)}$ אבל אז $\left(a,b,c\right)-ce_{3}=\left(a,b,0\right)\cdot$ לא שייך למרחב, סתירה.
- קשר בין מכפלה פנימית, תבניות ומטריצה חיובית לחלוטין:
  - הגדרה - מכפלה פנימית היא פונקצה $\left[u,v\right]$ שצריכה לקיים: לינאריות ברכיב הראשון, הרמיטיות וחיוביות.
  - נניח $\left[\right]_{B}$. היא המכפלה הפנימית הסטנדרטית בוקטורים ב-$F^{n}$. אז $v^{t}Av=\left[Av,v\right]$.
    - לפי שאלה 2.4.2, אם $A$ חיובית לחלוטין אז $\left[Av,v\right]>0$ לכל $v\neq 0$.
  - שאלה - 2.2.10 - תהי $T$ העתקה, הפונקציה $\left[Tu,v\right]$ מגדירה מכפלה פנימית אם ורק אם $A$ חיובית לחלוטין (וזה נכון גם ל-$\left[T\right]_{C}$ אם $C$ בסיס אורתונורמלי).
  - הגדרה - תבנית בילינארית היא תבנית מהצורה $f\left(u,v\right)=\left[u\right]_{B}\left[A\right]_{B}\left[v\right]_{B}$ כאשר $B$ בסיס כלשהו.
    - לכן $\left[Au,v\right]$ מגדירה מכפלה פנימית אם ורק אם היא חיובית לחלוטין.
- נתונה העתקה $`,\left[T\right]=\begin{bmatrix}\begin{array}{ccl}
  3 & 1 & 0\\
  0 & 3 & 0\\
  0 & 0 & 2
  \end{array}\end{bmatrix}`$ יהי $W=Ker\left(T-3I\right)$, הוכיחו שאין תת מרחב שמקיים $W\oplus U=\mathbb{R}^{3}$. הוכחה: $W=Sp\left\{ 1,0,0\right\}$, אם קיים אז $`\left[T\right]=\begin{bmatrix}\begin{array}{ccl}
  3 & 0 & 0\\
  0 & a & b\\
  0 & c & d
  \end{array}\end{bmatrix}`$ (כיוון שהמרחב הוא $T$ שמור) וגם הפולינום המינימלי הוא כמו המטריצה המקורית, לכן קיים עוד וקטור בת"ל עם ע"ע 3, ואז המטריצה לכסינה אבל זו סתירה (היא לא לכסינה כיוון שהר"ג של 3 הוא 1).
- דרך למצוא מכפלה פנימית: מכפלה פנימית היא מכפלת הקוארדינטות ביחס לבסיס. למצוא את ההצגה של וקטור $u_{1}=b_{1}v_{1}+b_{2}v_{2}$ כנוסחה של הבסיס הסטנדרטי ולהכפיל שני איברים כאלו כדי למצוא הצגה ישירה של המכפלה.
- נתונות שתי מטריצות נילפוטנטיות מסדר 3, $A,B$. המטריצה $A-3B^{2}$ היא גם נילפוטנטיות אם מעלים אותה בחזקת 6 (הכל מתאפס).
- $S^{\ast}\left(X\right)=\left(S\left(X\right)\right)^{\ast}$
