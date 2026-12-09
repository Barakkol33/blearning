---
source: blearning/openu-cs/linear-1/11-chapter-11/_index.md
---
## ($\ast$)

אם בקבוצה לא לכל איבר יש הופכי (לדוגמה המרחב $\left\{ \left(1,0\right)\right\}$) אז קבוצה יכולה להיות מרחב אבל לא שדה.

### ($\ast$)

נוכיח שמתקיים $\left(U\cap W_{1}\right)+\left(U\cap W_{2}\right)\subseteq U\cap\left(W_{1}+W_{2}\right)$.

נסתכל על וקטור כלשהו $v\in\left(U\cap W_{1}\right)+\left(U\cap W_{2}\right)$ ונסמן $v=v_{1}+v_{2}$ כך ש $v_{1}\in U\cap W_{1},v_{2}\in U\cap W_{2}$.

מכיוון שמתקיים $v_{1},v_{2}\in U$ ו-$U$ הוא מרחב לינארי אז, $v=v_{1}+v_{2}\in U$.

נתסכל על המרחב $W_{1}+W_{2}$. מרחב זה מוגדר כסכום של וקטור כלשהו מ-$W_{1}$ ווקטור כלשהו מ-$W_{2}$. מכיוון ש-$v_{1}\in W_{1}$ ו-$v_{2}\in W_{2}$ אז $v_{1}+v_{2}\in W_{1}+W_{2}$, כלומר $v\in W_{1}+W_{2}$.

משתי הטענות $v\in W_{1}+W_{2}$, $v\in U$ נובע ש $v\in U\cap\left(W_{1}+W_{2}\right)$. התחלנו מוקטור כלשהו מתוך $\left(U\cap W_{1}\right)+\left(U\cap W_{2}\right)$ והראינו שהוא שייך לקבוצה $U\cap\left(W_{1}+W_{2}\right)$.

### ($\ast$)

כדי למצוא בסיס ל$U\cap W$, אפשר להשוות איבר כללי של כל מרחב (בעצם אומר אילו איברים משותפים לשניהם), ולהעביר אגף, ואז לבדוק האם הוקטורים בת"ל באמצעות דירוג. הוקטורים המשותפים הם מרחב הפתרונות.

כדי למצוא בסיס ל$U+W$, אפשר לשים את כל איברי כל הבסיסים באותה מטריצה לדרג אותה.

### ($\ast$)

תהי $A$ מטריצה ריבועית מדרגה 1.

1 - נוכיח שמתקיים $A^{2}=tr\left(A\right)A$.

משמעות הנתון שדרגת המטריצה $A$ היא 1 היא שכל מרחב השורות של $A$ נפרש על ידי וקטור אחד, נסמן אותו ב-$u=\left(u_{1},u_{2}...,u_{n}\right)\in F^{n}$. מכיוון שהוא פורש את מרחב השורות של $A$, כל שורה היא פרופורציונית לוקטור $u$. כלומר המטריצה $A$ היא מהצורה $\left[A\right]_{ij}=\left[\lambda_{i}u\right]=\lambda_{i}u_{j}$ עבור $1\leq i,j\leq n$.

נסתכל על המכפלה $tr\left(A\right)A$ $\left(1\leq i,j\leq n\right)$:

$$
tr\left(A\right)A=\sum_{i=1}^{n}a_{ii}\cdot\left[A\right]_{ij}=\sum_{i=1}^{n}a_{ii}\cdot\left(\lambda_{i}u_{j}\right)
$$

נסתכל על המכפלה $A^{2}$ $\left(1\leq i,j\leq n\right)$:

$$
A^{2}=\left[A\cdot A\right]_{ij}=\sum_{k=1}^{n}a_{ik}a_{kj}=\sum_{k=1}^{n}\lambda_{i}u_{k}\cdot\lambda_{k}u_{j}{\color{gray}\overset{}{\overbrace{{=}}}}\sum_{k=1}^{n}\lambda_{k}u_{k}\cdot\left(\lambda_{i}u_{j}\right){\color{gray}=}\sum_{k=1}^{n}a_{kk}\cdot\left(\lambda_{i}u_{j}\right)
$$

2 - נוכיח שמתקיים $A^{k}=\left(tr\left(A\right)\right)^{k-1}A$ לכל $k$ טבעי, $k\geq 1$.

נעשה זאת באינדוקציה על $k$. עבור $k=1$ מתקיים $A^{1}=1\cdot A=\left(tr\left(A\right)\right)^{0}A$.

נניח שהטענה נכונה עבור $k$ ונוכיח שהיא נכונה עבור $k+1$:

$$
A^{k+1}=A^{k}A=\left(\left(tr\left(A\right)\right)^{k-1}A\right)\cdot A=\left(tr\left(A\right)\right)^{k-1}A^{2}=\left(tr\left(A\right)\right)^{k-1}\cdot tr\left(A\right)\cdot A=tr\left(A\right)^{k}A
$$

### ($\ast$)

נוכיח ש-$\sin x,\cos x$ הם איברים בלתי תלויים לינארית במרחב $V$.

כדי לעשות זאת נראה שהפתרון היחיד של המשוואה $\lambda_{1}\sin x+\lambda_{2}\cos x=\boldsymbol{0}$ כאשר $\lambda_{1},\lambda_{2}\in\mathbb{R}$ הוא הפתרון הטריוויאלי (ו-$\boldsymbol{0}$ היא פונקציית האפס).

נניח שמתקיים $\lambda_{1}=0$ או $\lambda_{2}=0$. אם כך, במשוואה יש רק וקטור אחד ולכן הוא בלתי תלוי לינארית.

כעת נניח שמתקיים $\lambda_{1}\neq 0$ וגם $\lambda_{2}\neq 0$:

$$
\lambda_{1}\sin x+\lambda_{2}\cos x=\boldsymbol{0}
$$

$$
\lambda_{1}\sin x=-\lambda_{2}\cos x
$$

$$
\lambda_{1}^{2}\sin^{2}x=\lambda_{2}^{2}\cos^{2}x
$$

ידוע שמתקיים $\sin^{2}x+\cos^{2}x=1$ ולכן:

$$
\lambda_{1}^{2}\sin^{2}x=\lambda_{2}^{2}\left(1-\sin^{2}x\right)=\lambda_{2}^{2}-\lambda_{2}^{2}\sin^{2}x
$$

$$
\sin x=\pm\sqrt{\frac{\lambda_{2}^{2}}{\lambda_{1}^{2}+\lambda_{2}^{2}}}
$$

אמנם, ידוע כי $\sin x$ היא אינה פונקציה קבועה, ולכן הגענו לסתירה.

אם כך, הוכחנו ש-$\sin x,\cos x$ הם איברים בלתי תלויים לינארית במרחב $V$.

### ($\ast$)

ממן 2 מ2023א מתרגל טענות טובות שקשורות למרחבים.
