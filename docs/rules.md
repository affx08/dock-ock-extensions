# What the check looks for

`dock-ock ext check` and the check on GitHub follow the same rules, so what passes on your computer passes there.

- **Must fix** stops an extension from being accepted.
- **Advice** is something a reviewer will ask about.

## In your code

{{codeRules}}

The check reads your code as text and can be wrong. If it stops you for no good reason, [tell us]({{repo}}/issues/new?template=question.yml).

## In extension.json

- Every field has the right form. [extension.json](extension-json.md) describes them
- The files it names are there
- Permissions exist, and sites are written without `https://`
- A dock's settings are within their [limits](dock-styles.md)

## In the folder

- At most {{limits.files}} files and {{limits.megabytes}} MB
- Only these types: {{fileTypes}}
- No hidden folders, and no links to other files
- Imports stay inside the folder, and use only the [modules on the list](api.md)

## Only on GitHub

A pull request is also checked for these:

- It changes one extension and nothing else
- The `id` begins with your GitHub name in lower case
- `version` is higher than the one in the marketplace
- There's at least one screenshot
- The icon isn't the one from the template
