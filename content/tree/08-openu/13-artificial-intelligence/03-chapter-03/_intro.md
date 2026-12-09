---
source: blearning/openu-cs/artificial-intelligence/03-chapter-03/_index.md
---
### במילים פשוטות

אלגוריתמים שלא יודעים כלום על המטרה חוץ מ"להגיע אליה". הם שונים רק ב**סדר** שבו הם מפתחים צמתים: מי שנמצא הכי קרוב לשורש (BFS), מי שהכי זול להגיע אליו (UCS), או מי שהכי עמוק (DFS). **החזית (frontier)** היא קבוצת הצמתים שנוצרו ועוד לא פותחו, ומבנה הנתונים שלה קובע את האלגוריתם.

**הגדרות:**

- **עץ חיפוש** - השורש הוא המצב ההתחלתי, וכל קשת היא פעולה. **פיתוח צומת** הוא יצירת כל הצמתים העוקבים לו.
- **חיפוש עץ מול חיפוש גרף** - חיפוש גרף שומר קבוצה של מצבים שכבר פותחו (explored set) ולא מפתח אותם שוב. חיפוש עץ לא שומר, ולכן יכול להיכנס ללולאה.
- **שלמות** - מובטח למצוא פתרון אם יש. **אופטימליות** - מובטח למצוא את הזול ביותר.
- ‏b - מקדם סיעוף, d - עומק הפתרון הרדוד ביותר, m - העומק המקסימלי, $C^*$ - מחיר הפתרון האופטימלי, ε - מחיר צעד מינימלי.

<div dir="rtl">

| אלגוריתם | החזית | מבחן מטרה | שלם? | אופטימלי? | זמן / מקום |
| --- | --- | --- | --- | --- | --- |
| BFS | תור FIFO | ביצירה | כן (b סופי) | כן, אם כל הצעדים באותו מחיר | $O(b^d)$ / $O(b^d)$ - המקום הוא הבעיה |
| UCS (מונחה מחיר, Dijkstra) | תור קדימויות לפי $g(n)$ | **בפיתוח** | כן (מחיר ≥ ε > 0) | כן | $O(b^{1+\lfloor C^*/\varepsilon\rfloor})$ |
| DFS | מחסנית (LIFO) / רקורסיה | ביצירה | גרף סופי - כן. עץ - **לא** (לולאות) | לא | $O(b^m)$ / $O(bm)$ |
| DLS (מוגבל עומק l) | מחסנית | | לא (אם $l < d$) | לא | $O(b^l)$ / $O(bl)$ |
| IDS (העמקה הדרגתית) | DLS עם l = 0, 1, 2, ... | | כן | כן (מחיר אחיד) | $O(b^d)$ / $O(bd)$ |
| דו-כיווני | שני BFS, מההתחלה ומהמטרה | נפגשים | כן | כן (מחיר אחיד) | $O(b^{d/2})$ - כי $b^{d/2} + b^{d/2} \ll b^d$ |

</div>

**פסאודו-קוד:**

כל אלגוריתמי החיפוש הם אותה לולאה, וההבדל הוא רק **באיזה סדר מוציאים צמתים מהחזית**:

```text
generic_search(problem, priority):          # priority decides who leaves the frontier first
    start = Node(problem.initial, parent=None, action=None, g=0)
    frontier = PriorityQueue([start], key=priority)
    best_g = {problem.initial: 0}           # cheapest cost found so far to each state
    while frontier is not empty:
        node = frontier.pop()               # lowest priority value first
        if problem.is_goal(node.state):
            return path_to(node)
        for action in problem.actions(node.state):
            s2 = problem.result(node.state, action)
            g2 = node.g + problem.cost(node.state, action, s2)
            if s2 not in best_g or g2 < best_g[s2]:
                best_g[s2] = g2
                frontier.push(Node(s2, node, action, g2))
    return FAILURE
```

‏UCS = ‏`priority = g`. ‏A\* = ‏`priority = g + h`. חמדני = ‏`priority = h`.

```text
bfs(problem):                               # FIFO queue, goal test when a node is GENERATED
    if problem.is_goal(problem.initial): return [problem.initial]
    frontier = Queue([Node(problem.initial)])
    seen = {problem.initial}
    while frontier is not empty:
        node = frontier.pop_front()
        for action in problem.actions(node.state):
            s2 = problem.result(node.state, action)
            child = Node(s2, node, action)
            if problem.is_goal(s2): return path_to(child)
            if s2 not in seen:
                seen.add(s2)
                frontier.push_back(child)
    return FAILURE

depth_limited(problem, node, limit):        # DFS that stops at depth `limit`
    if problem.is_goal(node.state): return path_to(node)
    if limit == 0: return CUTOFF
    cut = False
    for action in problem.actions(node.state):
        child = Node(problem.result(node.state, action), node, action)
        r = depth_limited(problem, child, limit - 1)
        if r == CUTOFF: cut = True
        elif r != FAILURE: return r
    return CUTOFF if cut else FAILURE

ids(problem):                               # iterative deepening: limit = 0, 1, 2, ...
    for limit in 0, 1, 2, ...:
        r = depth_limited(problem, Node(problem.initial), limit)
        if r != CUTOFF: return r
```

**מתכון - איזה אלגוריתם לבחור? (שאלה חוזרת)**

1. כל הצעדים באותו מחיר ← **BFS** (או IDS אם הזיכרון מוגבל).
2. מחירים שונים ← **UCS**.
3. יש יוריסטיקה קבילה ← **A\***.
4. עומק גדול מאוד וזיכרון מוגבל ← IDS / DFS.

**מתכון - ציור עץ חיפוש לעומק k:**

1. מסדרים את הפעולות בסדר קבוע (השאלה תמיד אומרת להפעיל "בסדר שיטתי").
2. מכל צומת מפעילים רק פעולות **חוקיות**. אם השאלה מבקשת, מדלגים על **חזרה מיידית** (הלוך-חזור) ועל **מצבים שכבר הגענו אליהם** (בעלות קטנה או שווה).
3. על כל קשת כותבים את הפעולה ואת המחיר. בכל צומת כותבים את המצב (ואת g אם צריך).

**דוגמה פתורה - כדים 4 ו-3 ליטר, עלות = כמות המים שזזה** ([[exams|2024ב א1]]). המחירים לא אחידים, ולכן UCS עם תור קדימויות. העץ לעומק 3:

```text
(0,0)
├── fill4 (4) → (4,0)
│   ├── pour4→3 (3) → (1,3) ── empty3 (3) → (1,0)
│   └── fill3 (3) → (4,3)
└── fill3 (3) → (0,3) ── pour3→4 (3) → (3,0) ── fill3 (3) → (3,3)
```

**דפוסי מבחן ומלכודות:**

- ‏**UCS מול BFS:** ב-UCS מבחן המטרה מתבצע **כשמפתחים** צומת, לא כשיוצרים אותו. הצומת הראשון שמגיע למטרה לא בהכרח הזול ביותר. בנוסף, אם נמצא מסלול זול יותר לצומת שכבר בחזית - מעדכנים אותו. אם כל המחירים שווים, UCS זהה ל-BFS, חוץ מזה ש-BFS עוצר כבר כשהמטרה **נוצרת**.
- ‏**DFS בחיפוש עץ עם סדר קבוע** יכול להיתקע בלולאה אינסופית (בגשר ופנס: אדם 1 הולך וחוזר לנצח). זו בדיוק הסיבה ש-DFS על עץ אינו שלם.
- ‏**DFS בלי הלוך-חזור** מוצא פתרון, אבל לא בהכרח אופטימלי (15 במקום 13 בגשר ופנס).
- **הצומת הראשון ש-UCS מפתח** אחרי השורש הוא העוקב עם g מינימלי (בשאלת מרוץ הלפיד: רץ 1 לבד, g = 1).
- חסרונות החיפוש חסר הידע: לא מנצל את מבנה הבעיה, ולא מסתכל על המטרה, ולכן לא יעיל.

---
