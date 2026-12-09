---
id: sub-to-20
title: חיסור: לוקחים מתוך
minutes: 7
aliases: ["c/add-sub-to-20/l/sub"]
---
# חיסור: לוקחים מתוך

**לחסר** פירושו לקחת. היו 8 עוגיות, ואכלנו 3. כמה נשארו?

```scene
type: blocks
steps:
  - text: יש לנו 8 קוביות.
    ones: 8
    label: "8"
  - text: לוקחים 3 קוביות. מסמנים אותן ב־X.
    ones: 8
    crossed: 3
    label: "8 − 3"
  - text: סופרים את מה שנשאר. נשארו 5.
    ones: 8
    crossed: 3
    label: "8 − 3 = 5"
```

## חיסור על ציר המספרים

בחיסור קופצים **שמאלה**.

```scene
type: number-line
range: [0, 20]
steps:
  - text: נחשב `14 - 6`. הצפרדע מתחילה ב־14.
    marker: 14
    points: [14]
  - text: מחסרים 6, ולכן קופצים 6 קפיצות שמאלה.
    marker: 8
    arrow: [14, 8]
    points: [14]
  - text: הגענו ל־8.
    marker: 8
    arrow: [14, 8]
    points: [14, 8]
    label: "14 − 6 = 8"
```

## בודקים בעזרת חיבור

חיסור וחיבור הם הפוכים. אם `14 - 6 = 8`, אז גם `8 + 6 = 14`. כך אפשר לבדוק כל תרגיל חיסור.

## בדקו את עצמכם

```game sub-to-20-check
```
