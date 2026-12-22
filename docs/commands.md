# Telegram commands

[Back to the README](../README.md)

## Telegram commands

Plain chat covers most things: "remind me tomorrow at 10", "what did I say about X last week", "add a seat to the council". These words skip the model and work instantly:

| Send | What happens |
|---|---|
| `cancel` | stops the current run |
| `pause 2h` / `resume` | pauses automatic messages |
| `council: question` | convenes the council |
| `key: NAME_KEY=value` | stores an API key (name ends in `_KEY` or `_TOKEN`) in `secrets/keys.env` and deletes your message; it is never logged or shown to a model |
| `learn` / `approve N` / `reject N` | proposals from the learning loop |
| `/add note` | drops a note in the wiki's `raw/telefon/`; the nightly round files it into a page |
| `/ask question` | answers from your wiki only and names the pages it used |
| `/status` | the last wiki health scan |
| `internet` / `internet free` / `internet limited` | quota mode status and switch |
| `/test` | runs the end-to-end tests |

Turkish works too: `iptal`, `durdur 2 saat`, `konsey: soru`, `/ekle`, `/sor`, `/durum`, `anahtar:`.

From a shell (the agent uses these as well). `python` here is the venv's Python: activate the venv first, or write `.venv/bin/python` (`.venv\Scripts\python` on Windows). A command that fails exits with code 1, so scripts can check it.

```bash
python -I app/pentarch.py remind "2026-12-01 10:00" "text"
python -I app/pentarch.py task now "job"
python -I app/pentarch.py wait "where" "what"
python -I app/pentarch.py search "word"
python -I app/pentarch.py responsibility list
python -I app/kisi.py goster "name"   # what was already asked or told to someone, so a new session doesn't ask again
python -I app/yasak.py "text"         # exits 1 if it touches a topic or person you ruled out in memory.md
python -I app/denetim.py 7            # what the reply check flagged in the last 7 days
```
