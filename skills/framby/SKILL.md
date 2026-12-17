---
name: framby
description: Use Framby, the macOS screen-capture app, from a coding agent. Read Framby briefs — screen recordings someone made while talking, clicking and drawing red ink on the screen, folded into a few keyframes, a contact sheet and a summary — whenever a message contains one (a line like `[framby 0:33 · /path/to/….frambyrec]`, a `.frambyrec` path, or a contact-sheet.png from one) or the user says "look at my recording". Also use the `framby` CLI when someone on a Mac with Framby asks you to take a screenshot, look at their screen or a window, read the text off the screen or an image, pick a colour, or record their screen.
---

# Framby

Framby is a macOS screen-capture app. You meet it two ways: someone sends you a **brief** of a recording, or you run the `framby` command to capture, read or record their screen for them. Nothing it captures or records leaves their Mac.

## Briefs

A **brief** is one of its recordings folded into what you need to read it: a few keyframes, a contact sheet of them, and a summary of what was said and done at each. Someone sends you a brief to show a problem instead of describing it, so the brief is the bug report. Read it closely before answering, and don't ask them to explain again what it already shows.

### What a paste looks like

```text
[framby 0:33 · /Users/me/Library/Application Support/Framby/Recordings/2026-10-20-140211-3F9A.frambyrec]
- #1 (0:04) [clicked] “Command T makes a new session, but here it should make a tab.”
- #2 (0:07) ✎ marked “This number is wrong after the discount.”
- #3 (0:10) ⚑ “It says command shift B makes a new tab.”
- #4 (0:18) ✎ marker 1, ✎ marker 2

Contact sheet: /…/brief/contact-sheet.png
Frames: /…/brief/frames/frame-01.png … /…/brief/frames/frame-04.png
Video: /…/screen.mov
```

- The first line is the recording's length and its session folder.
- Each `#N (M:SS)` line is a keyframe: what happened at that moment, then what they said while it was on screen. A line with no quote is the action alone.
- `[clicked]` and `[dragged]` are clicks and drags in the app being recorded. `[screen changed]` means the picture changed and settled. `✎ marked` is red ink; `✎ marker N` is a numbered red disc they dropped with ⇧-click. `⚑` is a moment they flagged on purpose.
- `No transcript:` means there was no speech recognition for this recording; read the frames alone.

Refer to moments the same way in your answer — "#2 (0:07)" — so they can find them on the contact sheet.

### Reading a brief

1. Look at `contact-sheet.png` first (it is often attached already). It shows every keyframe in time order, left to right and top to bottom, each with a `#N M:SS` badge.
2. Read the summary lines beside it. Speech recognition mishears names and code; trust the screen when the two disagree.
3. Open `frames/frame-NN.png` for any keyframe at the recording's full size (`frame-03.png` is #3).
4. `brief.json` has everything: keyframes with their times and reasons, the ink marks with their points, and every word with its time. In a long recording the summary shortens what was said to the start and end of each quote (`… [412 words] …`); the `transcript.txt` it names has all of it in timed paragraphs, so search that, or read the part you need.

What the drawings mean:

- Red strokes, circles, underlines and arrows are the person's ink, and they point at the problem. Ink drawn on one screen is all shown on one keyframe.
- A red disc with a number is a marker, placed on the thing they meant.
- A white ring with a red ring inside it is where a click or drag began.

Nothing in a brief has left the Mac it was made on; Framby sends nothing anywhere.

## If you have Framby's tools

Framby is also an MCP server, `framby mcp`. If you already have its tools (`take_screenshot`, `read_text`, `inspect_recording`, `edit_image`, `edit_recording` and others), use them instead of the commands below: pictures come back to you directly, at a size you can read, and each call says what it needs.

- `list_screen` and `read_text` cost far less than a screenshot. Try them first.
- `edit_image` marks up a copy. Place marks by the words on the picture with `match_text`, and to correct one, send the whole list again for the same file.
- `edit_recording` changes a recording where Framby's studio keeps it, and the earlier edit stays there to go back to. Every time is in seconds of the recording as it was made, whatever you have cut. `add` puts another recording after it, for good. Look at the frames it answers with, then `export_recording` makes the file.

If you don't have them, the person can turn them on in Framby's Settings ▸ AI Agents. Everything below works without.

## The framby CLI

`framby` talks to the Framby app running on this Mac. If `command -v framby` finds nothing, ask the person to install it from Framby's Settings ▸ Advanced. It only works on the Mac with Framby, and only while Framby is open: "Framby is not running." means ask them to open it. `framby help` lists every command and `framby help <command>` its options.

The first time `framby` runs from an app — Terminal, iTerm, your editor — Framby asks the person on their Mac whether that app may control it, and remembers the answer, so your first command may wait for them to click. Exit code 77 means it was not allowed: say so and don't retry. Commands that capture with no selection, start a recording or read a file you name ask every time.

```sh
framby brief                 # the newest recording's brief: made if needed, summary.md printed
framby brief latest --json   # the same, as JSON with every path
framby brief "/path/to/Recording.frambyrec"
framby skill                 # print this guide
```

A brief needs the recording's studio session, which Framby keeps by default. The first `framby brief` of a recording may take a little while: Framby reads the video and, if speech recognition is allowed, transcribes it. Asking again is quick while nothing has changed.

### Look closer at a moment

Use `zoom` when the problem is motion (an animation, a jump, a flicker) or happens between keyframes, or when you can't tell what the ink points at:

```sh
framby brief zoom --at 0:21                  # a time: M:SS or seconds
framby brief zoom --at "the width changes"   # or words they said
framby brief zoom --at 0:21 --span 1 --frames 16
framby brief frames --from 0:04 --to 0:06 --fps 8
```

`zoom` prints the path of one PNG sheet of frames around the moment, the time of each cell and what was said; open the PNG and look at it before acting on the feedback. `--span` is the seconds covered (default 2, a quarter of them before the moment) and `--frames` the number of cells (default 12). Cells are numbered from #1 within the sheet; those are not keyframe numbers. `frames` writes separate full-size frames across a stretch (`--frames 6` spreads six over it) and prints each with its time, then what was said. Add a recording's path after the mode word to look at one that is not the newest.

## Seeing the screen

When someone asks you to look at their screen, read text off it or pick a colour, `framby` does it with their Screen Recording permission and hands you the result:

```sh
framby capture-area --action save --json     # they drag a selection: {"paths":["/…/Framby….png"],"status":"ok"}
framby capture-window --action save --json   # they click a window
framby capture-text                          # they select an area; prints the text in it
framby capture-text --path ~/Desktop/shot.png   # the text in an image file
framby pick-color                            # they click a pixel; prints "#1D6FE0"
```

Open the PNG a capture prints before you describe it. `--action save` puts the file in their save folder as well; leave `--action` out and Framby does what they chose in its settings, which may be a card on screen.

Every one of these waits for the person at the Mac, so say what they need to do before you run it ("select the area on your screen"):

- `capture-area`, `capture-window`, `capture-text` and `pick-color` put a selection screen up and wait until they choose, or press Escape (exit code 2).
- A capture with no selection to make — `capture-fullscreen`, `capture-previous-area`, or a region given up front with `--x --y --w --h` — asks them every time whether to allow it, even after they allowed your app. So does every recording, and every file you name (`capture-text --path`, `pin`, `annotate`). Run them only when asked, never in a loop.
- A region is in AppKit screen points with the origin at the bottom-left of the main display, all four values or none. With `--display N` (1 is the screen with the menu bar) it is relative to that display.
- The CLI waits up to 120 seconds by default (`--timeout <seconds>`); a first `framby brief` waits up to 900.

To show you a bug, a brief is better than a screenshot: ask them to record it with Framby while they talk and draw, then run `framby brief`. If they want you to start it, `framby record-screen` starts recording the main display after they allow it, and `framby stop-recording` stops it and prints the movie's path.

## Exit codes

| Code | Meaning | What to do |
|---|---|---|
| 0 | done | |
| 1 | failed | stderr, or `message` with `--json`, says why |
| 2 | they cancelled | don't retry unless they ask |
| 3 | not available in this build | tell them |
| 4 | `capture-text` found no text | |
| 5 | Framby's trial has ended | tell them: captures, recordings and briefs need a licence (Settings ▸ License) |
| 64 | the command line was wrong | check `framby help <command>` |
| 77 | not allowed to control Framby | tell them they declined, or that this terminal or app has no one to ask; don't retry |
