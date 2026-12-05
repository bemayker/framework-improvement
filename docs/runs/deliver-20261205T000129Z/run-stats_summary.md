# Run statistics, run

Generated 2026-12-05 00:49 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 48m20s | 565 | 1164 | 2.36 | 16 | 435.1K |  | 365.6K |  | 0.952 | claude-opus-5-5 | 98/75/281 (exec 72% of wall) | 4.30/2.16/1.83 |  |

Wall is this run's last step end minus its first step start; steps sum to 48m20s.

Exec turns took 34m44s of round trip (command plus model time, ADR 0006 section 2): 72% of wall.

CI wait: 5m08s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m12s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a176b899b49145ffe | mayker-dev:builder | deliver | 5 | 6 | 21 | 4.2 | 2/2/1 | 5.00/5.00/1.00 | 7.2K | 61.1K | 72.6K | 0.84 | claude-sonnet-5-5 |  |
| agent-a19bf52f1478126cb | mayker-dev:reviewer | deliver | 5 | 5 | 24 | 6.0 | 4/0/0 | 6.00/n/a/n/a | 8.3K | 58.7K | 76.6K | 0.773 | claude-opus-5-5 |  |
| agent-a1d85272962102a7b | mayker-dev:reviewer | deliver | 5 | 3 | 17 | 8.5 | 2/0/0 | 8.50/n/a/n/a | 4.8K | 45.3K | 62.2K | 0.616 | claude-opus-5-5 |  |
| agent-a2532a7ec0ca42859 | mayker-dev:builder | deliver | 5 | 6 | 11 | 2.2 | 1/1/3 | 3.00/2.00/2.00 | 4.8K | 55.6K | 62.8K | 0.854 | claude-sonnet-5-5 |  |
| agent-a2591f9c14a440fa6 | mayker-dev:planner | deliver | 5 | 11 | 33 | 3.3 | 1/2/7 | 8.00/2.00/3.00 | 13.7K | 86.7K | 103.6K | 0.906 | claude-opus-5-5 |  |
| agent-a2776e6c82daeff86 | mayker-dev:orchestrator | deliver | 5 | 5 | 10 | 2.5 | 1/1/2 | 7.00/1.00/1.00 | 3.7K | 53.1K | 58.5K | 0.83 | claude-fable-5-2 |  |
| agent-a2a47ba73268fe0e7 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 439 | 40.2K | 47.3K | 0.724 | claude-sonnet-5-5 |  |
| agent-a2ed7955ac12943b8 | mayker-dev:builder | deliver | 5 | 6 | 20 | 4.0 | 2/1/2 | 6.00/6.00/1.00 | 7.1K | 65.0K | 76.2K | 0.841 | claude-sonnet-5-5 |  |
| agent-a353b5d3b7dc97531 | mayker-dev:builder | deliver | 5 | 8 | 14 | 2.0 | 2/1/4 | 4.50/1.00/1.00 | 3.1K | 58.0K | 63.6K | 0.893 | claude-sonnet-5-5 |  |
| agent-a3eef00a681bb4742 | mayker-dev:builder | deliver | 5 | 8 | 33 | 4.71 | 2/1/4 | 8.00/13.00/1.00 | 10.6K | 71.3K | 82.9K | 0.855 | claude-sonnet-5-5 |  |
| agent-a4742db31f0032dff | mayker-dev:builder | deliver | 5 | 3 | 8 | 4.0 | 2/0/0 | 4.00/n/a/n/a | 1.7K | 54.3K | 68.5K | 0.665 | claude-sonnet-5-5 |  |
| agent-a4b789e6d7706e33c | mayker-dev:builder | deliver | 5 | 14 | 29 | 2.23 | 3/1/9 | 3.00/5.00/1.67 | 7.0K | 64.8K | 72.8K | 0.935 | claude-sonnet-5-5 |  |
| agent-a511a07cb40bd3e3e | mayker-dev:orchestrator | deliver | 3 | 12 | 27 | 2.45 | 2/3/6 | 2.50/1.00/3.17 | 11.8K | 99.2K | 117.5K | 0.901 | claude-fable-5-2 |  |
| agent-a54b3987a3f103aac | mayker-dev:orchestrator | deliver | 5 | 10 | 20 | 2.22 | 1/3/4 | 6.00/1.67/2.00 | 7.1K | 82.8K | 96.8K | 0.899 | claude-fable-5-2 |  |
| agent-a5acb382d7e72fdba | mayker-dev:builder | deliver | 5 | 10 | 28 | 3.11 | 3/2/4 | 3.00/5.00/2.25 | 8.2K | 69.3K | 80.3K | 0.904 | claude-sonnet-5-5 |  |
| agent-a6088c57fdfc0b76e | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 2/0/2 | 2.50/n/a/4.00 | 6.0K | 62.8K | 87.4K | 0.765 | claude-fable-5-2 |  |
| agent-a63e674a830ed771a | mayker-dev:builder | deliver | 5 | 3 | 2 | 1.0 | 1/0/1 | 1.00/n/a/1.00 | 778 | 37.8K | 40.1K | 0.77 | claude-sonnet-5-5 |  |
| agent-a655993b5cb9cb35e | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 2.50/2.00/2.00 | 5.2K | 57.1K | 65.5K | 0.871 | claude-sonnet-5-5 |  |
| agent-a6c3d9f9710cb0ef6 | mayker-dev:orchestrator | deliver | 5 | 4 | 10 | 3.33 | 1/1/1 | 7.00/2.00/1.00 | 3.1K | 49.9K | 55.8K | 0.72 | claude-fable-5-2 |  |
| agent-a77c9ef6efa0cb1a5 | mayker-dev:orchestrator | deliver | 5 | 5 | 14 | 3.5 | 1/1/2 | 7.00/2.00/2.50 | 4.1K | 53.4K | 60.3K | 0.825 | claude-fable-5-2 |  |
| agent-a82f601c691d6d7fd | mayker-dev:orchestrator | deliver | 5 | 5 | 14 | 3.5 | 1/1/2 | 8.00/2.00/2.00 | 3.9K | 49.6K | 56.2K | 0.828 | claude-fable-5-2 |  |
| agent-a85ebea2835a00158 | mayker-dev:builder | deliver | 5 | 10 | 19 | 2.11 | 2/2/5 | 5.00/2.00/1.00 | 4.9K | 61.8K | 67.7K | 0.913 | claude-sonnet-5-5 |  |
| agent-a88885e865f49d6d0 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/1/3 | 3.00/2.00/1.33 | 5.1K | 56.8K | 64.3K | 0.873 | claude-sonnet-5-5 |  |
| agent-a89adf88000010ef2 | mayker-dev:reviewer | deliver | 5 | 3 | 23 | 11.5 | 2/0/0 | 11.50/n/a/n/a | 8.1K | 50.9K | 77.3K | 0.559 | claude-opus-5-5 |  |
| agent-a8d0f23e5ea81bdc9 | mayker-dev:orchestrator | deliver | 8 | 5 | 22 | 5.5 | 0/0/4 | n/a/n/a/5.50 | 12.1K | 58.6K | 72.2K | 0.8 | claude-fable-5-2 |  |
| agent-a8f3d2b3ee5926e7b | mayker-dev:orchestrator | deliver | 5 | 5 | 14 | 3.5 | 1/1/2 | 7.00/2.00/2.50 | 4.8K | 48.4K | 53.7K | 0.834 | claude-fable-5-2 |  |
| agent-a94c0a1accb14cfa3 | mayker-dev:builder | deliver | 5 | 12 | 26 | 2.36 | 1/1/8 | 7.00/3.00/1.88 | 5.4K | 66.3K | 72.5K | 0.926 | claude-sonnet-5-5 |  |
| agent-a9a2146179877f3a3 | mayker-dev:builder | deliver | 5 | 7 | 17 | 2.83 | 2/2/2 | 4.00/2.50/2.00 | 5.5K | 59.7K | 67.2K | 0.873 | claude-sonnet-5-5 |  |
| agent-a9f59d22f9642518a | mayker-dev:orchestrator | deliver | 5 | 8 | 18 | 2.57 | 2/1/4 | 3.50/2.00/2.25 | 5.1K | 60.0K | 71.0K | 0.88 | claude-fable-5-2 |  |
| agent-aa17c38935bccca91 | mayker-dev:planner | deliver | 5 | 11 | 31 | 3.1 | 2/1/7 | 4.50/2.00/2.86 | 14.4K | 86.6K | 107.3K | 0.902 | claude-opus-5-5 |  |
| agent-aa4d61998398eef4c | mayker-dev:planner | deliver | 5 | 13 | 30 | 2.5 | 1/4/7 | 9.00/1.50/2.14 | 13.4K | 86.1K | 98.2K | 0.912 | claude-opus-5-5 |  |
| agent-aa77f66d3d1c6b9b1 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 2/1/2 | 5.50/2.00/2.00 | 4.8K | 57.6K | 67.8K | 0.843 | claude-fable-5-2 |  |
| agent-aadb1b57e8f50357a | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 652 | 40.4K | 47.6K | 0.722 | claude-sonnet-5-5 |  |
| agent-aaed4bcb2f5c4f08b | mayker-dev:builder | deliver | 5 | 7 | 14 | 2.33 | 2/1/3 | 4.50/1.00/1.33 | 3.2K | 61.7K | 68.9K | 0.873 | claude-sonnet-5-5 |  |
| agent-ac40365c286c778d6 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 1/1/3 | 7.00/2.00/1.67 | 5.3K | 56.3K | 63.0K | 0.853 | claude-fable-5-2 |  |
| agent-ac48523c6deea7138 | mayker-dev:planner | deliver | 5 | 10 | 31 | 3.44 | 2/1/5 | 5.00/2.00/2.00 | 14.9K | 85.4K | 103.7K | 0.878 | claude-opus-5-5 |  |
| agent-ac64304f875d56585 | mayker-dev:orchestrator | deliver | 5 | 6 | 15 | 3.0 | 2/1/2 | 4.50/2.00/2.00 | 5.1K | 51.5K | 58.8K | 0.809 | claude-fable-5-2 |  |
| agent-acdbd155af28568e7 | mayker-dev:orchestrator | deliver | 5 | 9 | 24 | 3.0 | 1/2/4 | 6.00/3.50/2.00 | 9.1K | 87.2K | 105.2K | 0.883 | claude-fable-5-2 |  |
| agent-acf0e35682c9be39d | mayker-dev:reviewer | deliver | 5 | 5 | 17 | 5.67 | 3/0/0 | 5.67/n/a/n/a | 8.3K | 53.0K | 66.4K | 0.749 | claude-opus-5-5 |  |
| agent-acf20dcaccd8510af | mayker-dev:builder | deliver | 5 | 7 | 15 | 2.5 | 2/1/3 | 4.50/2.00/1.33 | 5.2K | 66.3K | 76.6K | 0.865 | claude-sonnet-5-5 |  |
| agent-ad758e8486fdda5aa | mayker-dev:planner | deliver | 5 | 11 | 39 | 3.9 | 1/2/7 | 7.00/1.50/4.14 | 18.1K | 90.2K | 108.9K | 0.905 | claude-opus-5-5 |  |
| agent-adf6599893a8dbc86 | mayker-dev:orchestrator | deliver | 5 | 7 | 22 | 3.67 | 2/1/3 | 5.00/2.00/3.33 | 7.5K | 63.7K | 75.1K | 0.862 | claude-fable-5-2 |  |
| agent-ae51fb0fb94beb9c0 | mayker-dev:reviewer | deliver | 5 | 3 | 19 | 9.5 | 2/0/0 | 9.50/n/a/n/a | 5.4K | 44.9K | 60.7K | 0.55 | claude-opus-5-5 |  |
| agent-ae609e07fbd285396 | mayker-dev:builder | deliver | 5 | 6 | 8 | 1.6 | 1/1/3 | 1.00/2.00/1.67 | 3.8K | 45.3K | 50.5K | 0.866 | claude-sonnet-5-5 |  |
| agent-aeea2e7ade12cf305 | mayker-dev:builder | deliver | 5 | 7 | 14 | 2.33 | 2/2/2 | 4.50/1.50/1.00 | 3.6K | 59.4K | 65.5K | 0.876 | claude-sonnet-5-5 |  |
| agent-af5cc1f5d48f116cd | mayker-dev:builder | deliver | 5 | 6 | 6 | 1.2 | 2/1/2 | 1.50/1.00/1.00 | 1.5K | 44.6K | 49.3K | 0.868 | claude-sonnet-5-5 |  |
| agent-af5ff682b546d2fb6 | mayker-dev:builder | deliver | 5 | 8 | 16 | 2.29 | 2/2/3 | 3.50/3.00/1.00 | 5.4K | 61.8K | 70.4K | 0.858 | claude-sonnet-5-5 |  |

**47 dispatch(es)** in `deliver` (mayker-dev:builder 22, mayker-dev:orchestrator 15, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 68.5K, peak 117.5K, 0 above the auto threshold (80% of the serving model's window). Distribution: 40.1K, 47.3K, 47.6K, 49.3K, 50.5K, 53.7K, 55.8K, 56.2K, 58.5K, 58.8K, 60.3K, 60.7K, 62.2K, 62.8K, 63.0K, 63.6K, 64.3K, 65.5K, 65.5K, 66.4K, 67.2K, 67.7K, 67.8K, 68.5K, 68.9K, 70.4K, 71.0K, 72.2K, 72.5K, 72.6K, 72.8K, 75.1K, 76.2K, 76.6K, 76.6K, 77.3K, 80.3K, 82.9K, 87.4K, 96.8K, 98.2K, 103.6K, 103.7K, 105.2K, 107.3K, 108.9K, 117.5K.

**All runs:** 1 run(s), wall 48m20s (sum of per-run walls, idle time between runs excluded), 565 turns, 1164 tool calls, 435.1K output tokens, cache hit 0.952.

Turn classes across every bucket, read / edit / exec: 98/75/281 turns, 4.30/2.16/1.83 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 34m44s of round trip (command plus model time, ADR 0006 section 2): 72% of wall.

All runs: CI wait: 5m08s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m12s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
