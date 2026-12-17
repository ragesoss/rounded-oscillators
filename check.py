"""Exact integer checks for a rounded oscillator. Run with Python 3.10+.

Copyright 2026 the Ugly Duckling String Band project authors.
Adapted for this standalone example, 2026-12-17.
SPDX-License-Identifier: GPL-3.0-or-later
"""

from argparse import ArgumentParser
from itertools import pairwise, product


def step(a, b):
    # Python // rounds towards minus infinity, including for negative b.
    return b, (3 * b) // 2 - a


def cycles(r):
    """Delete escaping states backwards. List the first coordinates of each cycle."""
    inside = set(product(range(-r, r + 1), repeat=2))
    exits = [p for p in inside if step(*p) not in inside]
    for p in exits:
        while p in inside:
            inside.remove(p)
            b, c = p
            p = (3 * b) // 2 - c, b
    while inside:
        start = inside.pop()
        xs = [start[0]]
        p = step(*start)
        while p != start:
            inside.remove(p)
            xs.append(p[0])
            p = step(*p)
        yield xs


def windows(xs, width, bit):
    """One fixed-width binary word for each starting phase, earliest bit first."""
    bits = list(map(bit, xs))
    mask = (1 << width) - 1
    w = 0
    for i in range(width + len(xs) - 1):
        w = ((w << 1) | bits[i % len(xs)]) & mask
        if i >= width - 1:
            yield w


def longest_prefix(words, width):
    # Words with a given prefix are neighbours when sorted. XOR locates the
    # first unequal bit, counting even the leading zeros of the common prefix.
    return max(width - (a ^ b).bit_length() for a, b in pairwise(sorted(words)))


def sign(x):
    return int(x >= 0)


def parity(x):
    return x % 2


def energy(a, b):
    return 4 * a*a - 6 * a*b + 4 * b*b + a + b


def span(xs):
    values = []
    for i, b in enumerate(xs):
        a, c = xs[i - 1], xs[(i + 1) % len(xs)]
        assert energy(b, c) - energy(a, b) == (-1)**(b % 2) * (c - a)
        values.append(energy(a, b))
    return max(values) - min(values)


def measure(r):
    orbits = list(cycles(r))
    n = sum(map(len, orbits))
    width = 2 * (2 * r).bit_length()
    words = {w for xs in orbits for w in windows(xs, width, parity)}
    assert len(words) == n
    parity_length = 1 + longest_prefix(words, width)

    # Stop only when dropping the last bit merges no distinct sign words.
    # At that point the prefix partition is stable forever (see NOTES.md).
    while True:
        words = {w for xs in orbits for w in windows(xs, width, sign)}
        delay = longest_prefix(words, width)
        if delay < width - 1:
            break
        width *= 2
    assert delay + 2 <= len(words) <= n
    return n, len(words), delay, parity_length, max(map(span, orbits))


def first_split(p, q, bit, limit):
    for tick in range(limit + 1):
        if bit(p[0]) != bit(q[0]):
            return tick, p[0], q[0]
        p, q = step(*p), step(*q)
    raise AssertionError("No split within the expected interval")


def examples():
    starts = {(68, 104), (73, 108), (-128, -105), (54, 75)}
    periods = {}
    for xs in cycles(128):
        for i, x in enumerate(xs):
            p = (xs[i - 1], x)
            if p in starts:
                periods[p] = len(xs)
    assert periods.keys() == starts
    assert (periods[68, 104], periods[73, 108]) == (652, 426)
    s = first_split((68, 104), (73, 108), sign, 864)
    p = first_split((-128, -105), (54, 75), parity, 15)
    assert s == (864, -2, 1) and p[0] == 15
    print(f"Sign split at tick {s[0]} ({s[1]}, {s[2]:+d}). Parity split at tick {p[0]}.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without -O to enable the checks.")
    parser = ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("radii", nargs="*", type=int, default=[3, 8, 16, 32, 64, 128, 256])
    radii = parser.parse_args().radii
    if min(radii) < 1:
        parser.error("radii must be positive")
    if 128 in radii:
        examples()
    print("   R   starts   sign words     D   parity bits      W")
    for radius in radii:
        row = measure(radius)
        if radius == 128:
            assert row == (33420, 16824, 864, 16, 4240)
        print(f"{radius:4} {row[0]:8} {row[1]:12} {row[2]:5} {row[3]:13} {row[4]:6}")
