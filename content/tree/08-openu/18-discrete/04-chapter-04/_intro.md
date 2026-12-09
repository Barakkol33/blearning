---
source: blearning/openu-cs/discrete/04-chapter-04/_index.md
---
- שאלה 6
  - אם $C_{1}\subseteq C_{2}$ אז $f\left[C_{1}\right]\subseteq f\left[C_{2}\right]$
  - אם $D_{1}\subseteq D_{2}$ אז $f^{-1}\left[D_{1}\right]\subseteq f^{-1}\left[D_{2}\right]$
  - $f\left[C_{1}\cup C_{2}\right]=f\left[C_{1}\right]\cup f\left[C_{2}\right]$
  - $f\left[C_{1}\cap C_{2}\right]\subseteq f\left[C_{1}\right]\cap f\left[C_{2}\right]$
  - $f^{-1}\left[D_{1}\cup D_{2}\right]=f^{-1}\left[D_{1}\right]\cup f^{-1}\left[D_{2}\right]$
  - $f^{-1}\left[D_{1}\cap D_{2}\right]=f^{-1}\left[D_{1}\right]\cap f^{-1}\left[D_{2}\right]$
- שאלה 7 -
  - $f\left[C^{c}\right]\neq\left(f\left[C\right]\right)^{c}$
  - $f^{-1}\left[D^{c}\right]=\left(f^{-1}\left[D\right]\right)^{c}$
  - $f\left[C_{1}\backslash C_{2}\right]\neq f\left[C_{1}\right]\backslash f\left[C_{2}\right]$
  - $f^{-1}\left[D_{1}\backslash D_{2}\right]=f\left[D_{1}\right]\backslash f\left[D_{2}\right]$
- שאלה 14 - פונקציה היא חד-חד ערכית אם ורק אם לכל $C,D$ מתקיים $f\left[C\cap D\right]=f\left[C\right]\cap f\left[D\right]$.
- שאלה 15 - $f$ חד חד ערכית אם ורק אם לכל $C,D$ מתקיים $f\left[C\backslash D\right]=f\left[C\right]\backslash f\left[D\right]$.
- שאלה 16 -
  - $C\subseteq f^{-1}\left[f\left[C\right]\right]$
  - $f\left[f^{-1}\left[D\right]\right]\subseteq D$
  - אם $f$ חד חד ערכית אז $C=f^{-1}\left[f\left[C\right]\right]$
  - אם $f$ על אז $f\left[f^{-1}\left[D\right]\right]=D$
- שאלה 17 -
  - אם $A$ סופית ולא ריקה ו-$B$ אינסופית או שהיא סופית ויש לא לא פחות איברים אז יש פונקציה חד חד ערכית $A\rightarrow B$ ופונקציה על $B\rightarrow A$.
  - אם $A$ ו-${B}$ סופיות בעלות אותו מספר איברים אזי קיימת פונקציה חד חד ערכית מ-$A$ על $B$.
- שאלה 37 -
  - ‏$f$ מצטמצמת משמאל אם ורק אם היא חד ערכית.
  - ‏$f$ מצטמצמת מימין אם ורק אם היא על.
- שאלה 38 -
  - אם $fg=I$ אז $f$ על ו-$g$ חד חד ערכית
  - אם $fg=I$ ו-$f$ חד חד ערכית אז שתיהן הפיכות, ואם $g$ על אז שתיהן הפיכות.

## ֹׂטענות עזר

### ($\ast$)

‏$f$ היא פונקציה חד-חד ערכית אם ורק אם לכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f\left[A\right]\neq f\left[B\right]$.

כיוון ראשון: נניח שלכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f\left[A\right]\neq f\left[B\right]$ ונוכיח בשלילה ש-$f$ חד-חד ערכית. נניח ש-$f$ לא חד-חד ערכית ונגיע לסתירה. אם כך, קיימים שני ערכים $a,b\in\mathbb{N},a\neq b$ עבורם $f\left(a\right)=f\left(b\right)$. נסתכל על הקבוצה $A=\mathbb{N}\backslash\left\{ a\right\}$. קבוצה זו מכילה את כל המספרים הטבעיים חוץ מ-$a$. התמונה שלה $f\left[A\right]$, מכילה את התמונות של כל המספרים הטבעיים חוץ מ-$f\left(a\right)$, כולל $f\left(b\right)$. מכיוון ש-$f\left(a\right)=f\left(b\right)$, היא מכילה גם את $f\left(a\right)$ כלומר את התמונה של כל המספרים הטבעיים. קיבלנו ש$f\left[A\right]=f\left[\mathbb{N}\right]$ למרות ש-$A\neq\mathbb{N}$, סתירה. לכן $f$ חד-חד ערכית.

כיוון שני: נניח ש-$f$ חד-חד ערכית ונוכיח בשלילה שלכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f\left[A\right]\neq f\left[B\right]$ . נניח שקיימות שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ שעבורן $f\left[A\right]=f\left[B\right]$. מכיוון ש-$A\neq B$ אז קיים איבר שנמצא באחת מהן ולא נמצא בשניה. בלי הגבלת הכלליות, נניח שקיים $a\in A,a\notin B$. מפני ש-$f$ חד-חד ערכית, אין ערך $x\in\mathbb{N},x\neq a$ עבורו $f\left(x\right)=f\left(a\right)$. נסיק ש-$f\left(a\right)\in f\left[A\right],f\left(a\right)\notin f\left[B\right]$. אבל, לפי ההנחה שלנו מתקיים $f\left[A\right]=f\left[B\right]$, כלומר יש בשתיהן את אותן האיברים, סתירה. לכן לכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f\left[A\right]\neq f\left[B\right]$.

### ($\ast$)

‏$f$ היא פונקציה על אם ורק אם לכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f^{-1}\left[A\right]\neq f^{-1}\left[B\right]$.

כיוון ראשון: נניח ש-$f$ היא פונקציה על ונוכיח שלכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f^{-1}\left[A\right]\neq f^{-1}\left[B\right]$. נוכיח בשלילה - נניח שקיימות שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ שעבורן $f^{-1}\left[A\right]=f^{-1}\left[B\right]$. אם כך, קיים $a'\in A,a'\notin B$. מכיוון ש-$f$ היא פונקציית על אז קיים $a\in\mathbb{N}$ כך ש-$f\left(a\right)=a'$. לפי הנחת השלילה נקבל ש- $a\in f^{-1}\left[B\right]$, כלומר $f\left(a\right)=a'\in B$, סתירה. לכן ההנחה הייתה שגויה והוכחנו את הכיוון הראשון.

כיוון שני: נניח שלכל שתי קבוצות אינסופיות שונות $A,B\subseteq\mathbb{N}$ מתקיים $f^{-1}\left[A\right]\neq f^{-1}\left[B\right]$ ונוכיח ש-$f$ היא פונקציה על. נוכיח בשלילה - נניח ש-$f$ היא לא פונקציית על ונגיע לסתירה. לפי ההנחה, קיים $a'\in\mathbb{N}$ כך שלא קיים $a\in\mathbb{N}$ עבורו $f\left(a\right)=a'$, כלומר $f^{-1}\left[\left\{ a'\right\} \right]=\phi$. נשים לב שמתקיים:

$$
f^{-1}\left[\mathbb{N}\right]{\color{gray}\overset{\text{איחוד קבוצות}}{\overbrace{{=}}}}f^{-1}\left[\left\{ a'\right\} \cup\left\{ \mathbb{N}\backslash\left\{ a'\right\} \right\} \right]{\color{gray}\overset{\text{שאלה 6ה בפרק 3}}{\overbrace{{=}}}}f^{-1}\left[\left\{ a'\right\} \right]\cup f^{-1}\left[\mathbb{N}\backslash\left\{ a'\right\} \right]=\phi\cup f^{-1}\left[\mathbb{N}\backslash\left\{ a'\right\} \right]=f^{-1}\left[\mathbb{N}\backslash\left\{ a'\right\} \right]
$$

קיבלנו שתי קבוצות אינסופיות שונות שעבורן קבוצות המקורות שווה, סתירה. נסיק ש-$f$ היא על.

### ($\ast$)

‏$X_{A}^{-1}\left[\left\{ 1\right\} \right]\backslash X_{B}^{-1}\left[\left\{ 0\right\} \right]=A\backslash B$ ($X$ פונקציה אופיינית)

($\ast$)
