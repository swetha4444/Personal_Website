---
title: Why long chats get slow and expensive: context windows and the KV cache
date: 2026-12-01
topic: AI Engineering
tags: LLMs, Context Engineering, Inference, Explainer
summary: A language model has no memory, so every turn resends the whole conversation. Here's what that costs, what the KV cache does about it, and how I keep context small.
---

Here's something that sounds like a bug but isn't: the longer you chat with an AI, the slower and pricier each reply gets. I find the reason surprisingly simple, and once you see it, most of the fixes feel obvious. Let me walk you through how I think about it.

## The model doesn't remember you

An LLM is **stateless**. It has no memory of your last message. Every single turn, the app sends the system prompt, the entire history and your new message, and the model reads all of it again from scratch.

Let me put numbers on that. A token is roughly 0.75 of an English word. Say each turn adds 200 tokens, and the chat goes on for 20 turns:

- New text written: 20 × 200 = **4,000 tokens**
- Text the model actually reads: 200 + 400 + 600 + ... + 4,000 = **42,000 tokens**

What you *write* grows in a straight line. What the model *reads* (and what you pay for) grows with the square of the number of turns. That's the first reason a long chat hurts.

## Two phases: the wait and the stream

Every reply has two phases, and I find it helps to treat them separately, because they feel different.

- **Prefill** is the model reading the whole prompt, all at once, before it says anything. This is the pause before the first word, called **time to first token (TTFT)**. If a reply takes ages to *start*, a big prompt is the usual culprit.
- **Decode** is the model writing the answer one token at a time. If text *streams slowly*, the limit is usually how fast the GPU can read its own memory.

If you ever build a voice assistant, TTFT becomes the number you obsess over. Nobody minds a long answer, but everyone notices silence.

## The KV cache: the model's scratchpad

To write each new token, the model has to look back at every token before it. That's attention. Every earlier token contributes a **key** and a **value** vector, and those never change once computed. Recomputing them for the whole history at every step would be a waste.

So the model keeps them. That saved set is the **KV cache**. Each new token only works out its own key and value, then adds them to the pile.

I like to picture it as a notebook. Without it, the model would re-read the entire book before writing each new word. With it, it just glances at its notes.

But the notebook lives in GPU memory, and it grows with the length of the chat *and* the number of people being served at once. Once the model's weights are loaded, the leftover memory decides how many conversations fit on one GPU.

## Why there's a limit at all

The **context window** is the maximum number of tokens in one call, and it's a shared budget: input and output together. With a 128k window and a 120k prompt, you have about 8k tokens left for the reply.

So why not make it unlimited? Three reasons:

- The KV cache grows for every token in every layer, so fewer users fit on a GPU.
- Attention during prefill grows roughly with the *square* of the length. Double the tokens and you do about four times the work, so the first word takes longer.
- Models behave badly at lengths far beyond what they were trained on, unless they were specifically extended.

## "Just use a million-token model" doesn't work

I know, it's tempting. A million tokens sounds like the end of the problem. But the **advertised** window isn't the **effective** one.

Models are worse at using facts buried in the middle of a long prompt, a known problem called *lost in the middle*. Benchmarks like NVIDIA's RULER show the effective context is often much shorter than the number on the box. Chroma tested 18 models in 2025 and found that reliability drops as input grows, even on simple tasks. People now call this **context rot**.

So long prompts are slower, pricier, and often *worse*. My takeaway is that more context is not better context. The goal is to keep it **small and relevant**.

## Five ways I'd keep context under control

This is the heart of what people call *context engineering*: deciding exactly what goes into the window on every call.

1. **Stable parts first.** System prompt, persona, tool definitions and examples go at the top. Anything that changes per request, like a timestamp or a user's name, goes at the bottom.
2. **Compaction.** Summarize the older turns, and keep the recent ones word for word.
3. **Just-in-time retrieval.** Fetch a document only when it's needed, instead of pasting everything in up front.
4. **Sub-agents.** Give a side task its own fresh context and take back only a short result.
5. **External notes.** Let the agent write key facts to a file or database and read them back later.

## The sneaky one: prefix caching

Point 1 deserves a closer look, because it's the trick I find most satisfying.

If thousands of requests start with the *same* beginning, the server can reuse the KV cache for that shared prefix and skip most of the prefill. Everyone with the same persona and instructions shares the work.

It matches from the first token, block by block, and stops at the first difference. Every token's key and value depend on everything before it, so one change near the top invalidates all of it. Here's the catch: **a single timestamp in your system prompt can quietly throw away the whole cache on every request.** Small detail, big bill.

## Fitting more people on one GPU

If the KV cache is what's limiting you, there are three main fixes on the serving side:

- **PagedAttention** splits the cache into small blocks, like an operating system's virtual memory. No memory is wasted reserving space for the longest possible chat, and a shared prefix can be stored once.
- **KV cache quantization** stores the cached numbers in 8 bits instead of 16, which roughly halves the memory with little loss in quality.
- **Grouped-query attention (GQA)** is an architecture choice that gives a model a smaller cache from the start.

## What I'd remember

> The model is stateless, so context is something the app has to manage. Keep the stable prefix first so it can be cached, keep recent turns word for word, summarize or retrieve the older ones, and never trust the advertised window as the effective one.

This matters most for agents. A loop that adds a few thousand tokens every step, like generate, run, fix, repeat, gets expensive fast. Bound the history, and split big jobs into smaller calls instead of one giant prompt.

If you're building anything with LLMs, try this: count the tokens you send on turn 20. The number is usually a surprise.
