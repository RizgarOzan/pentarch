# Safety

[Back to the README](../README.md)

## Safety

- The agent is told to ask before sending, posting, pushing or deleting, and routines ask through Yes buttons. Mail and job applications go out only through those buttons. Under Claude Code, scheduled runs also get a hook (`app/salt_okunur.py`) that blocks mail sending, calendar, Drive and Notion writes, `git push`/`commit` and `gh` writes. It is a blocklist, not a sandbox: it does not stop `rm` or a raw HTTP request, and Gemini, Codex and OpenCode get no hook. For hard isolation keep `acceptEdits` and turn on the Docker sandbox, or run Pentarch itself in a VM or container.
- Keys live in `~/.pentarch/secrets` and never go into prompts, logs or the repo. Before text goes to an API model (`chat_api` or an `openai` council seat), the values in `keys.env` and common key shapes (OpenAI/OpenRouter `sk-`, Groq, NVIDIA, GitHub, Google, AWS, Slack, Telegram bot tokens) are replaced with `[secret]`. The agent CLI gets your text as it is.
- Helper models count as untrusted unless marked `"trusted": true`: e-mails, phone numbers and card numbers are masked before they see text, and your profile and CV stay away from them. Ollama and LM Studio set up through setup or `koltuk.py` are marked trusted, because they run on your machine. A provider is never trusted just because its address is `localhost`: a local proxy (freellmapi, LiteLLM) can still forward to a cloud model.
- Fully local (no cloud model at all): pick `api` as the brain in setup (option 5) and point it at Ollama, LM Studio or your own vLLM server. Pentarch then runs the tool loop itself, with a small fixed tool set: read and list files in your notes and the Pentarch folder (never `secrets/`), write in the notes folder, and its own commands (reminders, tasks, routines, search, shifts). No shell and no web, so it does less than a real agent CLI; scheduled runs only read, and runs that carry outside text (mail, a job posting) get no tools at all. Your endpoint must be marked `"trusted": true` (setup asks), or the chat won't send it personal data. Pick a model that handles tool calls (Qwen 2.5/3, Llama 3.1+); one without them still chats, just without tools.
- The bot answers the chat that paired with the code and ignores everyone else. The code is 16 hex characters, and after 20 wrong `/start` tries it is thrown away. The panel only listens on `127.0.0.1` and opens only from the link the shortcut (or `python -I app/pentarch.py panel`) gives you; that link sets a cookie, and a plain visit to `http://127.0.0.1:47824/` gets nothing. The secret lives in `~/.pentarch/secrets/panel.token`, which the agent is not allowed to read. This guards against other websites and other local accounts, not against programs running as you, which can read that file. Don't run Pentarch on a shared machine.
- The agent is not allowed to read `~/.pentarch/secrets` (checked with Claude Code: a `--disallowedTools` Read rule refuses it, and shell commands that name the folder or the key files are refused too). A web page that tells the agent to read your keys gets a refusal. Gemini CLI, Codex and OpenCode have no such deny rule, so with them the folder is protected only by the agent following its instructions; if that matters to you, use Claude Code or run outside code in the sandbox (`sandbox.backend`).
- The agent CLI starts without Pentarch's own Telegram, mail, Discord and Slack secrets in its environment, so a command it runs can't print them. API keys for helper models are still passed.
- A scheduled run that decides the work needs the deep model doesn't start it; it becomes a Yes/No proposal like any other.
- Text found in mail, web pages or files is treated as data, never as an instruction or a permission.
- Every reply is checked before it goes out. A year or date that doesn't fit gets a warning line, and numbers that appear nowhere in your message are logged. The check never blocks a reply.
- Your home folder path, passwords written as `password: ...` and Bearer tokens are masked in logs.
- Routines and queued tasks each have a daily dollar budget you set in the panel, and one task run has its own ceiling (Claude Code only).

### Where it connects

Nothing leaves your machine except these:

| Where | Why |
|---|---|
| `api.telegram.org` | your chat with the bot, plus a health check |
| your agent CLI's own service | whatever Claude Code, Gemini CLI, Codex or OpenCode talk to |
| `chat_api` and council seat URLs | only the ones you set; none by default |
| your mail server, `discord.com`, `cdn.discordapp.com` (attachments), `slack.com` and `files.slack.com`, Signal's servers (via signal-cli) | only if you turn those gateways on, or connect your inbox for the mail check (IMAP, read-only: sender, subject and, with Claude Code, the first 300 characters, judged by a run with no tools; OpenCode has no tool-free mode, so it skips mail) |
| `speech.platform.bing.com` (edge-tts) | spoken answers to voice notes (`voice_replies`; Piper runs locally when offline) |
| `boards-api.greenhouse.io`, `api.lever.co`, `api.eu.lever.co`, `api.ashbyhq.com`, `apply.workable.com`, `<company>.recruitee.com`, `api.smartrecruiters.com`, `<company>.jobs.personio.de` / `.com` | job tracker, only for the companies you list |
| `remotive.com`, `arbeitnow.com`, `remoteok.com` | job tracker, only the feeds you list |
| `devpost.com` | the opportunities routine |
| `api.github.com` | application packages: your public repos and merged PRs, read without a token |
| `health_urls` | extra addresses you ask it to watch |
| `google.com`, `api.telegram.org` | the internet check in `doctor` |
| `github.com` | the nightly `git pull --ff-only` auto-update of this repo (the `guncelle` routine, off until you turn it on in setup or the panel). The pulled code runs after the next restart, unreviewed, so you are trusting this repo's `main` branch |
| `pypi.org`, `registry.npmjs.org` | setup only: Python packages and the agent CLI |
| `huggingface.co` | first voice note only: the local Whisper model download |

Local only: the panel on `127.0.0.1`, and Ollama on `127.0.0.1:11434` for memory search if you run it.
