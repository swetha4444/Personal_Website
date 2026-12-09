---
title: ARGUS: turning legal complaints into event knowledge graphs
date: 2026-11-29
topic: Research
tags: NLP, Knowledge Graphs, LLMs, Research
summary: How we turn long employment-discrimination complaints into graphs of events, and why searching the graph beats searching the raw text.
---

At Bloomberg I worked on **ARGUS**, a multi-agent research project published at the EMNLP 2026 workshop. We turn long US employment-discrimination complaints into structured knowledge graphs of events.

## The problem

A legal complaint is pages of text telling a story: she reported harassment to HR, two weeks later she was fired, and she says that was the reason. Lawyers want to find other cases with a similar story.

Keyword search only finds cases that use the same words. Even embedding search, which matches similar meaning, tends to blur the structure: who did what to whom, in what order, and what caused what. Two cases can tell the same story in completely different words.

So instead of searching raw text, we convert each complaint into a graph. Each event is a node, such as "reported harassment" or "was fired", linked to the people involved and to the other events by "happened before" or "caused".

Our data was 153 complaints from five federal districts. These events are what the plaintiff *alleges*, not what a court found.

## The pipeline

There are four stages. Each one takes structured input and hands structured output to the next.

### 1. Fact extraction

A complaint contains legal argument and boilerplate as well as the actual story, and we only want the story. A language model called LEGAL-BERT, fine-tuned to tell fact sentences from the rest, labels each sentence. It is fast and cheap, but sometimes unsure. For those sentences we ask a large language model to decide, so the expensive model is used only where it is needed.

### 2. Chunking

We group the fact sentences into small coherent pieces that each describe a short sequence of events. Neighbouring pieces overlap by a couple of sentences, so a story told across a boundary is not cut in half.

### 3. A small graph for each chunk

This happens in two steps.

- **Step one:** a language model reads the chunk and lists the people and organisations with their legal roles, such as plaintiff or employer. It also lists the events: who took part, what happened, and the sentence it came from as evidence.
- **Step two:** it adds the links between events, either timing (before or after) or cause (one event leading to another). We only keep a link if the text actually supports it, so the model cannot invent a story.

Splitting it into two steps made the output more reliable than doing everything in one request. To get good prompts without endless manual tweaking, I used a method called **GEPA**. It reads where the model failed in plain language, proposes better prompt wording, and checks it against a scoring rubric, balancing quality against cost.

### 4. Merging into one graph

The same person may appear under different names in different chunks, such as "Ms. Lee", "plaintiff" and "she". The same event may also be described twice. We first clean up names and remove obvious duplicates by rule. Then a language model decides the harder cases. The small graphs are merged into a single graph for the whole complaint.

## Answering a question

1. **Find relevant events** using two kinds of search together. Keyword search (BM25) matches exact words, which matters for legal terms. Embedding search matches meaning, so "fired" and "terminated" count as the same.
2. **Merge the two ranked lists** with reciprocal rank fusion. It scores each event by its rank in each list, so events that both searches like rise to the top.
3. **Walk the graph.** Once we find a relevant event, we follow its connections with breadth-first search, up to two hops, to collect related events for RAG.
4. **Answer with citations.** The answering model is told to use only those events and to cite their event IDs, so every answer can be traced back to the source.

On document question answering, with 300 questions over 10 complaints, the graph alone scored **0.446 token-F1** (token overlap) against **0.323** for the raw text. That is about 38% better, and the gain was biggest on questions about order and cause.

## How we evaluated it

Evaluation was a big part of the work. I'll walk through it in three layers, with the baseline for each.

**1. Is the graph itself good?** The baseline is one-shot extraction, where a single LLM call tries to build the whole graph. Three different LLMs acted as judges. Our staged pipeline won on evidence grounding, edge correctness and overall quality every time, and on event grounding 93% of the time.

**2. Can we trust the judges?** I measured agreement in two ways.

- *Inter-annotator agreement* asks whether different judges give the same verdict. Four human annotators agreed 91.7% of the time on the Qwen-based graphs, with a Cohen's kappa of 0.669, which is substantial agreement.
- *Intra-judge agreement* asks whether the same judge gives the same verdict when you re-run it at a different temperature. Qwen and Mistral were 100% stable, and DeepSeek-R1 was 80%.

The Claude-based graphs had much lower human agreement.

**3. Extra: classifying the legal issue.** The baseline was a LEGAL-BERT model on raw text, at micro-F1 60. A graph neural network on our graphs reached 70.
