# Listening to the waltz

Open [the live player](https://ragesoss.github.io/rounded-oscillators/) or open `index.html` locally. Playback starts when you press
Play or jump to a passage. Choose a track to switch at the same place
in the score. The speed control cycles through full, three-quarter and
half speed. On a phone the score moves sideways to keep the playhead
in view.

## Make a listening copy

The checkout includes Sage Ross’s dobro recording with Strum Machine backing
and both UD renders. From the repository root, with Python 3.10 or
later and Pandoc 3.11, run

```sh
python3 share.py ../rounded-oscillators.html
```

The resulting HTML contains all three tracks, the diagrams,
the two score downloads, the notes, the Python checks and the code
licence. Open it in a browser. No server, network connection or
installation is needed to read it or play the music. External
references need a connection. Anyone you give the file to can
extract all three tracks.

## Update the live notes

GitHub Pages serves `index.html` directly. After editing `NOTES.md`,
run `python3 share.py --refresh-notes` and commit the updated HTML.
The live player streams the three MP3 files separately.

## How the playhead works

Each line is a system from the supplied PDF, converted with
`pdftocairo -svg`, one page at a time. In [score.js](score.js) the
bar lines and fret numbers have positions in PDF points. The attack
times come from the MuseScore file. A chord takes one horizontal
position. The playhead interpolates between successive attacks,
including through held notes.

All three tracks follow bars 1–24, 1–24, 25–32. The demo has a lead-in,
approximately 75 quarter notes per minute and a slower ending. The
timing points in [player.js](player.js) follow the recording's beat
grid and individual attacks in the last two bars. The playhead shows
the intended place in the score. It doesn't detect notes as you play
or follow a different recording automatically. The seek bar shows
relative audio levels across each track.

The solo Ugly Duckling String Band (UD) version plays the 194 written
pitches in that order on its sampled Beard dobro, one channel per
string. We used the project's `transcribe.models.synth.render` with
FluidSynth, preset 25, at 44.1 kHz. It keeps the written note lengths
at a steady 75 beats per minute throughout, including the final bar.
It omits the backing track, the count-in and the final slowdown.
This makes it easier to compare the two runs of identical attacks.

## What the band plays

**UD + band** keeps the same dobro performance and adds the chords
from the MuseScore file. Count three beats to each bar.

| Written bars | Chords in order |
|---|---|
| 1–8 and 9–16 | G · G · Bm · Bm · C · C · E♭ · D |
| 17–24 | Cm · Cm · G · G · A · A · D · E♭ then D |
| 25–32 | G · G · Bm · Bm · C · C · E♭ · G |

Bars 8 and 16 end on D. Bar 32 ends on G. In bar 24 the change to D
comes six sixteenths into the bar, on the and of two. The chord above
the player’s score changes there on both visits.

UD’s `band.kickoff_plays` supplies the rhythm parts in 3/4.
`bandvoice.play_notes` voices them on upright bass, D-1 guitar and
Flatiron mandolin. We split the second beat in bar 24 so the bass
and guitar move with the mandolin chop. The bass and guitar hold
the final G while the mandolin drops out. The mix uses UD’s chart
player with the dobro in the centre.
