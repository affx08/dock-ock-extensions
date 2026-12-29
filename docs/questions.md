# Questions

## Is Dock-Ock open source?

No. The extensions, these guides and the marketplace's tools are, and they're [on GitHub]({{repo}}).

## Is it free? What does it know about me?

It's free, at home and at work. [Dock-Ock's license](license.md) says what you may do with it. It has no account, no ads and no tracking, and [Privacy](privacy.md) lists every site it connects to.

## Why is my dock not blurred?

Plasma draws the live blur, for all windows. In Dock-Ock's settings, open **Appearance** and look under **Live blur**. If blur is off in Plasma, there's a button that turns it on. Then lower **Tint** to let more of it through. Solid and Paper docks cover everything, so they have no blur.

## Which Linux does it run on?

What counts is the desktop, not the distribution. Dock-Ock is made for **KDE Plasma 6 with Wayland**, and any distribution can have that. The [download](install.md) is for Arch Linux, CachyOS and others like them so far.

It doesn't run on other desktops, such as GNOME, Cinnamon or Xfce, because it asks Plasma for your windows and their live pictures. It also doesn't run on X11, Windows or macOS.

To see what you have, open **System Settings** and choose **About this System**.

## What else can the app do?

The dock on this website can't see your computer. The one in the app can:

- **See a window before you pick it.** Point at an app for live pictures of its windows. Point at a picture, and that window shows at full size.
- **Play and pause from the icon.** Point at an app that's playing something, and its artwork and controls rise out of the dock.
- **Counts and progress.** Unread messages, downloads and copies show on the icon of the app they belong to.
- **Get out of the way.** Hide it always, only when a window needs the space, or only in fullscreen.
- **One screen or all of them.** Keep it on the main screen, on every screen, or on the one you're using.
- **Your icon theme.** Icons come from the theme you chose in Plasma, and change with it.

## Can I use it already?

Yes, on CachyOS, Arch Linux and others like them. [Get Dock-Ock](install.md) has the download and the steps. Packages for other distributions aren't there yet.

## I've never written code. Can I make something?

Yes. A [dock](first-dock.md) needs no code at all. For a widget, [QML from zero](qml.md) teaches you the little you need.

## Who can publish?

Anyone with a GitHub account. Every extension goes through the same [review](review.md), ours included.

## Does it cost anything to publish?

No.

## Can I sell an extension?

Not through the marketplace. Everything in it can be installed for free, with its code in the open.

## Can I keep my code private?

Not in the marketplace, because people should be able to see what they run. Nothing stops you from using your own folder with `dock-ock ext dev`.

## Can I use React, Python or Rust?

No. Widgets are written in QML and JavaScript. Compiled code can't be loaded.

## Can a widget read a file or run a command?

No, and there's no permission for it. A widget can talk to a program of yours over the network, with `network:*`, if people type in its address themselves.

## Can a dock style change the icons themselves?

It can put them on a shape, tint them and take their colour away. The pictures come from the person's icon theme.

## Can I change somebody else's extension?

Suggest it on GitHub to its author. If they've gone quiet, publish your own version under your own name, if their license allows it, and say what's different.

## What happens to what my widget stored?

It stays on the person's computer. It's deleted when they remove the extension.

## Do you count installs?

No. There's no number to see, for you or for us. Dock-Ock doesn't report what people install.

## Where do I ask something else?

On GitHub, where Affan, who makes Dock-Ock, gets a message about it. You need a free account, and anyone can read what you write.

- [Report a bug]({{repo}}/issues/new?template=bug.yml) in Dock-Ock
- [Ask a question]({{repo}}/issues/new?template=question.yml)
- [Suggest an idea]({{repo}}/issues/new?template=idea.yml)
- [Something else]({{repo}}/issues/new?template=other.yml)

If you found a way to do harm with Dock-Ock or an extension, [report it privately]({{repo}}/security/advisories/new). Only we can read that, so nobody can misuse it before it's fixed.

If a widget or a dock from the marketplace is broken, use **Report a problem** on its page in the [marketplace](../marketplace/).

## Who is Affan?

The coolest person alive. It says so on the sticky note.
