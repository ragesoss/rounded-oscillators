# What a finite history determines

Let $f(b)=\lfloor 3b/2\rfloor$ and $T(a,b)=(b,f(b)-a)$. Given $(b,c)$ we recover $a=f(b)-c$. A forward orbit confined to a finite box must repeat, and invertibility takes that repeat back to the start. The following arguments concern only these cycles. They require no global periodicity assumption.

## Exact counts

Each starting phase is a separate start. $K$ counts distinct infinite sign sequences, with the initial phase fixed. $D$ counts matching signs **before** the first difference, so $D+1$ signs suffice for prediction. $P$ is the minimum number of parity readings that identify every start. $W$ is the largest energy range on a single cycle, defined below.

| $R$ | Starts | $K$ | $D$ | $P$ | $W$ |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 19 | 19 | 12 | 6 | 10 |
| 8 | 132 | 106 | 30 | 8 | 40 |
| 16 | 532 | 332 | 82 | 10 | 98 |
| 32 | 2027 | 1246 | 186 | 12 | 283 |
| 64 | 8417 | 3792 | 377 | 14 | 1309 |
| 128 | 33420 | 16824 | 864 | 16 | 4240 |
| 256 | 133753 | 73950 | 1490 | 18 | 18690 |

For a small example, iterate $(0,1)$ and $(2,3)$. The repeating sign blocks are `++++----` and `++++----+`, where `+` includes zero. Their first 12 bits agree. Tick 12 gives −1 and 0.

## How can the search stop?

Partition the starts by their first $k$ signs. A length-$(k+1)$ word consists of the first sign and the length-$k$ word of the successor. If one refinement makes no split, the same is true at the next step and hence forever. Both signs occur already at length one, at the fixed points $(0,0)$ and $(-1,-1)$. Every step through length $D+1$ adds a class, so $D\le K-2$.

[The script](check.py) deletes immediate exits and then their predecessors until only cycles remain. It reads a cyclic window from every phase, storing each word as an integer. Words with a common prefix form a contiguous block in sorted order. For two distinct words of width $k$, the matching prefix has length $k$ minus the bit length of their XOR.

For signs, the script doubles the window width until dropping the last bit merges no distinct words. This tests **two consecutive lengths** regardless of the doubling. The partition argument now certifies that the count and longest finite agreement are exact.

## Why parity is fast

Choose $m$ with $2^m>2R$. If two starts agree in parity for $2m$ ticks, the differences $d_n$ are even. The rounding errors cancel, so at interior ticks

$$
3d_n=2(d_{n-1}+d_{n+1}).
$$

If the differences on an interval are divisible by $2^j$, those in its interior are divisible by $2^{j+1}$ since 3 is odd. Trim both ends $m-1$ times. The central two differences are divisible by $2^m$ and have magnitude at most $2R$. They vanish. Invert the map to recover the initial pair.

This gives a sufficient window of 18 at radius 128. Sorting the parity words of that length gives the exact minimum of 16. The starts $(-128,-105)$ and $(54,75)$ produce `0100000010110010` and `0100000010110011`.

## One possible route for signs

Define

$$
E(a,b)=4a^2-6ab+4b^2+a+b,\qquad
W(R)=\max_C\left(\max_C E-\min_C E\right),
$$

where the outer maximum ranges over individual confined cycles. Two useful bounds are

$$
D(R)\le \frac{\pi}{\sqrt7}W(R)+O(R),
\qquad
\limsup_{R\to\infty}\frac{D(R)}{R^2}\le\frac{\pi\sqrt7}{8}.
$$

**Pair the reports.** Take two cycles witnessing $D$ and include their reflections under $J(a,b)=(-1-a,-1-b)$. Call this union $U$. Some reflected points may lie outside the original box. The identity $f(-1-b)=-2-f(b)$ gives $TJ=JT$. Reflection preserves $E$ and complements every sign bit, even at zero. Thus when a prefix class splits, so does its distinct complement. Starting with two classes, we get $2(D+1)\le |U|$.

**Count points in rings.** Put $A=a+1/2$, $B=b+1/2$, $\lambda=(3+i\sqrt7)/4$ and $z=2(B-\lambda A)$. Then $|z|^2=E+1/2$ and the absolute area scale is $\sqrt7$. A ring $u\le |z|\le v$ with $v=O(R)$ contains at most

$$
\frac{\pi}{\sqrt7}(v^2-u^2)+O(R)
$$

lattice points. Indeed, unit squares centred on these points have disjoint interiors and change the radius by at most a constant. Two rings suffice to cover $U$, each with $v^2-u^2\le W(R)$. Dividing their total count by two proves the first bound.

**Fit all the points in one disc.** A step sends $z$ to $\bar\lambda z+(-1)^b/2$. The rotation angle is irrational in turns since otherwise $\lambda+\bar\lambda=3/2$ would be a rational algebraic integer. For any fixed $0<\delta<\pi/2$, density of the rotation and compactness give a finite $N(\delta)$ such that some one of the first $N+1$ ideal rotations of any point comes within angle $\delta$ of the imaginary axis. The error after $j$ steps is at most $j/2$. Every point in $U$ has $|\operatorname{Im} z|\le (\sqrt7/2)(R+1/2)$. Consequently

$$
|z|\cos\delta\le (\sqrt7/2)(R+1/2)+N(\delta)/2.
$$

Count this disc once, use $2(D+1)\le |U|$, let $R$ tend to infinity and then let $\delta$ tend to zero. This proves the second bound. The exponent is still two.

**The gap.** For $c=f(b)-a$, subtraction gives

$$
E(b,c)-E(a,b)=(c-a)[4(c+a)-6b+1]=(-1)^b(c-a).
$$

These increments sum to zero over a full cycle. Can their sum over **any part** of a confined cycle be bounded uniformly by $o(R^2)$? That would give $W(R)=o(R^2)$ and settle the question. A large excursion by itself would leave the sign question open.

## Related work

- [Vivaldi, *The arithmetic of discretized rotations*, equation 15 and Theorem 1](https://webspace.maths.qmul.ac.uk/f.vivaldi/research/DiscretizedRotations.pdf#page=7) describes residue words by lattice cosets, crediting Bosio and Vivaldi. With denominator two, this is parity coding up to the choice of coordinate and starting tick.
- [Vivaldi, *Discrete Resonances*, Conjecture 1](https://webspace.maths.qmul.ac.uk/f.vivaldi/research/DiscreteResonances.pdf#page=6) asks for global periodicity. [Akiyama and Pethő, Theorem 1](https://arxiv.org/pdf/1206.3868#page=2) gives infinitely many periodic orbits. At their parameter $-3/2$, negate both coordinates to obtain our map. Our nonnegative sign then corresponds to their first coordinate being nonpositive. Neither statement gives the sign prediction horizon.
- [Landfall, *What a Return Remembers*](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/return-remembers/WHAT-A-RETURN-REMEMBERS.md) studies how much information must survive to answer later questions. Here we prescribe which bit is retained at every tick. [Toromi's descent criterion](https://github.com/Protonk/toromi/blob/d057c9b6ae80e2086d0f9bee5a69ebe109687915/formal/Toromi/Continuation.lean#L15-L31) captures why an exact update becomes possible once equal summaries give equal future summaries.
