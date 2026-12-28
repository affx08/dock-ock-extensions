# How review works

A person looks at every extension and every update. This is what we do, so you know what to expect.

## 1. The automatic check

It runs on your pull request within a few minutes and writes a report. It only reads your files. Nothing in them is run at this point. [What the check looks for](rules.md) has the whole list.

## 2. We read the code

All of it. We look at where it connects to, what it stores, and whether it does what the description says. Code that can't be followed can't be accepted, even when it's harmless.

## 3. We use it

We install it and go through the same list as in [Get it ready](prepare.md): both themes, all three edges, offline, not set up yet, after a restart.

## 4. You get an answer

On the pull request, with one of these:

- **Accepted.** It's merged, and the marketplace updates by itself.
- **Changes needed.** A list of what and why. Push the changes to the same branch, and we look again.
- **Not accepted.** With the reason. It's usually about what's on [this list](publish.md), not about quality.

## What we ask ourselves

| Question | What we look at |
| --- | --- |
| Does it work? | On every edge, in both themes, after a restart, and offline |
| Is it safe? | It asks only for what it uses, and the code can be read and understood |
| Is it good? | It fits the [design guide](design.md) and does what its description says |
| Is it honest? | No made-up data, no hidden behaviour, nothing misleading |
| Is it yours? | You made it, or you may share what's in it |

## Updates

Go the same way. We mostly read what changed, so small updates are quick. New permissions get a closer look.

## If you disagree

Say so on the pull request. You know your widget better than we do.
