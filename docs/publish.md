# Publishing

You send us your folder, we look at it, and once it's accepted everyone can install it. It costs nothing. All of it happens on GitHub, a website where people keep and share code.

## Before you send it

Go through [Get it ready](prepare.md) first. Then make sure that:

- `dock-ock ext check` says *No problems found*
- the `id` in `extension.json` begins with your GitHub name in lower case
- `extension.json` lists at least one screenshot

## Send it from your browser

You can do all of this on the website, without knowing Git.

1. **Make an account** on [GitHub](https://github.com/signup), if you don't have one.
2. **Name your folder after its `id`.** If the `id` is `yourname.water-count`, the folder has to be called `yourname.water-count` too.
3. **Make your own copy of the marketplace.** Open the [marketplace on GitHub]({{repo}}) and press **Fork**, then **Create fork**. A fork is a copy that belongs to you, so you can't damage anything.
4. **Add your folder.** In your fork, open the folder `extensions`. Choose **Add file**, then **Upload files**, and drag your whole folder into the page. Wait until all files are listed.
5. **Save it.** Type a short line in the first box, such as *Add Water count*, and press **Commit changes**. To commit is GitHub's word for saving.
6. **Ask us to take it.** Go back to the first page of your fork. Press **Contribute**, then **Open pull request**. A pull request is a message that says: here's my change, please add it. Write a sentence or two about what you made, and press **Create pull request**.

Send one extension at a time.

If you know Git, do what you always do: fork, branch, add `extensions/<id>/`, push, and open a pull request.

## What happens next

1. **An automatic check** runs within a few minutes. If this is your first pull request, we have to start it, so allow a little longer. To read its report, scroll to the bottom of your pull request, open the check called *Extension*, and look under *Summary*.
2. **We review it.** We install it, use it, and read the code. You get our answer on the pull request: accepted, or what to change. [How review works](review.md) tells you what we look at.
3. **It's published.** Once we approve it, it appears in the [marketplace](../marketplace/) on its own.

## If you have to change something

You don't need a new pull request. Open your folder in your fork and upload the changed files again the same way. The pull request picks them up, and the check runs once more.

## What we don't accept

- Ads, tracking, or collecting information about people
- Code that's hidden, scrambled, or loaded from the internet
- Mining, or anything else that uses the computer for you
- Hateful, sexual or illegal content
- Pictures, names, logos or code that belong to somebody else, unless they allow it. If it happens to you, [tell us](license.md#if-something-here-belongs-to-you)
- A copy of an existing extension with nothing new. Improve the original with its author instead

## Updates

Change your files, raise `version` in `extension.json`, and open another pull request. Before you begin, press **Sync fork** on the first page of your fork, so that your copy is up to date. [Versions](versions.md) says which number to raise.

People get the update from the marketplace page. If it needs a new permission, they're told before they install it.

## Taking it down

Open a pull request that deletes your folder. People who already have it can keep using it.

If an extension turns out to be harmful, we withdraw it. It then stops running for everyone who has it, and they're told why.
