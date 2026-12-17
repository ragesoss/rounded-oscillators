# How long can two rounded oscillators agree?

**A light blinks out a pattern 426 ticks long. Then it does it again.
Would you bet on the third time through?**

I have two little integer oscillators, each wired to a light that
comes on for zero or anything above it. Their lights agree for
**864 ticks**. On the next tick one reads −2 and the other +1.

[Listen and play along](https://ragesoss.github.io/rounded-oscillators/) ·
[Predict the thirteenth sign](#what-comes-after-four-pluses) ·
[Jump to the maths question](#how-long-do-you-have-to-watch) ·
[Check the argument](NOTES.md)

## Which page do you want?

Open [*Perplexity Waltz*](perplexity-waltz.pdf) to page two. Find the
double dots at the end of the second line, just above **Last time**.
I’m playing dobro. You’re turning pages for me.

I’ve just played the E♭ and moved back a fret to D. If I take the repeat,
I need you to turn **back** to page one. If I’ve decided that was the
last time through, leave the page alone.

I could give you a nod. Instead, every sixteenth note you get the
answer to the same question. **Did I pick anything just then?**

![Each dot marks a sixteenth. The repeat and the ending have the same attacks for six bars and the next downbeat. Only the ending has an attack on the and of one.](waltz.svg)

Follow the tab along the top of each pair of staves. On either page I
start at the fifth fret, then pick two open strings. Six bars later
I put the steel at the eighth fret and pick the third string. Still
the same. Count **one and**.

- Page one, bar 7. I let the note ring.
- Page two, bar 31. On the **and** I pick B♭ on the fourth string.

That’s the first difference. Six bars of twelve sixteenths, then two
more sixteenths. The first **74 answers** agree. At 75 beats a minute,
you’ve waited **14.8 seconds** to find out which page I wanted.

A nod would have told you with one bit. You’ve had 74 bits. The difference is the question. A nod tells you whether to turn
the page. A pick tells you I’ve played a note.

## What comes after four pluses?

Let’s keep the restriction and give you a player whose every move
you can calculate. Start with two integers. To get the next one,
multiply the second by $3/2$, round down, then subtract the first.
Slide along one place and do it again.

You get to see `+` for a nonnegative number and `-` for a negative
one. I promise the numbers will stay between −4 and 4 forever.
Here’s everything you’ve seen so far.

```text
++++ ---- ++++ ?
```

**Can you call the next sign?** There are exactly three possible
starts. Try carrying each row one place further. Remember that
$-1.5$ rounds down to $-2$.

```text
tick     0  1  2  3     4  5  6  7     8  9 10 11    12
         +  +  +  +     -  -  -  -     +  +  +  +     ?
         0  1  1  0    -1 -2 -2 -1     0  1  1  0     ?
         1  3  3  1    -2 -4 -4 -2     1  3  3  1     ?
         2  3  2  0    -2 -3 -3 -2     0  2  3  2     ?
```

<details>
<summary>Show the thirteenth sign</summary>

The next numbers are **−1, −2 and 0**. Zero turns the light on.

If it lights up, you started at $(2,3)$. If it stays dark, you’ll
never know which of the other two starts I chose. Look at ticks 8
and 9. Each of those rows has come back to its own starting pair.
They’ll both play `++++----` over and over.

Either way, **you can now call every sign I’ll ever show you**.

</details>

## How long do you have to watch?

For any positive integer $R$, keep the starts $(x_0,x_1)$ for which
$|x_n|\le R$ at **every** tick, under the rule

$$
x_{n+2}=\left\lfloor \frac{3x_{n+1}}{2}\right\rfloor-x_n,
\qquad b_n=\mathbf{1}_{\{x_n\ge 0\}},\quad n=0,1,\ldots
$$

Let $D(R)$ be the largest number of initial signs that two such
starts can share **and still disagree later**. The two rows that
agree forever don’t compete. Each can compete against the third.

For $R=4$ the twelve signs you just saw are as long as the suspense
can last. For any start in that box, thirteen signs settle the entire
future. In general the shortest window that always works is $D(R)+1$.

> **Does $D(R)/R^2$ tend to zero as $R$ grows?**
>
> The box has $(2R+1)^2$ possible starting pairs before we discard
> the ones that escape. Can we always predict the whole future from
> a number of signs that grows strictly more slowly than the area
> of the box?

I’d welcome a proof, a reference, or a family of pairs that eventually
disagree but first agree for at least $cR^2$ ticks for some fixed
$c>0$ and arbitrarily large $R$. I don’t know whether the question
has appeared before.

## What happens on the third time through?

Run [check.py](check.py) with Python 3.10 or later. It uses only the
standard library.

```sh
python3 check.py 4 128
```

At $R=128$, watch the oscillator starting at $(73,108)$. After 426
ticks it comes back to that pair. After 852 ticks it’s back again.
You’ve seen the same 426 signs twice, right down to the last one.

An oscillator starting at $(68,104)$ has matched every one of them.
It takes 652 ticks to come round. Here’s what the two lights do next.

```text
start         ticks 852–863     tick 864
(68, 104)     ++++ ---- ++++       -       (−2)
(73, 108)     ++++ ---- ++++       +       (+1)
```

There’s our little twelve-sign puzzle again. This time you’ve got
852 earlier answers to help you, and you still can’t call the next
one. [Two more starts survive all 864 ticks](NOTES.md#who-is-still-in-the-running).

Now keep the same oscillators and rewire the light to come on for
an **odd** number. How long do you have to watch?

| One question per tick at $R=128$ | What you can always learn | Fewest ticks in the worst case |
|---|---|---:|
| Is it zero or positive? | Every future sign | **865** |
| Is it odd? | The exact starting pair | **16** |

There are 33,420 confined starts and only 16,824 different infinite
sign sequences. Even if we could choose the best possible yes-or-no
questions, fifteen answers would distinguish at most $2^{15}=32{,}768$
starts. Asking about oddness every time reaches the limit. [The reason
has to do with the half we throw away](NOTES.md#where-does-the-half-go).

The [mathematical notes](NOTES.md) give the exact counts, a way to
check when the search can stop, and [a possible route to a proof](NOTES.md#how-far-can-one-orbit-wander).

## Where this came from

In the Ugly Duckling String Band, a bluegrass practice tool, we can
transcribe a passage, play the transcription back and transcribe it
again. Suppose the same notes keep coming back. Could something we
left off the page still change what we get on the next pass?

[Landfall asks what Alice can forget about a computation and still
answer for it later](https://github.com/Protonk/landfall/blob/main/OPEN-QUESTIONS.md#what-can-alice-forget-about-a-computation-and-still-answer-for-it-later).
Here Alice has a particularly awkward job. Someone else has already
chosen what she gets to keep. How much can she make up for by
watching longer?

The oscillator gives us a way to ask that question exactly. The
transcription loop would need its own experiment.

## Listen and try the puzzle

Open [the interactive essay](https://ragesoss.github.io/rounded-oscillators/)
or open `index.html` locally. Play my dobro recording with Strum Machine
backing, then switch to **UD solo** to hear the Ugly Duckling String Band’s
sampled dobro or **UD + band** to bring in upright bass, guitar and
mandolin. The score follows all three versions. [Build a single offline
copy](web/README.md) to take the score, recordings and proofs along.

---

*Perplexity Waltz* © 2026 Sage Ross, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Two-page score with open G dobro tab](perplexity-waltz.pdf) ·
[Editable MuseScore file](perplexity-waltz.mscz).
The diagram follows bars 1–7 and 25–31 up to the first different attack.
[Code](check.py) · [GPL-3.0-or-later](LICENSE).
