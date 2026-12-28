# Publishing

Everything in the marketplace has been run and looked at by a person first.

## Before you send it

- `dock-ock ext check` finds no problems
- The `id` begins with your GitHub name in lower case
- `extension.json` lists at least one screenshot of the real thing in your dock
- You drew your own icon
- It works with the light and the dark theme, and on a side of the screen
- It does something sensible when it isn't set up yet, and when there's no internet

## Send it

1. Open the [marketplace on GitHub]({{repo}}) and press **Fork**.
2. Put your folder in `extensions/`. The folder's name must be the same as its `id`, like `extensions/yourname.water-count/`.
3. Open a pull request. Send one extension at a time.

If you haven't used GitHub before: open your fork's `extensions` folder on the website, choose **Add file**, then **Upload files**, and drag your folder in. GitHub then offers to open the pull request.

## What happens next

1. **Automatic checks** run within a few minutes. At the bottom of your pull request, open the check called *Extension* to read the report, under *Summary*. If something needs fixing, push the fix and they run again. For your first pull request, we have to start them, so allow a little longer.
2. **We review it.** We install it, use it, and read the code. You get an answer on the pull request: accepted, or what to change.
3. **It's published.** Once we approve it, it appears in the marketplace on its own.

## What we look at

- **Does it work?** On every edge, in both themes, after a restart, and offline
- **Is it safe?** It asks only for what it uses, and the code can be read and understood
- **Is it good?** It fits the [design guide](design.md) and does what its description says
- **Is it honest?** No made-up data, no hidden behaviour, nothing misleading
- **Is it yours?** You made it, or you may share what's in it. Don't use a company's name in a way that looks official

## What we don't accept

- Ads, tracking, or collecting information about people
- Code that's hidden, scrambled, or loaded from the internet
- Mining, or anything else that uses the computer for you
- Hateful, sexual or illegal content
- A copy of an existing extension with nothing new. Improve the original with its author instead

## Updates

Change your files, raise `version`, and open another pull request. People get the update from the marketplace page. If it needs a new permission, they're told before they install it.

## Taking it down

Open a pull request that deletes your folder. People who already have it can keep using it.

If an extension turns out to be harmful, we withdraw it. It then stops running for everyone who has it, and they're told why.
