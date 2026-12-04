# Skills and agents

[Back to the README](../README.md)

## Skills and agents

[`skills/`](../skills/README.md) holds instructions the assistant follows for one kind of task, and [`agents/`](../agents) the Claude Code subagents some of them use.

| Skill | For |
|---|---|
| `konsey` | a structured verdict on one idea from four advisors and a judge |
| `ogret` | learning mode: you guess first, it explains, you write a small piece |
| `linkedin-post`, `linkedin-profile`, `linkedin-network`, `linkedin-analyze` | drafting posts, scoring the profile, outreach around your applications, and reading your own numbers |
| `cv` | a one-page CV for a posting, checked against rules |
| `apply` | filling an application form, checking it against your profile and sending it after your yes |

Setup writes a pointer for each skill into `~/.pentarch/beceriler`, so memory search attaches the right one when a request matches. With Claude Code it also copies them into `~/.claude/skills` and `~/.claude/agents`, so they work in any Claude Code session. It never overwrites a skill or agent you already have under the same name.
