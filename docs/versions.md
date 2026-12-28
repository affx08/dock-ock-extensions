# Versions

## Yours

`version` in `extension.json` has three numbers. Raise it with every update, or the marketplace won't take it.

| You changed | Raise | From 1.4.2 to |
| --- | --- | --- |
| Fixed something | The last number | `1.4.3` |
| Added something | The middle one | `1.5.0` |
| Changed how it works, so people have to get used to it | The first | `2.0.0` |

People choose when to update. If an update asks for a new permission, they see that first.

An update keeps everyone's preferences and storage. So don't give an old preference a new meaning, and don't change the `id` of a widget: it would disappear from people's docks.

## The API's

`apiVersion` is the version of the API you wrote for. It's `{{apiVersion}}` now.

- We add to a version without changing its number. New parts are listed in [What's new](changelog.md).
- We don't remove or change what's there. If that ever becomes necessary, the number goes up, and extensions written for the old one keep working for as long as we can manage.
- An extension that needs a newer version than someone has is shown as *Needs a newer Dock-Ock*.

## Docks

A dock's settings follow the same promise. A setting that Dock-Ock doesn't know is an error in the check, so spelling mistakes don't go unnoticed.
