# How long can two rounded oscillators agree?

Two integer oscillators give the same sign **864 times**. On the next tick one reads −2 and the other +1. How long could that agreement last if we gave them more room?

## A page turn in a waltz

[Read the score (PDF)](perplexity-waltz.pdf) · [Download the MuseScore original](perplexity-waltz.mscz)

The PDF shows open G dobro tab above standard notation. The editable score opens with the tab visible.

Imagine a page turner listening to you play *Perplexity Waltz* on dobro. At the end of bar 24 you can go back to bar 1 or skip ahead to bar 25. Every sixteenth note the page turner gets one bit. Did you pick a note?

![The two routes through Perplexity Waltz have identical attacks for six bars and the next downbeat. On the upbeat only the second route has a new attack.](waltz.svg)

Count from the repeat sign. The first **74 bits** agree. Half a beat into bar 31 you pick B♭3. At the same point in bar 7 you let the previous note ring. At 75 beats per minute the page turner has waited 14.8 seconds for its first clue.

A nod at bar 24 could settle it immediately. What can a *fixed* choice of one bit tell us if we only get to watch for longer?

## The question

Start with two integers and iterate

$$
x_{n+2}=\left\lfloor\tfrac32 x_{n+1}\right\rfloor-x_n,
\qquad b_n=\mathbf{1}_{\{x_n\geq 0\}},\qquad n=0,1,\ldots
$$

For a positive integer $R$, keep every start for which $|x_n|\le R$ for **all** $n$. All these starts are periodic. Let $D(R)$ be the longest common prefix of two **different infinite bit sequences** from these starts. Two starts that agree forever are excluded from the maximum.

> **Does $D(R)/R^2$ tend to zero?** Can we predict every future sign after observing a number of signs that grows strictly slower than the area of the box?

I'd be interested in a known result that settles this, a proof, or a family of counterexamples. I don't know whether the question has appeared before.

## Try it

Run [check.py](check.py) with Python 3.10 or later. It uses only the standard library.

```sh
python3 check.py 128
```

The two starts above are $(68,104)$ and $(73,108)$, with periods 652 and 426. Their first disagreement occurs at tick 864, counting from zero. Exhaustive enumeration gives two different answers depending on the bit we keep.

| One bit per tick at $R=128$ | What can we determine? | Shortest worst-case window |
| --- | --- | ---: |
| Sign, with zero on the positive side | All future signs | **865** |
| Parity, even or odd | The exact initial pair | **16** |

There are 33,420 starts but only 16,824 infinite sign sequences. Even an infinite sign history can leave the start ambiguous. Parity identifies every start in the fewest bits possible for **any** binary observation, since $2^{15}=32{,}768$.

Run `python3 check.py` for seven radii. The [mathematical notes](NOTES.md) give the proofs, the stopping rule for the search and a possible way forward using energy variation along a cycle.

---

We came to this through a bluegrass practice tool, the Ugly Duckling String Band. We transcribe a passage, play the transcription back and transcribe it again. If the same notes keep coming back, could a detail the score leaves out still change the next pass? The question owes a debt to [Landfall's question about what can be forgotten](https://github.com/Protonk/landfall/blob/main/OPEN-QUESTIONS.md#what-can-alice-forget-about-a-computation-and-still-answer-for-it-later). The oscillator isolates the forecasting question. The musical system would need its own test.

*Perplexity Waltz* © 2026 Sage Ross, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The diagram reduces bars 1–7 and 25–31 to attack times and stops at the first difference. The [code](check.py) is [GPL-3.0-or-later](LICENSE).
