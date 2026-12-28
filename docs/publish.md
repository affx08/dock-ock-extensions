# Publishing

Everything in the marketplace has been run and looked at by a person first.

## Before you send it

Go through [Get it ready](prepare.md) and run `dock-ock ext check` once more. The `id` has to begin with your GitHub name in lower case, and `extension.json` has to list at least one screenshot.

## Send it

1. Open the [marketplace on GitHub]({{repo}}) and press **Fork**.
2. Put your folder in `extensions/`. The folder's name must be the same as its `id`, like `extensions/yourname.water-count/`.
3. Open a pull request. Send one extension at a time.

If you haven't used GitHub before: open your fork's `extensions` folder on the website, choose **Add file**, then **Upload files**, and drag your folder in. GitHub then offers to open the pull request.

## What happens next

1. **Automatic checks** run within a few minutes. At the bottom of your pull request, open the check called *Extension* to read the report, under *Summary*. If something needs fixing, push the fix and they run again. For your first pull request, we have to start them, so allow a little longer.
2. **We review it.** We install it, use it, and read the code. You get an answer on the pull request: accepted, or what to change. [How review works](review.md) has the details.
3. **It's published.** Once we approve it, it appears in the marketplace on its own.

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
