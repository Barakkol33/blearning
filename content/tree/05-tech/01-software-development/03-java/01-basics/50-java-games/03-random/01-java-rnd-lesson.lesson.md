---
id: java-rnd-lesson
title: שיעור: מספרים אקראיים
source: quizplay/java-basics/subjects/random/lesson.json
---
# מספרים אקראיים

## המחלקה Random

```java
import java.util.Random;   // בראש הקובץ!

Random rnd = new Random();
int a = rnd.nextInt(10);        // 0 עד 9
int dice = rnd.nextInt(6) + 1;  // 1 עד 6
double d = rnd.nextDouble();    // 0.0 עד 1.0 (לא כולל)
boolean b = rnd.nextBoolean();  // true או false
```

 `rnd.nextInt(n)` נותן **0 עד n-1**. אותה נוסחה: `rnd.nextInt(max - min + 1) + min`.

## דרך נוספת: Math.random()

`Math.random()` מחזיר **double** אקראי מ-`0.0` (כולל) עד `1.0` (**לא כולל**): למשל `0.7314...`.

כדי לקבל מספר שלם בטווח, מכפילים, ממירים ל-int ומזיזים:

```java
(int) (Math.random() * 6)        // 0 עד 5
(int) (Math.random() * 6) + 1    // 1 עד 6 (קוביה)
```

**מלכודת:** `(int) Math.random() * 6` הוא **תמיד 0**! ההמרה נצמדת ל-`Math.random()` (שהוא תמיד פחות מ-1, אז נחתך ל-0), ורק אז הכפל.

## הנוסחה לכל טווח

מספר שלם אקראי בין **min** ל-**max** (כולל שניהם):

```java
(int) (Math.random() * (max - min + 1)) + min
```

- `max - min + 1` = כמה ערכים יש בטווח
- `+ min` = מאיפה מתחילים

דוגמה: בין 20 ל-30 יש 11 ערכים: `(int) (Math.random() * 11) + 20`
