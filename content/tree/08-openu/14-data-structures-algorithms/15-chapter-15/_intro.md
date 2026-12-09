---
source: blearning/openu-cs/data-structures-algorithms/15-chapter-15/_index.md
---
- ‏$1=\Theta\left(n^{\frac{1}{\lg n}}\right)$: מתקיים $n^{\frac{1}{\lg n}}=n^{\frac{\lg 2}{\lg n}}=n^{\log_{n}2}=2$ וכמובן הקשר מתקיים.
- ‏$1=\Omega\left(\lg\lg^{\ast}n\right)$: אם נבחר $c_{0}=1$ אז הטענה מתקיים באופן טריוויאלי.
- ‏$\lg\lg^{\ast}n=\Omega\left(\lg^{\ast}n\right)$: נסמן $t=\lg^{\ast}n$ ונקבל $c\lg t\leq t$. מתקיים $\lim_{x\rightarrow\infty}\frac{x}{\lg x}=\infty$ ולכן הטענה נכונה.
- ‏$:\lg^{\ast}n=\Theta\left(\lg^{\ast}\lg n\right)$ ההפרש בערך מוחלט בין $\lg^{\ast}\lg n$ ל-$\lg^{\ast}n$ הוא אחד ולכן ניתן למצוא קבועים המקיימים את הקשר $\Theta\left(\right)$.
- ‏$\lg^{\ast}n=\Omega\left(2^{\lg^{\ast}n}\right)$: נסמן $t=\lg^{\ast}n$ ונקבל $c_{0}t\leq 2^{t}$, ועבור $c_{0}=1$ זו טענה נכונה.
- ‏$\ln\ln n=\Omega\left(\sqrt{\lg n}\right)$: אם נסמן $t=\ln n$ ונבצע מעבר בסיסים נקבל את הביטוי $f\left(x\right)=\frac{1}{\sqrt{\ln 2}}\sqrt{t}-c\ln t\geq 0$. עבור $4\leq n_{0},c_{0}=1$ פונקציה זו חיובית (ניתן להוכיח על ידי גזירה). ולכן הטענה נכונה.
- ‏$\sqrt{\lg n}=\Omega\left(\ln n\right)$: שקול לביטוי $\sqrt{\ln n}\left(\sqrt{\ln n}-\frac{c_{0}}{\sqrt{\ln 2}}\right)\geq 0$ והוא אמיתי עבור $4\leq n_{0},c_{0}=1$.
- ‏$\ln n=\Omega\left(\lg^{2}n\right)$: שקול לביטוי $\ln n\left(\frac{1}{\ln^{2}n}\ln n-c_{0}\right)\geq 0$ והוא אמיתי עבור $2\leq n_{0},c_{0}=1$.
- ‏$\ln n=\Omega\left(\lg^{2}n\right)$: $\lg^{2}n=\frac{\ln^{2}n}{\ln^{2}2}$ ולכן הקשר בין שתי פונקציות אלו הוא כמו הקשר בין $n$ ו-$n^{2}$.
- ‏$:\lg^{2}n=\Omega\left(2^{\sqrt{2\lg n}}\right)$ נסמן $m=\lg n$ ונקבל $c_{0}m^{4}\leq 2^{\sqrt{2}}2^{m}$ואמנם $\lim_{x\rightarrow\infty}\frac{a^{x}}{x^{k}}=\infty$ ולכן הטענה נכונה.
- ‏$2^{\sqrt{2\lg n}}=\Omega\left(\sqrt{2}^{\lg n}\right)$: קשר זה ניתן להביע בצורה $c_{0}\sqrt{2}^{\sqrt{8\lg n}}\leq\sqrt{2}^{\lg n}$ כלומר $c_{0}\leq\sqrt{2}^{\lg n-\sqrt{8\lg n}}$, וזה מתקיים עבור $c_{0}=1$ ו-$n_{0}=2$.
- ‏$\sqrt{2}^{\lg n}=\sqrt{n}:\sqrt{2}^{\lg n}=\Omega\left(n\right)$ - קשר זה טריוויאלי.
- ‏$2^{\lg n}=\Theta\left(n\right)$: $2^{\lg n}=n$ - קשר טריוויאלי.
- ‏$n=\Omega\left(n\lg n\right)$: מתקיים עבור $c_{0}=1$, $n_{0}=2$.
- חשוב:
  - ‏$n\lg n=\Theta\left(\lg n!\right)$: הקשר שצריך להוכיח הוא היחס בין $n^{n}$, $n!$
    - כיוון ראשון: כל איבר בעצרת קטן או שווה ל-$n$ ולכן $n!\leq n^{n}$.
    - כיוון שני: לפחות חצי מהאיברים גדולים או שווים ל-$\frac{1}{2}n$ ולכן $\left(\frac{1}{2}n\right)^{\frac{1}{2}n}\leq n!$, לכן $c_{1}n\lg n\leq\frac{1}{2}n\lg n-\frac{n}{2}=\frac{n}{2}\lg\frac{n}{2}\leq\lg\left(n!\right)$.
- ‏$n\lg n=\Omega\left(n^{2}\right)$: מתקיים עבור כל $c_{0}=1,n_{0}=2$.
- ‏$n^{2}=\Theta\left(4^{\lg n}\right)$: שתי הפונקציות שוות ולכן הקשר טריוויאלי.
- ‏$n^{2}=\Omega\left(n^{3}\right)$: נכון לפי שאלה 1.
- ‏$:n^{3}=\Omega\left(n^{\lg\lg n}\right)$ הביטוי בחזקה הימנית הוא פונקציה עולה ולכן קיימים אינסוף ערכי $n$ עבורם הביטוי הימני גדול מהביטוי השמאלי.
- ‏$:n^{\lg\lg n}=\Theta\left(\lg n^{\lg n}\right)$ אם נסמן $n=2^{m}$ נקבל בשני הביטויים $m^{m}$ ולכן הקשר מתקיים.
- ‏$\left(\frac{3}{2}\right)^{n}=\Omega\left(2^{n}\right),2^{n}=\Omega\left(n2^{n}\right)$: נכון עבור כל קבוע וכל $1\leq n$.
- ‏$n2^{n}=\Omega\left(e^{n}\right)$: בגלל החוק $\lim_{n\rightarrow\infty}\frac{a^{n}}{n^{k}}=\infty$ ניתן למצוא קבוע המקיים את הטענה.
- ‏$e^{n}=\Omega\left(n!\right)$: מתקיים לדוגמה עבור $10\leq n_{0},c_{0}=1$.
- ‏$n!=\Omega\left(\left(n+1\right)!\right)$: קשר זה הינו טריוויאלי עבור כל $n$ טבעי.
- ‏$\left(n+1\right)!=\Omega\left(2^{2^{n}}\right)$: מתקיים $\frac{\frac{\left(n+2\right)!}{2^{2^{n+1}}}}{\frac{\left(n+1\right)!}{2^{2^{n}}}}=\frac{n+2}{2^{2^{n+1}-2^{n}}}=\frac{n+2}{2^{2^{n}}}\rightarrow 0$ ולכן גם $\frac{\left(n+1\right)!}{2^{2^{n}}}$ שואפת ל-0 וקיים $c_{0}$ עבורו אי השיוויון נכון.
- ‏$2^{2^{n}}=\Omega\left(2^{2^{n+1}}\right)$: הקשר הוא $c_{0}2^{2^{n}}\leq 2^{2^{n+1}}$, כלומר $c_{0}\leq 2^{2^{n+1}-2^{n}}=2^{2^{n}}$, וזה מתקיים עבור $c_{0}=1,2\leq n_{0}$

($\ast$)

- ‏$\Theta\left(\lg n^{\lg a}\right)=\Theta\left(a^{\lg\lg n}\right)$. הוכחה:

$$
\left(\lg n\right)^{\lg a}=b\Rightarrow\lg a=\log_{\lg n}b=\frac{\lg b}{\lg\lg n}\Rightarrow\lg a\cdot\lg\lg n=\lg b\Rightarrow 2^{\lg a\cdot\lg\lg n}=a\cdot 2^{\lg\lg n}=2^{\lg b}=b{\color{gray}\overset{from\ start}{\overbrace{{=}}}}\left(\lg n\right)^{\lg a}
$$

($\ast$)

נמצא את היחס האסימפטוטי בין $\lg\left(n!\right)$ לבין $\left(\lg\lg n\right)!$:

נוכיח ש-$\left(\lg\lg n\right)!\leq\lg\left(n!\right)$ לכל $2\leq n$. נפעיל $\lg$ על שני הצדדים: $\lg\left(\left(\lg\lg n\right)!\right)\leq\lg\left(\lg\left(n!\right)\right)$.

$$
\lg\left(\left(\lg\lg n\right)!\right)=\lg\left(m!\right)=\Theta\left(\lg m^{m}\right)=\Theta\left(\lg\left(\left(\lg\lg n\right)^{\lg\lg n}\right)\right)
$$

$$
\lg\left(\lg\left(n!\right)\right)=\lg\left(\Theta\left(n\lg n\right)\right)=\Theta\left(\lg\left(n\lg n\right)\right)=\Theta\left(\lg n+\lg\lg n\right)=\Theta\left(\lg n\right)
$$

כלומר צריך להוכיח את יחס סדר הגודל בין $\lg n$ לבין $\lg\left(\left(\lg\lg n\right)^{\lg\lg n}\right)$. נסיר את ה$\lg$ ונקבל את הפונקציות $\lg\lg n^{\lg\lg n},n$. נסמן $n=2^{2^{r}}$ ונקבל את הפונקציות $r^{r},2^{2^{r}}$. הפונקציה השניה היא מסדר גודל גבוה יותר, לכן נקבל ש-$\left(\lg\lg n\right)!=O\left(\lg\left(n!\right)\right)$

דרך נוספת:

$$
\left(\lg\lg n\right)!,\lg n!\rightarrow\lg\left(\left(\lg\lg n\right)!\right),\lg\lg n!\rightarrow\lg\lg n\cdot\lg\lg\lg n,\lg n\rightarrow\lg\left(\lg\lg n\cdot\lg\lg\lg n\right),\lg\lg n\rightarrow\lg\lg\lg n\leq\lg\lg n
$$
