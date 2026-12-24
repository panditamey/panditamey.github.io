---
title: Remembering a shuttlecock you can't see
date: 2026-12-24
description: TrackMem gives a ball tracker a memory. The hard part was stopping that memory from believing itself.
---

A smashed shuttlecock is a white smear a few pixels wide. It crosses white court lines, vanishes behind a racket, leaves the top of the frame and drops back in somewhere else.

You follow it anyway, because you know where it was going. Most trackers don't.

## Three frames, then nothing

The usual tool for this job is the TrackNet family of models. They look at a short window of frames, often three, and draw a heatmap of where the shuttle probably is. Then the window moves on and the model forgets everything it saw.

That works well while the shuttle is in view. When it blurs or hides, three frames may hold no answer at all.

[TrackMem](https://github.com/panditamey/TrackMem) is my attempt to fix that. It starts from TrackNetV5 and adds a small memory that lasts the whole rally: position, velocity, acceleration, and how sure it is about them. The full model has 14.85M parameters. The memory and its output heads are about 80k of those.

## Guess first, then look

Before each detection, the memory predicts where the shuttle should be:

```python
p = state["p"] + state["v"] * tau + 0.5 * state["a"] * tau ** 2
if k > 0:
    p = p + corr[:, k - 1]
var = state["var"] + (k * dt * step_sigma) ** 2
```

The first line is school physics. `corr` is a learned correction, up to 8 pixels each way, because shuttlecocks slow down in ways that constant acceleration doesn't describe.

The last line matters most. Each step without a sighting makes the guess less certain, so the area it covers grows. The detector gets that area as a hint about where to look.

![Four video frames. The shuttle is visible in the first two. In the last two it is missing, and a dashed circle marking the memory's guess gets wider.](/blog/trackmem-guess.svg "The shuttle disappears after the second frame. The memory keeps guessing, over a wider area each time.")

## The memory that agreed with itself

My first design fed the guess in at the start of the network, next to the video frames. The memory then updated itself from the final heatmap.

Look at the loop that makes. The memory says "it's over there". The detector, nudged by that hint, lights up over there. The memory reads the heatmap and takes it as proof. A wrong guess could confirm itself.

![Two diagrams. In the first, detection and memory feed each other in a loop. In the second, memory learns only from an evidence map made from the frames.](/blog/trackmem-loop.svg "Top: memory learns from a detection it already influenced. Bottom: memory only learns from evidence it never touched.")

The fix was to split the two jobs. The network now makes an **evidence map** from the frames alone, before it sees the hint. The memory reads the shuttle's position from that map only. The hint still helps the final detection, but a guess no longer counts as its own proof.

## Training it to doubt

A clean design isn't enough if the detector learns to lean on the hint. So training is hostile on purpose:

- Some sequences start with the memory in a random, wrong place.
- The memory's position is sometimes knocked off mid-sequence.
- On 40% of steps, the hint is hidden completely.

The detector has to keep looking for itself.

## Did it work?

I retrained TrackNetV5 with the same recipe, data split and number of epochs, then tested both on three badminton matches that neither had seen. A detection counts if it lands within 4 pixels at 1280×720.

| Model | F1 | Precision | Recall |
|---|---|---|---|
| TrackNetV5, retrained | 0.915 | 0.887 | 0.945 |
| TrackMem, memory wiped every frame | 0.923 | 0.920 | 0.927 |
| **TrackMem** | **0.931** | **0.907** | **0.957** |

The middle row is the one I'd look at. It's the same trained model with its memory cleared before every frame, so it shows what remembering is worth. Memory finds more shuttles, with recall up from 0.927 to 0.957. It also raises a few more false alarms, with precision down from 0.920 to 0.907. Overall it comes out ahead.

## What I don't know yet

- **It's one training run per model.** I need several seeds before I trust a gap this size.
- **Reappearing shuttles are still the weak spot.** F1 there went from 0.837 to 0.845, a small gain for a model built to remember.
- **It has only seen badminton.** Nothing in the design is specific to one sport, but tennis, cricket and football are still untested.

The second one is what I want to fix next. Training sequences are only eight steps long, so the memory rarely has to carry a shuttle through a long gap. Longer sequences should help.

The code is [on GitHub](https://github.com/panditamey/TrackMem), and trained checkpoints will follow.
