# Using with Pro

[Back to the README](../README.md)

## Using with Pro

On a Pro or Max plan, Claude Code draws from the same usage limits as claude.ai and Claude Desktop: one window that resets every 5 hours and one weekly cap. You can see both under Settings > Usage, or with `/usage` in Claude Code. Max gives 5 or 20 times what Pro does. If `ANTHROPIC_API_KEY` is set in your environment, Claude Code bills the API instead of your plan. Pentarch's routines run in the background all day, so on Pro they can eat into the budget you wanted for your own chats.

`setup.py` asks which plan you're on. With `"plan": "pro"`:

- Scheduled runs start lean. They skip your user settings, CLAUDE.md, plugins and skills, and only load the built-in tools they use. Connector tools stay deferred behind ToolSearch. The read-only hook still applies.
- The heartbeat and the other interval routines run half as often. The fixed-time ones (morning, evening, memory, board, update) keep their times.
- The nightly wiki round runs on the light model, and discovery starts switched off. You can turn it on from the panel.
- Daily caps drop to $2 for routines and $8 for tasks, plus one initiative a day. These are the API-equivalent figures from claude's own cost report, used as a gauge. You aren't billed for them.
- The chat starts a fresh session sooner, at about 60k tokens of context, because every turn re-reads the whole context.
- When claude reports that the limit is reached, Pentarch pauses routines and tasks until the reset time it reads from the error and sends you one message about it.

Here is what I measured on 2026-11-15, running the real routine prompts through the same code path, with tokens per run including cache reads:

| Routine | `max` | `pro` | Output |
|---|---|---|---|
| heartbeat | 224k | 41-44k | same (`-`, nothing to report) |
| morning | 174k | 72k | same structure, a real item picked |
| evening | 168k | 63k | same structure |
| wiki round | 368k | 127k | same notes filed and the same question asked |

An empty run went from 54-59k tokens to about 10k. Leaving ToolSearch out made it worse: every connector schema loaded and one empty turn cost 186k. I also tried the heartbeat on haiku and dropped it, because one of two runs sent a "nothing new" message where sonnet stays quiet.

Sources: [Claude Code with Pro or Max](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-or-max-plan), [usage limits](https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work), [Max plan](https://support.claude.com/en/articles/11049741-what-is-the-max-plan), [pricing](https://claude.com/pricing), [model config](https://code.claude.com/docs/en/model-config), [costs](https://code.claude.com/docs/en/costs).
