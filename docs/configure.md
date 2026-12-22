# Configure

[Back to the README](../README.md)

## Configure

**Claude Code.** If you use Claude, setup also asks whether Claude Code should know your wiki. Yes adds one marked block to `~/.claude/CLAUDE.md` and your notes folder to `permissions.additionalDirectories` in `~/.claude/settings.json`. Everything else in both files stays as it is, a copy of `settings.json` is kept as `settings.json.pentarch-yedek`, and a `settings.json` that doesn't parse is left alone. Re-running setup rewrites only that block.

**Keys.** `python -I setup.py --keys` lists every key in `secrets/keys.env` (only the last four characters show), and lets you add, replace, test and delete them. Adding a key for OpenRouter, Groq, NVIDIA or Anthropic walks you to the sign-up page and checks the key with a free call before saving it.

**Ready profiles.** `profiles/<name>.json` holds ready answers for the setup questions; `python setup.py --profile rizgar` starts from them (a first run offers the list). Anything you already configured wins over the profile, and you can still change every answer. Add your own file with the same keys as `pentarch.json`, plus `label`, `quick` and `claude_code`.

`~/.pentarch/pentarch.json` holds the settings. Anything you leave out falls back to the defaults in [`app/config.py`](../app/config.py), and the panel's Settings page edits the same file. Running `python setup.py` again is safe and keeps your memory files. The keys you'll most likely touch:

| Key | What it does |
|---|---|
| `agent.cli`, `fast_model`, `deep_model`, `light_model` | which agent and which models do the work |
| `agent.workers`, `agent.max_parallel` | helper CLIs and how many subtasks run at once |
| `agent.permission_mode` | `acceptEdits` (safer) or `bypassPermissions` (most routines need it) |
| `plan` | `pro`, `max` or `api`. `pro` keeps scheduled work small so your Claude Pro limit lasts (see Using with Pro) |
| `chat_api` | any OpenAI-compatible endpoint for cheap one-shot work. The key comes from the env var named in `key_env` or from `secrets/keys.env` |
| `council` | the council's seats. Add one with `python -I app/koltuk.py add NAME --preset NAME` (presets: `openrouter`, `groq`, `nvidia`, `freellmapi`, `ollama`, `lmstudio`, or `--agent`), or just ask the bot. `"model": "a,b"` falls back to `b` when `a` is rate-limited |
| `gateways` | e-mail, Discord, Slack and Signal doors; Slack and Discord answer only `owner_id`, Signal only `owner`; e-mail only reads senders in `allowed_from` whose mail passed DMARC or DKIM for exactly their domain at your own server (known for Gmail and Yandex; for others set `auth_server` to the name the Authentication-Results header starts with, or nothing is read), and leaves the rest of your inbox unread |
| `sandbox` | `{"backend": "docker", "network": false}`: the agent runs outside code through `app/kum.py` in a container (a fence under `acceptEdits` only). `{"backend": "ssh", "host": "box", "dir": "~/pentarch-work"}` runs them on another machine instead |
| `jobs_off` | routines that start switched off |
| `opportunities`, `job_boards` | filters for the hackathon and job watch (see the top of `app/firsat.py` and `app/kariyer.py`) |
| `github_user` | turns on PR tracking (needs `gh`) |
| `notify_apps` | Windows notification app id → label, e.g. `{"com.squirrel.Teams.Teams": "Teams"}` |
| `net_quota_gb` | monthly data cap; 0 turns quota mode off |
| `desktop_control`, `voice_replies`, `auto_reply` | switches for the riskier extras |
| `chat_daily_usd` | daily cap on chat spending; once it's reached, chat stops handing work to subagents. 0 means no cap |
| `audit` | the reply check (on by default, see Safety) |
| `shadow`, `push_to_talk`, `meeting` | the extras above |

### Turning on Slack, Signal or Discord

Full setup (`python setup.py`, not quick mode) asks about each one and saves the token for you. To do it by hand, add the block to `~/.pentarch/pentarch.json` and restart Pentarch. Save a token with `python -I app/koltuk.py key PENTARCH_SLACK_TOKEN` (hidden input, goes to `secrets/keys.env`), or send `key: PENTARCH_SLACK_TOKEN=xoxb-…` to the bot on Telegram, which deletes the message.

```json
"gateways": {
  "slack":   {"enabled": true, "channel_id": "C0123ABCD", "owner_id": "U0123ABCD"},
  "discord": {"enabled": true, "channel_id": "123456789012345678", "owner_id": "123456789012345678"},
  "signal":  {"enabled": true, "account": "+905551112233", "owner": "+905551112233"}
}
```

- **Slack:** make an app at api.slack.com/apps, give the bot `chat:write` plus `channels:history` (public channel), `groups:history` (private channel) or `im:history` (a DM), install it, and use the `xoxb-` bot token. Invite the bot to the channel (`/invite @name`). For a DM, turn on the Messages tab under App Home, and use the DM's id (starts with `D`) as `channel_id`. `owner_id` is your member id (profile → ⋯ → Copy member ID). Slack lets apps outside its Marketplace read a channel once a minute, so replies take up to a minute. Add `files:read` and files you send are saved to `~/.pentarch/gelen` for the agent to read. A reply inside a thread is read only if you tick "Also send to channel"; the answer goes back into that thread.
- **Discord:** a bot from discord.com/developers with Message Content intent on, token saved as `PENTARCH_DISCORD_TOKEN`; ids come from Developer Mode → right click → Copy ID.
- **Signal:** install [signal-cli](https://github.com/AsamK/signal-cli) and register or link a number to it. `account` is that number, `owner` is yours. If they're the same (signal-cli linked to your own phone), write to yourself in Note to Self and the reply comes back there. Group messages are ignored. Attachments are copied to `~/.pentarch/gelen`.
- The first poll only marks where the channel is; messages sent before Pentarch started are not answered. If a reply fails to send (network down, Slack hiccup), it's kept and sent before anything new is read; the question isn't asked to the model twice.

The prompts are plain markdown in `~/.pentarch`, and they're yours to edit:

| File | Holds |
|---|---|
| `profile.md` | who you are, your goals, what it may do without asking |
| `kurallar.md` | your rules (the name means "rules") |
| `memory.md` | what it has learned; tidied every night |
| `HEARTBEAT.md` | the checklist the heartbeat routine walks through |
| `wishlist.md` | things you'd like it to learn to do |
