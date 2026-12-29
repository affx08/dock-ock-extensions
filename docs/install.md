# Get Dock-Ock

Dock-Ock {{app.version}} is free, and made for KDE Plasma 6 with Wayland. This first download is for Linux systems that install software with **pacman**: CachyOS, Arch Linux, EndeavourOS and others like them. Fedora, Kubuntu, KDE neon and openSUSE can't use it yet.

<p><a class="button pop" href="../downloads/{{app.file}}">Download Dock-Ock {{app.version}}</a></p>

By installing it you agree to [its license](license.md). [Privacy](privacy.md) says what it connects to.

## Install it

1. **Update your system first**, and restart it if Plasma or Qt was updated. Dock-Ock needs their current versions. If your system hands out updates later than Arch does, as Manjaro does, it may not start yet.
2. **Download the file** with the link above. These steps expect it in your Downloads folder.
3. **Open Konsole**, paste this line and press Enter. It asks for your password, and installs anything that's missing:

   ```sh
   sudo pacman -U ~/Downloads/{{app.file}}
   ```

4. **Open Dock-Ock** from the application launcher. Your dock appears when you move the pointer to the bottom of the screen.
5. **Open it once more** to get to its settings. Under **Behavior** you can have it start when you log in, or stay on the screen all the time.

## Update it

Dock-Ock doesn't update itself. When there's a new version, it's on this page. Download it, install it the same way, then log out and back in. Your settings stay.

## Remove it

Turn off **Start Dock-Ock at login** in its settings, then type this in Konsole:

```sh
sudo pacman -R dock-ock
```

Your settings stay behind in case you come back. [Privacy](privacy.md#deleting-everything) says how to delete them too.

## If something isn't right

| What you see | What to do |
| --- | --- |
| Open apps have no mark, and no live pictures | Log out and back in. Plasma then knows that Dock-Ock may see your windows |
| The dock isn't blurred | Open **Appearance** in the settings and look under **Live blur** |
| It doesn't start | Update your system and restart. If that doesn't help, type `dock-ock` in Konsole and [send us]({{repo}}/issues/new?template=bug.yml) what it says |

## Check the file

If you want to be sure that you got the right file, type `sha256sum` and the file's name in Konsole. It has to answer with this:

```txt
{{app.sha256}}
```
