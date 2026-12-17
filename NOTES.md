# What a finite history determines

Let $f(b)=\lfloor 3b/2\rfloor$ and $T(a,b)=(b,f(b)-a)$. Given $(b,c)$ we recover $a=f(b)-c$. A forward orbit confined to a finite box must repeat, and invertibility takes that repeat back to the start. The following arguments concern only these cycles. They require no global periodicity assumption.

## Who is still in the running?

With twelve signs in hand, how do we know we found all three rows
of the [little puzzle](README.md#what-comes-after-four-pluses)?
Try keeping every start that could have given those answers.
Read one more sign and see which guesses you can cross out.

Run this beside [check.py](check.py). The last column is the **next
number**, the one you haven't been shown.

```sh
python3 - <<'PY'
from check import cycles, sign, step, windows

def candidates(radius, start, ticks):
    a, b = start
    target = 0
    for _ in range(ticks):
        target = 2 * target + sign(a)
        a, b = step(a, b)

    for xs in cycles(radius):
        p = len(xs)
        for i, word in enumerate(windows(xs, ticks, sign)):
            if word == target:
                yield (xs[i], xs[(i+1) % p]), p, xs[(i+ticks) % p]

for r, pair, k in [(4, (0, 1), 12), (128, (68, 104), 864)]:
    print("radius", r, "after", k, "signs")
    for start, period, next_value in sorted(candidates(r, pair, k)):
        print(start, period, next_value)
PY
```

| Radius | Signs seen | Possible start | Period of the pair | Next number |
|---:|---:|---:|---:|---:|
| 4 | 12 | (0, 1) | 8 | −1 |
| 4 | 12 | (1, 3) | 8 | −2 |
| 4 | 12 | (2, 3) | 9 | 0 |
| 128 | 864 | (68, 104) | 652 | −2 |
| 128 | 864 | (73, 108) | 426 | +1 |
| 128 | 864 | (83, 123) | 426 | +1 |
| 128 | 864 | (84, 124) | 426 | +2 |

At radius 128, suppose the next sign is `+`. Three starts
survive. Can two of them ever disagree about a sign? You already
have more than a full period of each, and all three periods are
426. Their common first 426 signs repeat forever.

Change 864 to 865 in the code. Which start did we use to choose
the observed signs? Try changing it to $(73,108)$ too.

This checks one history at a time. To certify the **worst** case
we need to know when we can stop checking all the others.

## Exact counts

Run `python3 check.py` for the seven original radii. Include 4 with
`python3 check.py 3 4 8 16 32 64 128 256`.

Each starting phase is a separate start. $K$ counts distinct infinite sign sequences, with the initial phase fixed. $D$ counts matching signs **before** the first difference, so $D+1$ signs suffice for prediction. $P$ is the minimum number of parity readings that identify every start. $W$ is the largest energy range on a single cycle, defined below.

| $R$ | Starts | $K$ | $D$ | $P$ | $W$ |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 19 | 19 | 12 | 6 | 10 |
| 4 | 36 | 28 | 12 | 6 | 10 |
| 8 | 132 | 106 | 30 | 8 | 40 |
| 16 | 532 | 332 | 82 | 10 | 98 |
| 32 | 2027 | 1246 | 186 | 12 | 283 |
| 64 | 8417 | 3792 | 377 | 14 | 1309 |
| 128 | 33420 | 16824 | 864 | 16 | 4240 |
| 256 | 133753 | 73950 | 1490 | 18 | 18690 |

At radius 4 there are 36 starts and 28 sign sequences. Eight starting
phases of one cycle are indistinguishable from the corresponding
phases of another. Look at the first two rows of the puzzle again.
Even a perfect prediction rule must leave those pairs together.

## How can the search stop?

Suppose you have sorted the starts into piles by their first $k$ signs.
Try one more sign. If every pile stays intact, each observed word
has a unique next sign. Append it, drop the oldest sign and look up
the new word. This works because the successor of every confined
start is itself a confined start. You can keep going indefinitely.

For example, at radius 4 the numbers of piles at lengths 12, 13
and 14 are **26, 28, 28**. So thirteen signs suffice, and twelve
don't. An unchanged count is enough because two piles that differed
on an earlier sign can never merge as we extend the prefix.

More formally, partition the starts by their first $k$ signs. A length-$(k+1)$ word consists of the first sign and the length-$k$ word of the successor. If one refinement makes no split, the same is true at the next step and hence forever. Both signs occur already at length one, at the fixed points $(0,0)$ and $(-1,-1)$. Every step through length $D+1$ adds a class, so $D\le K-2$.

[The script](check.py) deletes immediate exits and then their predecessors until only cycles remain. It reads a cyclic window from every phase, storing each word as an integer. Words with a common prefix form a contiguous block in sorted order. For two distinct words of width $k$, the matching prefix has length $k$ minus the bit length of their XOR.

For signs, the script doubles the window width until dropping the last bit merges no distinct words. This tests **two consecutive lengths** regardless of the doubling. The partition argument now certifies that the count and longest finite agreement are exact.

## Where does the half go?

If $b$ is even, the floor in $f(b)$ does nothing. If $b$ is odd,
it removes exactly $1/2$, even when $b$ is negative. The parity bit
tells us the whole rounding error.

Take the two starts $(0,1)$ and $(1,3)$ from the puzzle. Their
signs agree forever, but parity separates them on the first tick.
Here is why a short run of parity bits works for **every** pair.

Choose $m$ with $2^m>2R$. If two starts agree in parity for $2m$ ticks, the differences $d_n=x_n-y_n$ between the two trajectories are even for those ticks. The rounding errors cancel, so at interior ticks

$$
3d_n=2(d_{n-1}+d_{n+1}).
$$

If the differences on an interval are divisible by $2^j$, those in its interior are divisible by $2^{j+1}$ since 3 is odd. Trim both ends $m-1$ times. The central two differences are divisible by $2^m$ and have magnitude at most $2R$. They vanish. Invert the map to recover the initial pair.

This gives a sufficient window of 18 at radius 128. Sorting the parity words of that length gives the exact minimum of 16. The starts $(-128,-105)$ and $(54,75)$ produce `0100000010110010` and `0100000010110011`.

## How far can one orbit wander?

There’s a useful intermediate question. **Can one cycle visit a
fixed fraction of an arbitrarily large box?**

Let $L(R)$ be the longest period of a confined pair. Keep just
the two cycles that witness $D(R)$, including all their phases.
The same pile argument works on this smaller set. It has both
signs because the two histories eventually split. There are at
most $2L(R)$ starts in it, so

$
D(R)+2\le 2L(R).
$

A counterexample would therefore require a cycle occupying a
positive fraction of the box along some sequence of radii. A
long cycle alone needn't give a long agreement. Its different
phases might be easy to tell apart.

Can we trap each cycle in a thin ring? The unrounded recurrence
preserves $4a^2-6ab+4b^2$. Rounding nudges us off that ellipse.
Shift the centre to $(-1/2,-1/2)$, halfway across the boundary
between negative and nonnegative integers in each coordinate.
This makes the two possible nudges equal in size.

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

**Why count the mirror images?** Take two cycles witnessing $D$ and include their reflections under $J(a,b)=(-1-a,-1-b)$. Call this union $U$. Some reflected points may lie outside the original box. The identity $f(-1-b)=-2-f(b)$ gives $TJ=JT$. Reflection preserves $E$ and complements every sign bit, even at zero. The reflected points need no new ring. For every nonempty prefix that splits,
its bitwise complement is a different prefix that also splits. Starting with two classes, we get $2(D+1)\le |U|$.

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

### What still needs proving

For $c=f(b)-a$, subtraction gives

$$
E(b,c)-E(a,b)=(c-a)[4(c+a)-6b+1]=(-1)^b(c-a).
$$

These increments sum to zero over a full cycle. Can their sum over **any part** of a confined cycle be bounded uniformly by $o(R^2)$? That would give $W(R)=o(R^2)$ and settle the question. A large excursion by itself would leave the sign question open.

## Related work

- [Vivaldi, *The arithmetic of discretized rotations*, equation 15 and Theorem 1](https://webspace.maths.qmul.ac.uk/f.vivaldi/research/DiscretizedRotations.pdf#page=7) describes residue words by lattice cosets, crediting Bosio and Vivaldi. With denominator two, this is parity coding up to the choice of coordinate and starting tick.
- [Vivaldi, *Discrete Resonances*, Conjecture 1](https://webspace.maths.qmul.ac.uk/f.vivaldi/research/DiscreteResonances.pdf#page=6) asks for global periodicity. [Akiyama and Pethő, Theorem 1](https://arxiv.org/pdf/1206.3868#page=2) gives infinitely many periodic orbits. At their parameter $-3/2$, negate both coordinates to obtain our map. Our nonnegative sign then corresponds to their first coordinate being nonpositive. Neither statement gives the sign prediction horizon.
- [Landfall, *What a Return Remembers*](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/return-remembers/WHAT-A-RETURN-REMEMBERS.md) studies how much information must survive to answer later questions. Here we prescribe which bit is retained at every tick. [Toromi's descent criterion](https://github.com/Protonk/toromi/blob/d057c9b6ae80e2086d0f9bee5a69ebe109687915/formal/Toromi/Continuation.lean#L15-L31) captures why an exact update becomes possible once equal summaries give equal future summaries.
