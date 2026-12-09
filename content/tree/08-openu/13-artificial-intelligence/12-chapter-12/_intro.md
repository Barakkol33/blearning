---
source: blearning/openu-cs/artificial-intelligence/12-chapter-12/_index.md
---
<div dir="rtl">

| נושא | נוסחה |
| --- | --- |
| A\* | $f(n) = g(n) + h(n)$ |
| קבילות | $h(n) \le h^*(n)$ |
| עקביות | $h(n) \le c(n,a,n') + h(n')$ |
| Best-first / Greedy / UCS | $f = h$ (חמדני), $f = g$ (UCS) |
| חיפוש מקומי (סכום) | $f(s) = \sum_i \lvert \text{actual}_i - \text{target}_i \rvert$ |
| מינימקס | $\max$ בתור MAX, $\min$ בתור MIN |
| גיזום | MAX: $v \ge \beta$ ← גוזמים. MIN: $v \le \alpha$ ← גוזמים |
| בייס | $P(A \mid B) = P(B \mid A)P(A) / P(B)$ |
| רשת בייסיאנית | $P(x_1..x_n) = \prod_i P(x_i \mid \text{parents}(X_i))$ |
| גודל CPT | $k^{\#parents} \cdot (k-1)$ |
| Bellman (VI) | $U_{i+1}(s) = \max_a \sum_{s'} P(s' \mid s,a)[R(s,a,s') + \gamma U_i(s')]$ |
| אנטרופיה | $B(q) = -(q\log_2 q + (1-q)\log_2(1-q))$ |
| שארית | $Rem(A) = \sum_k \frac{p_k+n_k}{p+n} B\left(\frac{p_k}{p_k+n_k}\right)$ |
| רווח מידע | $Gain(A) = B\left(\frac{p}{p+n}\right) - Rem(A)$ |
| ספירה | $n!$, $\binom{n}{k} = \frac{n!}{k!(n-k)!}$, $\binom{n}{2} = \frac{n(n-1)}{2}$ |

</div>
