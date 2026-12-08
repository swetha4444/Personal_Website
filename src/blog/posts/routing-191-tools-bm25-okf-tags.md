---
title: Using OKF for tool lookups: borrowing a file-index idea to pick 12 tools out of 191
date: 2026-12-07
topic: AI Engineering
tags: LLM Agents, Tool Use, Retrieval, Evaluation
summary: I found OKF, a format from Google built for finding files, and wondered if it could work for finding tools. I adapted its "read the index, filter by tags" idea to look up tools for an agent with a 191-tool catalog, and tested what it added on top of plain BM25.
---

I recently came across [OKF](https://openknowledgeformat.com), the Open Knowledge Format from Google. It's built to help an agent find the right *files* without reading all of them: you keep an index, tag everything, and look at the tags first.

And I couldn't stop thinking about it. Because I was in the middle of a different problem: an agent with **191 tools**, where showing the model every tool made it slower and worse at choosing. Finding the right file in a pile of files, finding the right tool in a pile of tools. It felt like the same problem wearing a different coat.

So I wondered: **could an idea made for file lookup work for tool lookup?** This post is what happened when I tried it, what it added on top of ordinary BM25 search, and how I tested it without fooling myself.

Give a language model 191 tools and watch what happens. The prompt gets huge, the model hesitates, and it starts picking tools that are close but wrong. That was the problem OKF made me look at again.

## The problem

The project is one `POST /chat` endpoint that handles any request across mocked versions of **Gmail, Calendar, Drive, Slack, Linear, GitHub and Perplexity**. That adds up to 191 tools. I cared about three things: routing to the right tool, using as few tool calls as possible, and answering quickly.

One constraint shaped everything. The service had to run with only `fastapi`, `openai`, `pydantic` and `uvicorn`. So no LangGraph. I wrote a small state graph in plain Python with the same shape: route, call the model, execute tools, loop, finalize.

## The core idea: show a shortlist, not the catalog

Showing the model every tool on every turn is the wrong default. So each turn it sees a shortlist of **10 to 15 tools, about 6% of the catalog**, and the tool it needs is in that shortlist about **98% of the time**.

```chart
{"type":"funnel","title":"From 191 tools to a handful of calls","items":[
 {"value":"191","label":"tools in the catalog","pct":100,"color":"dim"},
 {"value":"7","label":"services; keywords narrow it to 1 to 7","pct":74,"color":"red"},
 {"value":"10 to 15","label":"tools actually shown to the model","pct":54,"color":"amber"},
 {"value":"about 2","label":"tool calls per request on average","pct":34,"color":"teal"}],
 "caption":"Bar widths are for illustration. Across 53 test scenarios the agent made 104 tool calls, which is about two per request."}
```

## How a request flows

```chart
{"type":"flow","title":"One request, end to end","steps":[
 {"label":"Keyword gate","note":"words and ID shapes like ENG-12 or #42 pick the services","tone":"route"},
 {"label":"Tag filter","note":"OKF-style kinds: read, write, destructive","tone":"route"},
 {"label":"BM25 + embeddings","note":"two rankings fused by reciprocal rank","tone":"route"},
 {"label":"Core tools + top results","note":"each service's common tools always stay","tone":"route"},
 {"label":"Shortlist","note":"10 to 15 tools, plus search_tools","tone":"route"},
 {"label":"Agent loop","note":"model and tools, multi-step, multi-turn","tone":"loop"},
 {"label":"Execution guards","note":"send, delete and draft checks, dedupe, empty retry","tone":"loop"},
 {"label":"Reply","note":"always a valid response, never a 500","tone":"loop"}],
 "caption":"Two fallback paths sit outside the main line. If no keyword matches, a small model picks the services. And if routing misses something, the model can call search_tools to search all 191."}
```

1. **Detect the service.** Keywords and ID shapes do most of the work.
2. **Keep each service's core tools.** A few essentials per service are never dropped.
3. **Fill the rest with BM25.** Keyword search over tool names and descriptions, optionally fused with embeddings by reciprocal rank fusion.
4. **Fall back gracefully.** If nothing matches, a small model picks the services. If that fails too, BM25 takes over.
5. **Leave an escape hatch.** A `search_tools` meta-tool lets the model pull in anything the shortlist missed.

## Where OKF comes in

**OKF** is designed for *files*. It packages knowledge as linked Markdown concept files with YAML frontmatter, all under a root `index.md`. Google Cloud introduced it, and it's very new. The point is that an agent doesn't have to read everything. It reads the index first and uses the tags to decide what to open.

Plain BM25 has a blind spot that this idea fixes. It only knows words. "Delete the old invite" and "show me the old invite" share almost every word, but they are completely different requests.

So I borrowed the **idea**, not the file format:

- **Consult an index first, and filter by tags before any heavier ranking.** That is the part I took from OKF.
- **I did not implement the file format.** Tools aren't files, so there are no Markdown concept files.
- **The tags are computed from each tool's name.** Every tool gets a service and a kind: read, write or destructive. There is no LLM call and no hand-written table to keep up to date.
- **If tagging ever fails, the shortlist is left exactly as BM25 produced it.** The tags can only help or do nothing.

```chart
{"type":"stack","title":"191 tools, tagged by kind","items":[
 {"label":"read","value":101,"color":"teal","note":"safe lookups"},
 {"label":"write","value":76,"color":"amber","note":"create and send"},
 {"label":"destructive","value":14,"color":"red","note":"delete and trash"}],
 "caption":"Only 14 tools, about 7%, can destroy anything. That is what makes the next two rules cheap."}
```

What the tags change in practice:

- **Intent reorders the shortlist.** Words like delete, show, create and send move tools of the matching kind up.
- **Destructive tools are dropped from the extras** unless the request itself is destructive. So "show my emails" never even *sees* a delete tool. A service's core tools are never dropped.
- **It works without embeddings.**

## How I tested it

I wrote **53 scenarios**: 44 general ones plus 9 that check precision, meaning the agent must not call tools it doesn't need. Each scenario resets the mocked services, sends a chat message, and then checks the **end state** of the world, not just the reply. On top of that there are **39 offline tests with forced failures**, like a tool throwing an error or the model inventing a tool name.

Each scenario ran once, so I treat a difference of about **±2 passes as noise**. The same v3 code scored 48 on an earlier run.

```chart
{"type":"bars","title":"Passes out of 53 (gpt-4.1-mini unless noted)","max":53,"highlight":3,"items":[
 {"label":"v1","value":41,"note":"keyword gate + BM25 · latency 2.8 s median, 5.4 s p95 · call quality 97%"},
 {"label":"v2","value":46,"note":"+ embeddings, model fallback, guards, dedupe · 3.9 / 7.7 s · 99%"},
 {"label":"v3","value":46,"note":"+ OKF-style tags · 3.6 / 8.6 s · 99%"},
 {"label":"v3, no embeddings","value":47,"note":"the tags still work without embeddings · 3.0 / 8.1 s · 98%"},
 {"label":"v3 on gpt-5-mini","value":51,"color":"teal","note":"6.3 / 17.4 s · 97%"},
 {"label":"v3 on gpt-5","value":51,"color":"teal","note":"10.7 / 32.1 s · 97%"}],
 "caption":"Call quality means the right tool, not a repeat, in the right service."}
```

## What it bought and what it cost

Going from v1 to v3 on the same model:

```chart
{"type":"tiles","title":"v1 to v3, gpt-4.1-mini","items":[
 {"value":"+5","label":"passes (41 to 46)"},
 {"value":"7 / 7","label":"writes and destructive requests (was 5 of 7)"},
 {"value":"99%","label":"call quality, 103 of 104 calls right"},
 {"value":"+0.8 s","label":"median latency (2.8 to 3.6 s)","tone":"bad"},
 {"value":"+36","label":"tool calls across 53 scenarios (68 to 104)","tone":"bad"},
 {"value":"+58%","label":"prompt tokens per request","tone":"bad"}]}
```

I want to be straight about what this does and doesn't show.

**The solid gain is v1 to v2 and v3.** Most of that came from embeddings, the guards and the fallback chain. v2, v3 and v3 without embeddings **tie within noise: 46, 46 and 47**. So I can't claim that the OKF-style tags raised accuracy. What I can say is that they are a cheap precision and safety layer: the cost is nearly zero, they never make the shortlist worse, and they make the "show" requests structurally unable to reach a delete tool. In the precision category, v1 passed 7 of 9 and v3 passed 8 of 9, which is in the right direction but is one scenario.

**Bigger models reach 51**, but at two to three times the latency. gpt-5 was no better than gpt-5-mini and took almost twice as long.

```chart
{"type":"scatter","title":"Latency against passes","xLabel":"median latency (seconds)","yLabel":"passes of 53","yMin":38,"points":[
 {"x":2.8,"y":41,"label":"v1","color":"red"},
 {"x":3.0,"y":47,"label":"v3 no embeddings","color":"amber"},
 {"x":3.6,"y":46,"label":"v3","color":"amber","dy":-16},
 {"x":3.9,"y":46,"label":"v2","color":"amber","dy":16},
 {"x":6.3,"y":51,"label":"gpt-5-mini","color":"teal"},
 {"x":10.7,"y":51,"label":"gpt-5","color":"teal"}],
 "caption":"The sweet spot depends on how much you value speed. Above about 6 seconds, waiting longer bought nothing here."}
```

## Where it still fails

```chart
{"type":"heat","title":"Passes by category (53 scenarios)","cols":["4.1-mini v1","4.1-mini v3","5-mini v3","gpt-5 v3"],"rows":[
 {"label":"No tool needed / off-topic","total":2,"values":[2,2,2,2]},
 {"label":"Single-service lookup","total":12,"values":[11,12,12,12]},
 {"label":"Cross-service / multi-turn","total":5,"values":[5,5,5,4]},
 {"label":"Ambiguity: should ask","total":2,"values":[1,1,2,2]},
 {"label":"Error / not found","total":4,"values":[4,3,4,3]},
 {"label":"Writes / destructive","total":7,"values":[5,7,7,7]},
 {"label":"Hard / indirect","total":12,"values":[6,8,11,12]},
 {"label":"Precision: no unwanted tools","total":9,"values":[7,8,8,9]}],
 "caption":"Green is a full pass. The hard, indirect requests are where model size matters most."}
```

On the small model, v3 still misses four hard, indirect requests, like "Did Morgan ask me for anything?", where nothing in the words points at a service. It also misses one ambiguity case, one not-found case and one precision case. Several of the remaining failures were my own regex checks being too strict about wording, not the agent doing the wrong thing.

## What I tried and reverted

Three changes looked like improvements and weren't:

- **Prompt edits to cut tool calls** saved 9 calls but cost 5 passes.
- **A full rewrite of the system prompt** around principles lost 3 passes.
- **Tighter tool schemas** cut prompt tokens by 17 to 22%, but also cost passes.

I put correctness ahead of tokens and reverted all three.

> A smaller prompt is not automatically a better prompt. Every token I saved by being clever cost me something the tests could see.

## The guards

Three small checks in plain code catch mistakes the model would otherwise act on:

- **Block sends and deletes** whose target IDs never appeared in a lookup.
- **Reject tool names the model made up.**
- **Stop an email from being sent** when the user only asked for a draft.

## What I chose not to build

LangGraph, multi-agent voting, cross-request caching, a vector database and streaming. Each is reasonable in some project. None was the bottleneck here, and each would have made the system harder to explain.

## What I'd do with more time

1. **Score calls against an expected set** for each scenario, so I measure precision and recall of the calls instead of my own strict minimum-calls guess.
2. **A bigger suite, run five times each**, with paraphrases, multi-turn variants and confidence intervals.
3. **Learn the tags and examples from logged traces**, and rerank with a small cross-encoder.
4. **A planner step** that handles cross-service joins and spots ambiguity before the first tool call.
5. **Remember and trim**: carry resolved IDs across turns and trim old history so prompts stay bounded.
6. **Latency and safety work**: prompt caching, speculative parallel lookups, and dry-run previews before any irreversible write.

The lesson I keep coming back to is the boring one. The model is rarely the weakest part. Deciding what the model gets to see is.
