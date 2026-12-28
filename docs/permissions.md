# Permissions

An extension can draw, remember its own settings, and tell the time. Anything more has to be listed in `extension.json`. People see the list before they install, and again when an update asks for something new.

```json
"permissions": ["network:api.example.com", "notifications"]
```

{{permissions}}

## Going online

Name each site you connect to, without `https://`:

- `network:api.example.com` allows exactly that site. Other names on it, such as `cdn.example.com`, need their own line.
- `network:*` allows any site. We accept it only when people type in the address themselves, as with a widget for someone's own home server.
- Plain `http` is only possible with `network:*`.

## What an extension can never do

These limits are enforced while it runs. They aren't only checked in review.

- Read or write files, other than its own package and storage
- Start programs or run commands
- Open windows, or see what's on the screen
- See your open windows, apps or what you type elsewhere
- Read the clipboard
- Load compiled code, or QML modules that aren't [on the list](widgets.md)

Each extension runs in its own process with its own memory limit of 1 GB. If it stops answering, Dock-Ock restarts it. After three failed restarts it stays off and shows why.

## Ask for less

A shorter list is reviewed faster and installed more. If a feature needs a big permission and few people will use it, leave the feature out or make it a second extension.
