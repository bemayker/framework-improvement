# Run statistics, run

Generated 2026-11-30 16:20 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 48 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 42m10s | 530 | 1094 | 2.38 | 14 | 410.4K |  | 485.1K |  | 0.958 | claude-opus-5-5 | 81/72/255 (exec 74% of wall) | 3.53/2.38/1.92 |  |

Wall is this run's last step end minus its first step start; steps sum to 42m09s.

Exec turns took 31m14s of round trip (command plus model time, ADR 0006 section 2): 74% of wall.

CI wait: 5m05s in `ci-poll.sh` calls; framework wall (wall less CI wait) 37m05s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a01afb4385e86e4e8 | mayker-dev:planner | deliver | 5 | 7 | 12 | 2.0 | 1/1/4 | 6.00/1.00/1.25 | 2.7K | 51.6K | 58.5K | 0.875 | claude-opus-5-5 |  |
| agent-a0c485b91cf0c0c5a | mayker-dev:planner | deliver | 5 | 16 | 40 | 2.67 | 2/3/8 | 1.50/1.33/3.12 | 19.6K | 93.5K | 121.6K | 0.928 | claude-opus-5-5 |  |
| agent-a0eff1469f2b6dd66 | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 2/1/2 | 2.50/2.00/1.00 | 2.0K | 46.0K | 50.6K | 0.865 | claude-sonnet-5-5 |  |
| agent-a193215087cb98ff9 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 2/1/2 | 5.00/2.00/2.50 | 4.5K | 54.0K | 60.7K | 0.852 | claude-fable-5-2 |  |
| agent-a1e5a5780c6ff9e83 | mayker-dev:builder | deliver | 5 | 10 | 13 | 1.44 | 2/2/5 | 2.00/1.50/1.20 | 7.0K | 55.0K | 62.3K | 0.911 | claude-sonnet-5-5 |  |
| agent-a21becb2542a8a21d | mayker-dev:builder | deliver | 5 | 5 | 11 | 2.75 | 2/1/1 | 4.00/2.00/1.00 | 2.4K | 49.7K | 55.3K | 0.83 | claude-sonnet-5-5 |  |
| agent-a2a7d634ea8c1ad4b | mayker-dev:orchestrator | deliver | 5 | 6 | 18 | 3.6 | 0/1/3 | n/a/2.00/4.67 | 5.1K | 62.3K | 77.1K | 0.828 | claude-fable-5-2 |  |
| agent-a30ea2297471da5df | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 2.50/5.00/1.00 | 5.0K | 52.4K | 59.3K | 0.874 | claude-sonnet-5-5 |  |
| agent-a39c7c84e531a1f58 | mayker-dev:reviewer | deliver | 5 | 4 | 22 | 7.33 | 3/0/0 | 7.33/n/a/n/a | 6.6K | 51.7K | 68.6K | 0.714 | claude-opus-5-5 |  |
| agent-a430ec7fd064d9123 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 7.00/2.00/1.00 | 3.3K | 44.3K | 47.9K | 0.842 | claude-fable-5-2 |  |
| agent-a435db499f8f2c0b5 | mayker-dev:orchestrator | deliver | 3 | 13 | 34 | 2.83 | 1/4/6 | 4.00/1.25/3.33 | 11.7K | 97.1K | 114.7K | 0.909 | claude-fable-5-2 |  |
| agent-a478b3b71dfdc462c | mayker-dev:reviewer | deliver | 5 | 3 | 17 | 8.5 | 2/0/0 | 8.50/n/a/n/a | 5.3K | 44.4K | 61.1K | 0.612 | claude-opus-5-5 |  |
| agent-a4e33dab4d715a5aa | mayker-dev:reviewer | deliver | 5 | 4 | 22 | 7.33 | 3/0/0 | 7.33/n/a/n/a | 6.1K | 51.2K | 65.9K | 0.724 | claude-opus-5-5 |  |
| agent-a57560ba900ee4c1f | mayker-dev:planner | deliver | 5 | 14 | 35 | 2.69 | 1/2/8 | 2.00/1.50/2.50 | 13.6K | 93.9K | 117.5K | 0.911 | claude-opus-5-5 |  |
| agent-a587f716cada552b8 | mayker-dev:builder | deliver | 5 | 6 | 23 | 4.6 | 2/1/2 | 5.00/11.00/1.00 | 6.1K | 61.4K | 72.0K | 0.841 | claude-sonnet-5-5 |  |
| agent-a60666492d200d7a2 | mayker-dev:builder | deliver | 5 | 9 | 23 | 2.88 | 2/2/4 | 3.00/5.00/1.75 | 6.4K | 62.5K | 71.3K | 0.897 | claude-sonnet-5-5 |  |
| agent-a6763fd5cb39f991a | mayker-dev:orchestrator | deliver | 5 | 9 | 18 | 2.25 | 0/1/4 | n/a/1.00/3.00 | 5.1K | 62.3K | 74.2K | 0.868 | claude-fable-5-2 |  |
| agent-a76a2205697008989 | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/2/1 | 3.50/2.50/1.00 | 3.1K | 51.7K | 57.6K | 0.857 | claude-sonnet-5-5 |  |
| agent-a77fafd9a522cdd18 | mayker-dev:builder | deliver | 5 | 7 | 16 | 2.67 | 2/2/2 | 4.00/2.50/1.50 | 4.8K | 53.3K | 59.9K | 0.875 | claude-sonnet-5-5 |  |
| agent-a87e7578bf0b36035 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 740 | 39.3K | 46.5K | 0.718 | claude-sonnet-5-5 |  |
| agent-a8fd6999a405b26be | mayker-dev:planner | deliver | 5 | 12 | 33 | 3.0 | 2/1/5 | 1.00/2.00/2.80 | 15.8K | 92.5K | 122.0K | 0.902 | claude-opus-5-5 |  |
| agent-a938768a39274783f | mayker-dev:builder | deliver | 5 | 5 | 11 | 2.75 | 2/1/1 | 4.00/2.00/1.00 | 2.4K | 53.3K | 59.9K | 0.825 | claude-sonnet-5-5 |  |
| agent-a95197445181afb03 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 860 | 39.2K | 46.3K | 0.719 | claude-sonnet-5-5 |  |
| agent-a9b5ba9778b631ef6 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 0/1/2 | n/a/2.00/2.00 | 3.5K | 53.0K | 62.1K | 0.814 | claude-fable-5-2 |  |
| agent-a9b7d3d4abd665585 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 748 | 39.2K | 46.3K | 0.719 | claude-sonnet-5-5 |  |
| agent-a9e0c3f945121b42c | mayker-dev:orchestrator | deliver | 5 | 11 | 34 | 3.4 | 1/2/7 | 4.00/3.50/3.29 | 10.9K | 101.6K | 122.4K | 0.902 | claude-fable-5-2 |  |
| agent-aa1544eadfdf7d04c | mayker-dev:builder | deliver | 5 | 10 | 13 | 1.44 | 3/2/4 | 1.67/1.50/1.25 | 6.2K | 52.7K | 59.2K | 0.913 | claude-sonnet-5-5 |  |
| agent-aa59445a275d0675c | mayker-dev:builder | deliver | 5 | 6 | 30 | 6.0 | 2/1/2 | 7.00/14.00/1.00 | 8.7K | 62.4K | 73.5K | 0.804 | claude-sonnet-5-5 |  |
| agent-aa6687c95ab31bf49 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 0/1/3 | n/a/2.00/1.33 | 3.4K | 61.2K | 70.1K | 0.844 | claude-fable-5-2 |  |
| agent-aaa72cd9096001e32 | mayker-dev:builder | deliver | 5 | 11 | 18 | 1.8 | 1/1/8 | 3.00/2.00/1.62 | 4.2K | 52.1K | 57.5K | 0.923 | claude-sonnet-5-5 |  |
| agent-aabc5dbcc439006ae | mayker-dev:builder | deliver | 5 | 10 | 15 | 1.67 | 2/2/5 | 3.00/1.50/1.20 | 6.9K | 56.7K | 64.2K | 0.91 | claude-sonnet-5-5 |  |
| agent-aadfe5edd5f3e421f | mayker-dev:orchestrator | deliver | 5 | 9 | 24 | 3.0 | 0/1/7 | n/a/1.00/3.29 | 9.8K | 65.0K | 75.8K | 0.892 | claude-fable-5-2 |  |
| agent-abc0986a30be74461 | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 4.8K | 47.6K | 60.2K | 0.684 | claude-opus-5-5 |  |
| agent-abce38b3c44278755 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 507 | 35.5K | 38.1K | 0.649 | claude-sonnet-5-5 |  |
| agent-ac301423134e34735 | mayker-dev:planner | deliver | 5 | 12 | 37 | 3.36 | 0/1/8 | n/a/2.00/3.38 | 16.2K | 82.1K | 107.9K | 0.904 | claude-opus-5-5 |  |
| agent-ad2f68b86d8f3f63f | mayker-dev:builder | deliver | 5 | 7 | 22 | 3.67 | 3/1/2 | 3.33/10.00/1.00 | 7.7K | 56.5K | 67.6K | 0.863 | claude-sonnet-5-5 |  |
| agent-ad33025d3eebf4a96 | mayker-dev:builder | deliver | 5 | 11 | 20 | 2.0 | 2/1/7 | 2.00/3.00/1.86 | 5.5K | 62.0K | 70.8K | 0.916 | claude-sonnet-5-5 |  |
| agent-adad1dcd97ed0ee03 | mayker-dev:builder | deliver | 5 | 6 | 15 | 3.0 | 1/2/2 | 5.00/4.00/1.00 | 5.1K | 60.5K | 73.8K | 0.797 | claude-sonnet-5-5 |  |
| agent-aeabd7246c7ca4070 | mayker-dev:orchestrator | deliver | 8 | 8 | 20 | 2.86 | 1/1/4 | 10.00/1.00/2.00 | 10.6K | 90.1K | 111.7K | 0.865 | claude-fable-5-2 |  |
| agent-aee9b3e45caf80708 | mayker-dev:orchestrator | deliver | 5 | 7 | 9 | 1.8 | 2/1/2 | 3.00/1.00/1.00 | 3.7K | 46.3K | 51.1K | 0.842 | claude-fable-5-2 |  |
| agent-aef145a59bb6eee9e | mayker-dev:orchestrator | deliver | 5 | 8 | 17 | 2.43 | 0/2/4 | n/a/1.00/2.25 | 5.0K | 70.6K | 81.6K | 0.882 | claude-fable-5-2 |  |
| agent-aefb2220d27651c98 | mayker-dev:orchestrator | deliver | 5 | 6 | 13 | 2.6 | 0/1/3 | n/a/1.00/1.33 | 3.5K | 57.4K | 64.5K | 0.85 | claude-fable-5-2 |  |
| agent-aefe24e46ebbfa478 | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 0/1/2 | n/a/2.00/2.00 | 4.2K | 60.2K | 69.9K | 0.768 | claude-fable-5-2 |  |
| agent-af0fc874890463190 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 752 | 39.1K | 46.2K | 0.719 | claude-sonnet-5-5 |  |
| agent-af440fc5c38e37fcb | mayker-dev:planner | deliver | 5 | 10 | 36 | 4.0 | 0/1/7 | n/a/2.00/3.43 | 17.1K | 79.5K | 106.7K | 0.866 | claude-opus-5-5 |  |
| agent-af6974a0b861bea31 | mayker-dev:builder | deliver | 5 | 10 | 14 | 1.56 | 2/3/4 | 2.00/1.67/1.25 | 6.3K | 53.4K | 60.0K | 0.912 | claude-sonnet-5-5 |  |
| agent-aff8a03b0075adf63 | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 0/1/3 | n/a/2.00/4.33 | 3.7K | 49.3K | 56.5K | 0.823 | claude-fable-5-2 |  |
| agent-aff9f313d6a9877b0 | mayker-dev:reviewer | deliver | 5 | 3 | 13 | 6.5 | 2/0/0 | 6.50/n/a/n/a | 4.2K | 43.1K | 58.0K | 0.551 | claude-opus-5-5 |  |

**48 dispatch(es)** in `deliver` (mayker-dev:builder 22, mayker-dev:orchestrator 15, mayker-dev:planner 6, mayker-dev:reviewer 5): median ctx max 63.2K, peak 122.4K, 0 above the auto threshold (80% of the serving model's window). Distribution: 38.1K, 46.2K, 46.3K, 46.3K, 46.5K, 47.9K, 50.6K, 51.1K, 55.3K, 56.5K, 57.5K, 57.6K, 58.0K, 58.5K, 59.2K, 59.3K, 59.9K, 59.9K, 60.0K, 60.2K, 60.7K, 61.1K, 62.1K, 62.3K, 64.2K, 64.5K, 65.9K, 67.6K, 68.6K, 69.9K, 70.1K, 70.8K, 71.3K, 72.0K, 73.5K, 73.8K, 74.2K, 75.8K, 77.1K, 81.6K, 106.7K, 107.9K, 111.7K, 114.7K, 117.5K, 121.6K, 122.0K, 122.4K.

**All runs:** 1 run(s), wall 42m10s (sum of per-run walls, idle time between runs excluded), 530 turns, 1094 tool calls, 410.4K output tokens, cache hit 0.958.

Turn classes across every bucket, read / edit / exec: 81/72/255 turns, 3.53/2.38/1.92 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 31m14s of round trip (command plus model time, ADR 0006 section 2): 74% of wall.

All runs: CI wait: 5m05s in `ci-poll.sh` calls; framework wall (wall less CI wait) 37m05s.

3 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/1).
