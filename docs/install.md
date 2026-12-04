# Install

[Back to the README](../README.md)

## Install

You need Windows 10/11, Linux, macOS or an Android phone (see below), Python 3.10+, [Node.js](https://nodejs.org/) (npm installs the agent CLI), [git](https://git-scm.com/downloads) and a Telegram account, or one of the other doors (e-mail, Discord, Slack, Signal) set up in full setup instead. If the agent CLI isn't installed or logged in yet, setup offers to do both.

| | Windows | Linux / macOS | Android (Termux) |
|---|---|---|---|
| Chat, memory, routines, council, career tracker, panel | yes | yes | yes |
| Starts by itself | startup shortcut | systemd user service / launchd agent | Termux:Boot |
| Push-to-talk (F9), desktop control, Windows notification reading, `net.py` | yes | no | no |

The Linux and macOS path is newer and has had less use than Windows. CI runs the tests on all three systems; if something breaks on yours, please open an issue.

| Agent CLI | What you get |
|---|---|
| Claude Code | every feature, including the budget and safety hooks and the one-session-all-day chat |
| Gemini CLI | the chat in one session per day; free quota with a Google login |
| Codex | the chat in one session per day; uses your ChatGPT account |
| OpenCode | the chat in one session per day; runs on your own key, including OpenRouter's free models |

On the three non-Claude CLIs there are no budget caps or safety hooks, and the agent's own sandbox may stop it from writing into `~/.pentarch`. Reminders and routines you ask for in chat still get saved: the agent writes a `REMIND:` or `ROUTINE:` line and Pentarch stores it and tells you what it stored. Pentarch has no general "send this e-mail" action; outgoing mail is limited to job applications and follow-ups, each sent only after your Yes.

```bash
git clone https://github.com/RizgarOzan/pentarch.git
cd pentarch
python -m venv .venv
.venv\Scripts\python setup.py      # Linux/macOS: .venv/bin/python setup.py
```

Calling the venv's Python by its path skips `activate`, which PowerShell blocks on many Windows machines.

Setup talks you through it in English or Turkish, shows "Step 3/6" as it goes, and checks each piece. It first says whether Python, git and npm are there and where to get whatever is missing.

**Quick setup** is the default. It asks the questions below and takes the default for everything else:

1. **The basics:** your name and the assistant's name.
2. **The agent**, the program the assistant runs to think. Not sure? Claude if you pay for Claude, otherwise Gemini (free with a Google account). If it isn't installed, setup offers to run the `npm i -g` line for you. Then it sends a one-word test; if the login is missing it tells you what to type, can open a login window, and tests again when you're done. With Claude it also asks your plan.
3. **Telegram:** make a bot with @BotFather (`/newbot`) and paste the token. Easiest is to open web.telegram.org on the computer and copy it from there.
4. **Free keys:** OpenRouter and Groq (free tiers), then NVIDIA (trial credits that run out), one at a time. In quick setup the default answer is no; say yes and it opens that service's key page in your browser (NVIDIA's is on build.nvidia.com) and walks you through it. They're optional: the assistant hands them cheap jobs and they sit on the council.
5. **Installing:** one yes/no on whether you're looking for a job or internship (yes asks the career questions below; pick `intern` for internships only, and a place in Turkey offers Turkish company boards), and one on whether the assistant may read your inbox (Gmail needs an app password; it walks you through it). The shop and freelancer questions below are in detailed setup only.
6. **A few yes/no's with defaults:** one sentence about what you do, nightly auto-update, a starter wiki folder, and whether to download the 300 MB voice package (say no on a slow or metered line). On Windows it also adds a startup shortcut and a desktop shortcut and tells you so; with Claude it copies the bundled skills and sub-agents into `~/.claude`.
7. **Pairing and start:** it opens a `t.me` link to your bot. Press Start in Telegram, setup sees it and the bot says hello. Then it offers to start the assistant in the background.

**Detailed setup** (answer "no" to the first question) also asks for the notes folder, the three models, the permission mode, another API (Ollama, LM Studio or your own URL), council seats, career filters, MCP servers (handed to whichever agent CLI you picked: Claude Code, Gemini CLI, Codex or OpenCode), the routines and the shortcuts. `insa` (nightly self-build) and `posta` (mail check) start off either way. You can run setup again any time; it keeps what you already set. If you stop halfway, start over: it doesn't resume, but once a run has finished its answers come back as the defaults.

**Getting the keys.** For every key it asks for, setup says what the service is, whether you need it and whether it has a free tier, prints the sign-up and key pages, offers to open the page in your browser, and lists the steps. When you paste the key it checks the format, then makes one free call to see the service takes it. If it doesn't, it says why and lets you paste again. Press Enter on an empty prompt to skip an optional key; run setup again later to add it.

| Service | What for | Needed? | Free tier | Sign up | Key page |
|---|---|---|---|---|---|
| Telegram | the bot you chat with | yes, to chat over Telegram | free | [telegram.org/apps](https://telegram.org/apps) | [@BotFather](https://t.me/BotFather), send `/newbot` |
| OpenRouter | cheap jobs, council seats | optional | `:free` models, 20 a minute and 50 a day | [openrouter.ai](https://openrouter.ai/) | [openrouter.ai/keys](https://openrouter.ai/keys) |
| Groq | cheap jobs, voice notes | optional | free plan | [console.groq.com](https://console.groq.com/) | [console.groq.com/keys](https://console.groq.com/keys) |
| NVIDIA | cheap jobs, council seats | optional | trial credits | [build.nvidia.com](https://build.nvidia.com/) | [API keys](https://build.nvidia.com/settings/api-keys) |
| Anthropic | Claude on pay as you go (`plan = api`) | only for `plan = api` | none, you add credit | [platform.claude.com](https://platform.claude.com/) | [settings/keys](https://platform.claude.com/settings/keys) |
| Ollama, LM Studio | models on your own computer | optional | free, no key | [ollama.com/download](https://ollama.com/download), [lmstudio.ai](https://lmstudio.ai/) | none |

The same guide runs when you add a council seat with `python -I app/koltuk.py add`. NVIDIA's key isn't test-called, because its model list is public and a chat call would spend credit.

Settings, memory and keys go to `~/.pentarch`. Only the job tracker's own files (`tracker/config.json`, `profile.json`, `data/`, all gitignored) stay in the clone. Setup adds a startup shortcut that uses the Python you ran it with, so run it from the venv. It offers to install `requirements.txt`; about 300 MB of that is the optional local voice stack.

**First run.** If you didn't let setup start it, copy the line setup printed after "Start it with" and run it. It uses the venv's Python by its full path, so it works from any folder. By hand it is:

```bash
.venv\Scripts\python -I app/pentarch.py      # Linux/macOS: .venv/bin/python -I app/pentarch.py
```

If you skipped the pairing, send your bot `/start <code>` with the code setup showed you. It is also in `~/.pentarch/secrets/telegram-pair.txt`, and the console reminds you while there is no owner. The chat that sends the right code becomes the owner; everyone else is ignored.

**Checking and updating.** `python -I app/pentarch.py doctor` checks the config, the notes folder, the agent CLI, ffmpeg, the Telegram token, every key the config names (by name only; it never prints a value) and the two ports, and marks each line `OK`, `--` (skipped) or `!!` (fix this); with any `!!` it ends by telling you to fix them and run it again. It also checks the internet, and on Windows it looks for app crashes in the last day, nearly full drives and VPN adapters. `python -I app/pentarch.py update` runs `git pull --ff-only`, but only when the clone has no local changes; a running Pentarch restarts itself when the code changes. `python -I app/pentarch.py backup [file.zip]` zips notes, memory, routines and config into one file; the `secrets/` folder with your keys is left out.

**Auto-update.** The `guncelle` routine, off by default (turn it on in setup or the panel), does that same update every night at 05:10 and sends you the list of what changed when a new version came in. After the restart Pentarch installs any new or changed skills by itself (`python -I setup.py --upgrade`); a skill you edited yourself is left alone. New numbered rules from the template are added to your `kurallar.md` (the old file is kept as `kurallar.md.bak`); your own rules stay as they are. Files you added to the folder don't block the update. If tracked files have local changes it skips the pull and only logs it, so your edits are never overwritten. To turn it off, answer "no" to the auto-update question in `python -I setup.py`, or add `guncelle` under Settings > Disabled routines in the panel.

**Updating an older install.** Installs from before auto-update existed need one manual update; after that the nightly routine takes over. If you use an AI coding agent (Claude Code, Codex, Cursor and so on), open it in your Pentarch folder and paste this:

```text
This folder is my Pentarch install. Run `git status`. If there are local changes, list them and ask me what to do before touching anything. If it is clean, run `git pull --ff-only`, tell me in a few lines what changed (`git log --oneline` from the old commit to the new one), then run `python -I setup.py` and walk me through any new questions. Don't delete or reset anything.
```

Without an agent, in the Pentarch folder: `git pull --ff-only`, then `python -I setup.py`.

### On an Android phone, no computer

The phone can run it. Install Termux and Termux:Boot from F-Droid (the Play Store build is outdated), then in Termux:

```bash
pkg install python nodejs git ripgrep procps
termux-setup-storage
npm i -g @google/gemini-cli --ignore-scripts
gemini
git clone https://github.com/RizgarOzan/pentarch.git && cd pentarch && python setup.py
```

- `--ignore-scripts` skips a native build that fails on Termux. If Gemini's search later says `spawn rg ENOENT`, link Termux's ripgrep over the bundled one.
- Log in to `gemini` with a Google account, not an API key: the login gives about 1,000 requests a day and 60 a minute; a free key gives 250 a day.
- Setup notices Termux, puts the wiki in `Documents/wiki` so Obsidian on the same phone can open it, and offers a boot script that starts Pentarch with the phone and restarts it 30 seconds after it dies.
- Keep Android from killing it at night: take Termux out of battery optimisation (Settings > Apps > Termux > Battery > Unrestricted). On Android 14+ also turn on Developer options > "Disable child process restrictions"; Android 12-13 need an adb command for the same thing. Open the Termux:Boot app once, or it never runs the boot script.
- No wiki yet? Setup creates an empty one and can back its history up to a private GitHub repo you make first.

iPhone can't do this: iOS doesn't let an app keep a server running. Use an old Android phone or any always-on computer. I tested this path on Windows with the Windows-only parts switched off, not on a real phone yet.

### In Docker, on a server or NAS

```bash
git clone https://github.com/RizgarOzan/pentarch.git && cd pentarch
mkdir -p pentarch-data notes                    # make them yourself, or Docker creates them owned by root
# the container runs as uid 1000; on a host where you are someone else: sudo chown -R 1000:1000 pentarch-data notes
docker compose run --rm pentarch python setup.py   # answer first; start it only after this
docker compose up -d
docker compose exec pentarch python -I app/pentarch.py panel   # prints the panel link
```

- The image bakes in Claude Code by default. `PENTARCH_AGENT_CLI=gemini` (or `codex`, `opencode`, `none`) before `docker compose build` picks another; `none` is for `agent.cli` `api` with your own key or a local model. `PENTARCH_VOICE=false` leaves out voice and makes the image a lot smaller.
- Log the CLI in once with `docker compose run --rm pentarch claude` (or `gemini`). The login lives in the `home` volume and survives rebuilds.
- Copy `.env.example` to `.env` and set `TZ` to your timezone (the default is UTC, so the 08:30 routines would run at the wrong hour).
- Update: `git pull && docker compose build && docker compose up -d`. Setup is not needed again unless the release notes say so.
- Config, keys and memory are in `./pentarch-data`; notes in `./notes`, or point `PENTARCH_NOTES` at an existing folder. Back up `pentarch-data`. The career tracker's board and application records live in the `home` volume (`tracker-state`), not there.
- The panel is published on the host's `127.0.0.1:47824` only. To reach it from another machine, use an SSH tunnel or Tailscale, not a public port.
- Ollama or LM Studio on the same host: use `http://host.docker.internal:11434/v1` as the base URL.
- Things that need a desktop don't work in the container: the Windows-only parts, opening the panel in a browser for you, and the `docker` sandbox for `kum` (the container already keeps it off your host; use `ssh` for a separate box).
- I haven't built this image myself yet; the files are checked by the test suite, not by a real `docker build`.

### Claude leads, helpers widen

Set `agent.cli` to `claude` and list helper CLIs in `agent.workers`, for example `["gemini", "codex"]`. Claude stays the one you talk to and the one that decides. When a job splits, it runs `alt.py` with up to `agent.max_parallel` subtasks (8 by default) spread over the helpers, and checks each answer before it uses it. A helper that fails has its task redone on Claude.

Tasks can start with a ready role: `arastirmaci:` (researcher), `okuyucu:` (reader), `hata_avcisi:` (bug hunter), `testci:`, `elestirmen:` (critic), `yazar:` (writer), `ozetci:` (summariser), `wiki:`, `veri:` and more. `python -I app/alt.py --roller` lists them all. Roles that need judgement (`kodcu`, `guvenlik`, `dogrulayici`, `planlayici`) always stay on Claude.

**Other languages.** Setup, the panel and the fixed bot messages come in English or Turkish. At the first setup question pick `3` and type a language (`Deutsch`, `Español`, `Français`...): the assistant then writes to you in it, the CV and cover letter default to it (German, Spanish) and voice replies use a matching voice. Typed commands such as `help` and `cancel` stay English and Turkish; `hilfe`, `ayuda` and `aide` also open the help.

## Uninstall
Pentarch keeps everything in two places: the folder you cloned and `~/.pentarch` (settings, keys, ledger; the notes folder is separate and yours). To remove it:
1. Stop it, then delete the startup entry: Windows `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Pentarch.lnk` and the desktop shortcut; Linux `systemctl --user disable --now pentarch` and delete `~/.config/systemd/user/pentarch.service`; macOS `launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.pentarch.plist` and delete that file.
2. Delete the cloned folder and `~/.pentarch`. Docker: `docker compose down -v`.
3. Revoke the keys you gave it (bot token in @BotFather, mail app password, API keys). Deleting the files does not revoke them.
The installer's own installs (Python, Git, Node, the agent CLI) are ordinary programs; remove them the usual way if nothing else needs them.
