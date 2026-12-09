---
source: blearning/openu-cs/data-structures-algorithms/16-chapter-16/_index.md
---
## ($\ast$)

$$
T\left(n\right)=5T\left(\frac{n}{5}\right)+\frac{n}{\lg n}
$$

נשתמש בשיטת עץ הרקורסיה: כל רמה $i$ בעץ מתפצלת ל-5 ולכן יש $5^{i}$ צמתים בכל רמה. הערך של כל צומת הוא $\frac{\frac{n}{5^{i}}}{\lg\frac{n}{5^{i}}}$. ברמה של העלים ערך כל עלה הוא 1 ולכן הרמה האחרונה היא $\log_{5}n$. לכן הפונקציה היא

$$
T\left(n\right)=\sum_{i=0}^{\log_{5}n}5^{i}\cdot\frac{\frac{n}{5^{i}}}{\lg\frac{n}{5^{i}}}=n\sum_{i=0}^{\frac{\lg n}{\lg 5}}\frac{1}{\lg n-\lg 5^{i}}=n\sum_{i=0}^{\frac{\lg n}{\lg 5}}\frac{1}{\lg n-i\lg 5}=\frac{n}{\lg 5}\sum_{i=0}^{\frac{\lg n}{\lg 5}}\frac{1}{\frac{\lg n}{\lg 5}-i}{\color{gray}\overset{\text{היפוך סדר המחוברים}}{\overbrace{{=}}}}\frac{n}{\lg 5}\sum_{i=0}^{\frac{\lg n}{\lg 5}}\frac{1}{i}{\color{gray}\overset{\text{משפט א.7}}{\overbrace{{=}}}}\frac{n}{\lg 5}\lg\frac{\lg n}{\lg 5}=\Theta\left(n\lg\lg n\right)
$$

## ($\ast$)

$$
T\left(n\right)=T\left(\frac{n}{2}\right)+T\left(\frac{n}{4}\right)+T\left(\frac{n}{8}\right)+n
$$

נשתמש בשיטת עץ הרקורסיה: כל צומץ בעץ הוא מהצורה $\frac{n}{2^{a}4^{b}8^{c}}$ כאשר $a+b+c=i$. הסכום של כל הצמתים באותה הרמה הוא

$$
\sum_{a+b+c=i}\frac{n}{2^{a}4^{b}8^{c}}=n\sum_{a+b+c=i}\left(\frac{1}{2}\right)^{a}\left(\frac{1}{4}\right)^{b}\left(\frac{1}{8}\right)^{c}=\left(\frac{1}{2}+\frac{1}{4}+\frac{1}{8}\right)^{r}=n\left(\frac{7}{8}\right)^{r}
$$

והפונקציה היא הסכום של כל הרמות:

$$
T\left(n\right)=\sum_{i=0}^{\lg n}n\left(\frac{7}{8}\right)^{i}=n\sum_{i=0}^{\lg n}\left(\frac{7}{8}\right)^{i}=n\cdot\frac{1}{1-\frac{7}{8}}=8n=\Theta\left(n\right)
$$
