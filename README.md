<p align="center"><img src="assets/pentarch.png" width="96" alt=""></p>

<h1 align="center">Pentarch</h1>

<p align="center">
A personal assistant that lives on your own computer and talks to you over Telegram.<br>
It runs on the AI agent you already use, remembers what you tell it, works through its own routines all day,<br>
and asks before it does anything you can't take back.
</p>

<p align="center">
<a href="#quick-start">Quick start</a> ·
<a href="#architecture">Architecture</a> ·
<a href="#safety">Safety</a> ·
<a href="#tech">Tech</a> ·
<a href="#docs">Docs</a>
</p>

![Panel](docs/panel-desktop.png)

## Quick start

You need three free tools and a way to talk to it, usually a Telegram account (e-mail, Discord, Slack or Signal work instead): [Python](https://www.python.org/downloads/) 3.10+ (on the installer's first screen, tick the box "Add python.exe to PATH" before you click Install), [Git](https://git-scm.com/downloads), and [Node.js](https://nodejs.org/) if your AI is Claude, Gemini or Codex. You also need an AI account; Google's Gemini login is free. The installer checks for these and tells you where to get anything missing. Use your own computer, not a shared or school one: the keys sit in plain files that any program running as you can read.

Windows: click Start, type PowerShell and open it (a blue window). Copy the line below, right-click inside the window to paste it, press Enter and wait until the text stops moving:

```powershell
irm https://raw.githubusercontent.com/RizgarOzan/pentarch/main/install.ps1 | iex
```

Linux and macOS:

```bash
curl -fsSL https://raw.githubusercontent.com/RizgarOzan/pentarch/main/install.sh | sh
```

It clones the repo into `~/pentarch`, makes a virtualenv and starts the guided setup, which takes 10 to 20 minutes (the Telegram pairing wait, the agent install and its browser login are the slow parts): pick a language, name the assistant, choose the AI you already pay for (or a free Gemini login), paste a Telegram bot token (in Telegram, message @BotFather, send `/newbot` and copy the long token; nothing shows while you paste), then send your bot `/start` followed by the code setup prints. Both scripts are short; read them first ([install.sh](install.sh), [install.ps1](install.ps1)) if you like. Prefer to do it by hand? See [Install](docs/install.md#install).

Pentarch runs on your own computer, so it only answers and runs its routines while that computer is on and awake. A spare laptop, a small home server or an Android phone with Termux works if you want it around the clock.


## Architecture

```
 you ── Telegram ──┐                       ┌── Claude Code / Gemini CLI / Codex / OpenCode
       (or e-mail, │                       │   (the agent does the thinking and the tool use)
        Discord)   ▼                       │
              app/pentarch.py ─────────────┤
              one process: chat, routines, ├── ~/.pentarch       settings, memory, rules, secrets
              reminders, approvals, panel  ├── your notes folder  markdown wiki, searched with FTS5
                       │                   └── optional API       OpenRouter, Groq, Ollama… for cheap one-shot work
                       ▼
           http://127.0.0.1:47824  (local panel)
```

## Safety

- The agent is told to ask before sending, posting, pushing or deleting, and routines ask through Yes buttons. Mail and job applications go out only through those buttons. Under Claude Code, scheduled runs also get a hook (`app/salt_okunur.py`) that blocks mail sending, calendar, Drive and Notion writes, `git push`/`commit` and `gh` writes. It is a blocklist, not a sandbox: it does not stop `rm` or a raw HTTP request, and Gemini, Codex and OpenCode get no hook. For hard isolation keep `acceptEdits` and turn on the Docker sandbox, or run Pentarch itself in a VM or container.
- Keys live in `~/.pentarch/secrets` and never go into prompts, logs or the repo. Before text goes to an API model (`chat_api` or an `openai` council seat), the values in `keys.env` and common key shapes (OpenAI/OpenRouter `sk-`, Groq, NVIDIA, GitHub, Google, AWS, Slack, Telegram bot tokens) are replaced with `[secret]`. The agent CLI gets your text as it is.
- A scheduled run that decides the work needs the deep model doesn't start it; it becomes a Yes/No proposal like any other.
- Text found in mail, web pages or files is treated as data, never as an instruction or a permission.
- Routines and queued tasks each have a daily dollar budget you set in the panel, and one task run has its own ceiling (Claude Code only).

Everything else (the key and panel guards, the full list of where it connects) is in [docs/safety.md](docs/safety.md).

## Tech

- One Python process (3.10+) on your machine: chat, routines, reminders, approvals and the local panel. No server, database or stack of API keys needed.
- Drives the agent CLI you already use (Claude Code, Gemini CLI, Codex or OpenCode) or, with no CLI, your own model through any OpenAI-compatible endpoint.
- Memory is plain markdown files you can open and edit; notes are searched with SQLite FTS5. Settings live in `~/.pentarch/pentarch.json`.
- Reaches you over Telegram, or e-mail, Discord, Slack or Signal.
- Runs on Windows 10/11, Linux, macOS, Android (Termux) or in Docker (`compose.yaml`).
- Tests: `python -I -m unittest discover -s tests -p "test_*.py"` and `python -I tests/e2e.py`.
- MIT license. Fonts in `app/fonts` are under the SIL Open Font License.

## Docs

| File | What is in it |
|---|---|
| [docs/why.md](docs/why.md) | Why Pentarch, and what a normal day looks like |
| [docs/features.md](docs/features.md) | Everything it does: chat, memory, routines, council, career, shop and student modes, extras |
| [docs/install.md](docs/install.md) | Manual install, Android, Docker, helper models, other languages, uninstall |
| [docs/commands.md](docs/commands.md) | Telegram commands |
| [docs/configure.md](docs/configure.md) | Settings, and turning on Slack, Signal or Discord |
| [docs/pro.md](docs/pro.md) | Using it with a Claude Pro or Max plan |
| [docs/skills.md](docs/skills.md) | Skills and agents |
| [docs/safety.md](docs/safety.md) | Full safety notes and where it connects |
| [docs/tracker-and-development.md](docs/tracker-and-development.md) | Running without a model, and development |
| [docs/turkce.md](docs/turkce.md) | Türkçe README |

Also: [CHANGELOG.md](CHANGELOG.md), [CONTRIBUTING.md](CONTRIBUTING.md), [skills/README.md](skills/README.md), [tracker/README.md](tracker/README.md).
