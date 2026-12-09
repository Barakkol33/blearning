---
source: blearning/openu-cs/algorithms/05-chapter-05/_index.md
---
## משפט המאסטר

- תזכורת ממנמ"א - אם $T\left(n\right)=aT\left(\frac{n}{b}\right)+\Theta\left(n^{d}\log^{k}n\right)$ ו-$a=b^{d}$ אז $T\left(n\right)=\Theta\left(n^{\log_{b}a}\log^{k+1}n\right)$.

## האלגוריתם של קרטסובה

- למה אפשר להניח שמספר הביטים הוא חזקה של 2? - אפשר לרפד באפסים משמאל
- להוכיח שעבור אלגוריתם אי אפשר לחשב בזמן $O\left(n^{\lg3}\right)$ - להראות שיש שני כפלים שעבורם יש את אותן תת-המכפלות, לכן אין חד-חד ערכיות.
- בסעיף 5.2.5 - אלגוריתם קרטסובה כך שזמן הריצה מקיים $T\left(n\right)\leq3T\left(\frac{n}{2}\right)+O\left(n\right)$.

## זוג נקודות קרוב ביותר במישור

- האלגוריתם במילים פשוטות: מחלקים ל-2 צדדים לפי $x$, באופן רקורסיבי בודקים מרחק מינימלי (נסמן את המינימלי מבין הצדדים ב-$\delta$). כדי לפסול מצב של נקודה בחצי אחד והשנייה באחר, מורידים את הנקודות שרחוקות מ-$2\delta$ מהאמצע (רחוקות מדי), מסדרים לפי רכיב $y$ וסורקים, לכל נקודה בודקים 7 נקודות לפניה ובודקים מה המרחק המינימלי (למה נכון? - כי אפשר ליצור מלבן שרוחבו $2\delta$ ואורכו $\delta$ ולחלק אותו ל-8, אין מצב שיש שתי נקודות באותו מלבן אם המרחק קטן מ-$\delta$). לבסוף בודקים אם התקבל מינימום קטן מ-$\delta$.

## התמרת פורייה מהירה

- קונבולוציה
  - במילים פשוטות - לוקחים את הסדרה השנייה, הופכים אותה, ו"מריצים" אותה על גבי הסדרה הראשונה כך שבפעם הראשונה רק האיבר הראשון והאחרון מוכפלים ובהדרגה שאר המספרים גם "נכנסים".
  - משתמשים בו בעיבוד אותות עבור מערכות בעלות תכונת לינאריות ואי תלות בזמן.
- דיון
  - כפל פולינומים - מימוש טריוויאלי הוא $O\left(n^{2}\right)$.
  - האלגוריתם של קרטסובה לכפל פולינומים - מחלקים כל פולינום ל-2, משתמשים ב-3 פעולות כפל רקורסיביות במקום 4, סיבוכיות $O\left(n^{\lg3}\right)$
  - אפשר לייצג פולינום שמעלתו היא עד $n-1$ על ידי $n$ נקודות. אם נכפיל $2n-1$ נקודות של שני הפולינומים (ממעלה $n-1$) נוכל לשחזר את פולינום המכפלה שמעלתו $2n-1$. אמנם זה ייקח גם $O\left(n^{2}\right)$.
  - אם נצליח באופן רקורסיבי "לחלק" את הפולינום ל-2 כך שנצטרך לחשב בכל פעם פי 2 פחות נקודות - ננצח.
  - הפתרון - לחלק את הפולינום ל- $f\left(x\right)=f_{e}\left(x^{2}\right)+xf_{o}\left(x^{2}\right)$ להשתמש בשורשי היחידה שאם מעלים אותם בריבוע אז גודל הקבוצה קטן פי 2.
  - התמרת פוריה בדידה - למצוא עבור כל שורש יחידה את ערך הפונקציה בנקודה.
  - התמרת פורייה מהירה - מקבלים פולינום (סדרת מקדמים), ושורש יחידה, אם המעלה היא 0 אז מחזירים את $a_{0}$, מחלקים למקדמים זוגיים ואי זוגיים ומריצים את האלגוריתם רקורסיבית עם שורש היחידה בריבוע, מחשבים את הערך ב-$n$ נקודות על ידי הכפלת הערכים של שני החצים לפי הנוסחה, מחריזים את ערכי הפונקציה בנקודות.
- האלגוריתם במילים פשוטות - מוצאים $n$ נקודות לכל אחת מהפונקציות עם $FFT$, מכפילים, מחשבים את מקדמי הפולינום עם הפונקציה ההופכית $\frac{1}{2n}FFT\left(\cdot,\omega^{-1}\right)$.
  - הערה: האלגוריתם להכפלת פונקציות הוא בעצם ביצוע קונבולוציה מעגלית. אם מרפדים באפסים אז מקבלים קונבולוציה "ישירה" כי האפסים משתתפים בכפל של האיברים שעוברים בצורה מעגלית. מריצים $FFT$ עם $2n$ נקודות כאשר רק $n$ מתוכן נלקחו מהפולינומים והשאר 0.
- סיבוכיות - $O\left(n\lg n\right)$.
- כדי למצוא את ערך הנגזרת ה-$n$ית - אפשר לבצע קונבולוציה, כלומר להכפיל שתי סדרות באמצעות האלגוריתם להכפלת פולינומים (=קונבולוציה):

$$
GET\_DERIVATIVES\_VALUES\left(\left(a_{0},...,a_{n-1}\right),x_{0}\right)
$$

$$
g=\begin{cases} \frac{x_{0}^{i}}{i!} & i=0...n-1\\ 0 & i=n...2n-1 \end{cases}
$$

$$
h=\begin{cases} \left(n-1-i\right)!a_{n-1-i} & i=0...n-1\\ 0 & i=n...2n-1 \end{cases}
$$

$$
t=\left(FFT\left(g,\omega_{2n}\right)\cdot FFT\left(h,\omega_{2n}\right)\right)
$$

$$
return\ \frac{1}{2n}FFT\left(t,\omega_{2n}^{-1}\right)
$$

### דוגמה להרצת $FFT$

נריץ את אלגוריתם $FFT$ מסדר 4 על מקדמי הפולינום $p\left(x\right)=x^{3}+2x^{2}-3x-1$. נשים לב ש-$\omega_{4}=\cos\left(\frac{360}{4}\right)+i\sin\left(\frac{360}{4}\right)=i$

$$
FFT\left(\left(-1,-3,2,1\right),i\right)
$$

$$
\left(f_{e}\left(1\right),f_{e}\left(-1\right)\right)=FFT\left(\left(-1,2\right),-1\right)
$$

$$
\rightarrow\left(f_{e}\left(1\right)\right)=FFT\left(\left(1\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(1\right)
$$

$$
\ \ \ \ \left(f_{o}\left(-1\right)\right)=FFT\left(\left(2\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(2\right)
$$

$$
\ \ \ \ f\left(1\right)=f_{e}\left(1\right)+1\cdot f_{o}\left(1\right)=1
$$

$$
\ \ \ \ f\left(-1\right)=f_{e}\left(1\right)+\left(-1\right)\cdot f_{o}\left(1\right)=-3
$$

$$
\ \ \ \ return\ \left(1,-3\right)
$$

$$
\left(f_{o}\left(1\right),f_{o}\left(-1\right)\right)=FFT\left(\left(-3,1\right),-1\right)
$$

$$
\rightarrow\left(f_{e}\left(1\right)\right)=FFT\left(\left(-3\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(-3\right)
$$

$$
\ \ \ \ \left(f_{o}\left(-1\right)\right)=FFT\left(\left(1\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(1\right)
$$

$$
\ \ \ \ f\left(1\right)=f_{e}\left(1\right)+1\cdot f_{o}\left(1\right)=-2
$$

$$
\ \ \ \ f\left(-1\right)=f_{e}\left(1\right)+\left(-1\right)\cdot f_{o}\left(1\right)=-4
$$

$$
\ \ \ \ return\ \left(-2,-4\right)
$$

$$
f\left(1\right)=f_{e}\left(1\right)+1\cdot f_{o}\left(1\right)=-1
$$

$$
f\left(i\right)=f_{e}\left(-1\right)+i\cdot f_{o}\left(-1\right)=-3-4i
$$

$$
f\left(-1\right)=f_{e}\left(1\right)+-1\cdot f_{o}\left(1\right)=3
$$

$$
f\left(-i\right)=f_{e}\left(-1\right)+-i\cdot f_{o}\left(-1\right)=-3+4i
$$

$$
FFT\left(\left(2,0,-1,3\right),i\right)
$$

$$
\left(f_{e}\left(1\right),f_{e}\left(-1\right)\right)=FFT\left(\left(2,-1\right),-1\right)
$$

$$
\rightarrow\left(f_{e}\left(1\right)\right)=FFT\left(\left(2\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(2\right)
$$

$$
\ \ \ \ \left(f_{o}\left(-1\right)\right)=FFT\left(\left(-1\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(-1\right)
$$

$$
\ \ \ \ f\left(1\right)=f_{e}\left(1\right)+1\cdot f_{o}\left(1\right)=2-1=1
$$

$$
\ \ \ \ f\left(-1\right)=f_{e}\left(1\right)+\left(-1\right)\cdot f_{o}\left(1\right)=2+1=3
$$

$$
\ \ \ \ return\ \left(1,3\right)
$$

$$
\left(f_{o}\left(1\right),f_{o}\left(-1\right)\right)=FFT\left(\left(0,3\right),-1\right)
$$

$$
\rightarrow\left(f_{e}\left(1\right)\right)=FFT\left(\left(0\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(0\right)
$$

$$
\ \ \ \ \left(f_{o}\left(-1\right)\right)=FFT\left(\left(3\right),1\right)
$$

$$
\ \ \ \ \rightarrow return\ \left(3\right)
$$

$$
\ \ \ \ f\left(1\right)=f_{e}\left(1\right)+1\cdot f_{o}\left(1\right)=0+3=3
$$

$$
\ \ \ \ f\left(-1\right)=f_{e}\left(1\right)+\left(-1\right)\cdot f_{o}\left(1\right)=0-3=-3
$$

$$
\ \ \ \ return\ \left(3,-3\right)
$$

$$
(for\ w\ in\ [1,i,-1,-i]\ do\ f(w)=f_{e}(w^{2})+wf_{o}(w^{2}))
$$

$$
f\left(1\right)=f_{e}\left(1\right)+1\cdot f_{o}\left(1\right)=1+3=4
$$

$$
f\left(i\right)=f_{e}\left(-1\right)+i\cdot f_{o}\left(-1\right)=3+i(-3)=3-3i
$$

$$
f\left(-1\right)=f_{e}\left(1\right)+-1\cdot f_{o}\left(1\right)=1-3=-2
$$

$$
f\left(-i\right)=f_{e}\left(-1\right)+-i\cdot f_{o}\left(-1\right)=3+(-i)(-3)=3+3i
$$

$$
return\ \left(4,3-3i,-2,3+3i\right)
$$

## יישור מחרוזות בסיבוכיות מקום לינארית

- במילים פשוטות: בסעיף 4 הוצג אלגוריתם לחישוב מרחק בסיבוכיות מקום לינארית אבל לא את היישור עצמו. באלגוריתם הזה לחישוב היישור נבצע עוד חישובים כדי לחסוך במקום. מריצים אלגוריתם מרחק יישור עבור כל רישא וסייפא ובוחרים את שני החלקים כך שהעלות שלהם ביחד תהיה מינימלית, וכך למעשה מחלקים את המחרוזת רקורסיבית עד שמגיעים לאורך 1. בכל פעם מחזירים את הפירוק, כאשר לפני או אחרי המילה יכולים להתווסף מקפים.
