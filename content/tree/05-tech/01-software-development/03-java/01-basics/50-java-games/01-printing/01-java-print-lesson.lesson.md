---
id: java-print-lesson
title: שיעור: הדפסות
source: quizplay/java-basics/subjects/printing/lesson.json
---
# הדפסות ב-Java

## println ו-print

ההדפסה הבסיסית ב-Java:

```java
System.out.println("Hello");   // מדפיס ויורד שורה
System.out.print("A");          // מדפיס בלי לרדת שורה
System.out.print("B");
System.out.println();           // רק ירידת שורה
```

הפלט: `Hello`, ואז `AB` באותה שורה.

- **println**: מדפיס ואז יורד לשורה חדשה.
- **print**: מדפיס ונשאר באותה שורה.

## חיבור מחרוזות (שרשור)

הסימן `+` עושה שני דברים שונים: בין מספרים הוא **חיבור**, וכשאחד הצדדים מחרוזת הוא **שרשור** (הדבקה).

Java קוראת משמאל לימין:

```java
System.out.println(1 + 2 + "3");   // 33  : קודם 1+2=3, אחר כך "3"+"3"
System.out.println("1" + 2 + 3);   // 123 : "1"+2="12", אחר כך "12"+3
System.out.println("Sum: " + (2 + 3)); // Sum: 5 : הסוגריים קודם
```

**טיפ למבחן:** כשמדפיסים חישוב עם טקסט, שמים את החישוב בסוגריים.

## תווים מיוחדים

בתוך מחרוזת, לוכסן הפוך `\` פותח תו מיוחד:

- `\n`: שורה חדשה
- `\t`: טאב (רווח גדול)
- `\"`: גרשיים בתוך מחרוזת
- `\\`: לוכסן הפוך עצמו

```java
System.out.println("He said \"hi\"");  // He said "hi"
System.out.println("Line1\nLine2");      // שתי שורות
```

## תוספת: printf

printf מדפיס לפי תבנית. כל `%` הוא מקום שממלאים בערך:

- `%d`: מספר שלם (int)
- `%f`: מספר עשרוני. `%.2f` = שתי ספרות אחרי הנקודה (עם עיגול)
- `%s`: מחרוזת
- `%n`: ירידת שורה (printf לא יורד שורה לבד!)

```java
System.out.printf("%d + %d = %d%n", 2, 3, 5);  // 2 + 3 = 5
System.out.printf("%.2f%n", 3.14159);          // 3.14
System.out.printf("Name: %s%n", "Dana");       // Name: Dana
```
