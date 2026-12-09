---
title: Self-supervised IMU learning with spiking neural networks
date: 2026-11-30
topic: Research
tags: Spiking Neural Networks, Self-Supervised Learning, Wearables, Research
summary: Pretraining spiking networks on wearable sensor data without labels, and a step toward a foundation model for human activity recognition.
---

One of the research projects I'm working on at UMass is human activity recognition (HAR) with **Spiking Neural Networks**. The bigger idea behind it is to move toward a **foundation model for wearable sensor data**.

## Where HAR stands today

Many existing approaches are supervised: models are trained on labeled accelerometer or gyroscope data to recognize specific activities. There has also been promising work on self-supervised foundation models for wearable sensing, where models learn general representations from large amounts of unlabeled data.

We wanted to know whether we could bring that same idea into Spiking Neural Networks. They are interesting because they process information through discrete spike events rather than continuous activations.

## Why spikes?

What I find cool about SNNs is how close they are to the brain. A normal artificial neuron takes a weighted sum of its inputs, adds a bias, and outputs a number. Time doesn't matter: every input is processed once.

A spiking neuron works more like a bucket filling with charge. Inputs add a little charge over time, and some of it leaks away. When the level crosses a threshold, the neuron fires a spike and resets. So the information isn't only in the numbers. It's in *when* spikes happen and how often.

That gives SNNs two properties that suit this project:

- **Memory over time.** The leaky charge carries information from recent inputs, which fits signals that change continuously, like motion.
- **Sparse activity.** A neuron that stays silent costs almost nothing, which matters for low-power wearables. The brain itself runs on roughly 20 watts, partly for this reason.

They are brain-inspired, not brain copies. Real neurons are far more complex, and training spiking networks is harder because a spike isn't differentiable, so we use tricks like surrogate gradients.

For wearable motion data, the hope is that spike-based representations can capture temporal patterns while keeping neural activity sparse.

## The dataset and preprocessing

We used the **WISDM Smartphone and Smartwatch Activity and Biometrics** dataset. It has three-axis accelerometer and gyroscope signals from smartphones and smartwatches, across 18 activity classes.

- Signals resampled at **20 Hz**
- **10-second windows** with a 5-second stride, giving 200 time steps per window
- A split of roughly 64% training, 16% validation and 20% testing

Two early observations: smartwatch data generally worked better than smartphone data, and combining accelerometer and gyroscope information improved performance.

## Learning without labels

The main motivation for self-supervised learning was to reduce the dependence on labeled activity data. During pretraining the model learns motion representations from transformed sensor windows, with no activity labels involved. The encoder is then evaluated through a downstream activity classifier.

We compared two objectives:

- **SimCLR** creates two augmented views of a sensor window. The model learns to make their representations similar while telling them apart from other windows.
- **Augmentation prediction** trains the encoder to recognize which transformation was applied to the input.

SimCLR consistently performed better in the early experiments, so we used contrastive learning from then on.

## Turning signals into spikes

Accelerometer and gyroscope signals are continuous, so we first had to convert them into spikes without losing important motion information. We compared four encodings:

| Encoding | What it captures |
| --- | --- |
| Poisson rate | Signal magnitude, through spike probability |
| Step forward | Significant changes relative to a reference value |
| Moving window | Deviations from a recent moving baseline |
| Hybrid derivative-rate | Both temporal changes and signal intensity |

The hybrid encoding is our own. It combines step-forward temporal-contrast spikes with signed Poisson-style rate spikes, producing a bipolar event representation.

## Models and evaluation

We compared a spiking convolutional network, a spiking ResNet (SResNet1D) and a spiking transformer. After pretraining we froze the encoder and trained a classifier on top, to see how well the representations transferred to the 18 activity classes.

## Results

| Model | Accuracy | Macro F1 |
| --- | --- | --- |
| Spiking Transformer + Poisson | 60.99% | 60.52% |
| SResNet1D + Poisson | 66.88% | 66.71% |
| SResNet1D + Hybrid | 69.50% | 69.34% |

The best model was the **spiking ResNet with hybrid encoding, at about 69.5% accuracy**.

The spiking transformer scored lower, but about **89.8% of its internal activations were sparse**, compared with roughly 62 to 63% for the SResNet1D. That shows a tradeoff: the transformer fires fewer spikes, while the ResNet-style model classifies activities more accurately.

> A more sophisticated architecture doesn't automatically give better representations. How you preprocess the signal, how you encode it, and how you design the self-supervised objective can matter a lot more.

## What I'd improve next

1. **A stricter evaluation.** Our experiments used window-wise splits, so overlapping windows from the same participant could land in different partitions. I'd move to subject-wise splits, to measure how well the model generalizes to people it has not seen.
2. **More data.** Since the goal is a foundation model for wearable sensing, I'd pretrain across multiple HAR datasets instead of only WISDM. That would show whether the representations transfer across devices, participants and activities.
3. **Real hardware.** We measured spike sparsity, but sparsity alone doesn't prove lower energy use. I'd benchmark latency, memory and energy on real hardware.

## Why it excites me

This isn't only about classifying 18 activities. It's about how to build more generalizable foundation models for wearable sensing, with possible uses in healthcare and continuous activity monitoring. Those experiments would move this from a promising self-supervised pipeline toward a reusable wearable sensing model.
