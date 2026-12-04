# Without a model, and development

[Back to the README](../README.md)

## Without a model

The job tracker needs no agent and no API key. If setup finds no agent CLI it says so and lets you carry on or stop; these two commands work either way, on any machine with Python:

```bash
python -I tracker/scan.py --config tracker/config.json    # pulls your job boards and feeds, scores each posting 1-5 (0 = dropped)
python -I tracker/build.py --config tracker/config.json   # writes the offline dashboard to tracker/out/index.html
```

`tracker/config.json` comes from the career step of setup (when you answered yes to the job question), or from `python tracker/build.py --init`; run that first if the file is missing. Scoring is a fixed rule set (title, location, years asked, your skills, how fresh the posting is), so two runs on the same boards give the same answer. [`tracker/README.md`](../tracker/README.md) has the config, the rules and the file formats.

## Development

```bash
python -I -m unittest discover -s tests -p "test_*.py"   # unit tests, no network, no model (more in CONTRIBUTING.md)
python -I tests/e2e.py                                      # end-to-end against a fake Telegram and a fake agent
```

Some internal names are Turkish (routine names like `sabah` for the morning brief, files like `kurallar.md`). The project started in Turkish and renaming every file would break existing installs. Everything you see as a user follows your language setting.

MIT license. Fonts in `app/fonts` are under the SIL Open Font License.

---
