---
title: "RADIO: Requirements"
description: "Ask the right questions before you build anything."
number: 4
group: "RADIO Framework"
duration: "15:55"
---


## Introduction

**RADIO** is a simple five-step method to solve Frontend System Design problems in interviews and in real projects. It helps you organize your thoughts before writing any code. The five steps are:

1. **R** — Requirements Exploration
2. **A** — Architecture / High-Level Design
3. **D** — Data Model / Core Entities
4. **I** — Interface Definition (API)
5. **O** — Optimizations and Deep Dive

This lesson is about the first step: **Requirement Exploration**. Its main goal is to eliminate ambiguity by asking targeted, high-impact questions before writing code or drawing any diagram.

## Dealing with Open-Ended Problems

In a real project or a system design interview, the problem is often intentionally vague. For example: "Design an image feed" or "Build an autocomplete search component."

- **Why interviewers do this:** They want to see your thought process, how you handle uncertainty, and whether you make blind assumptions.
- **Engineering mindset:** Jumping straight into component hierarchies or tech stacks is a red flag. Strong engineers pause, clarify the scope, set hard boundaries, and align on expectations first.

> Simple idea: first understand the problem. Code comes later.

## The Two Core Perspectives of Requirements

Requirement exploration has two directions. You need both of them.

### 1. Interview Problem: Technical Scope and Constraints

This side focuses on engineering limits, scale, and environment boundaries. Ask questions like:

- Which devices must we support: desktop, mobile web, or both?
- What are the network conditions: offline-first, or low latency?
- What is the data volume: for example, rendering thousands of items with virtualization instead of putting everything in the DOM?

### 2. User Story: UX and Interaction Flow

This side focuses on how the user interacts with the interface. Ask questions like:

- What triggers a search: typing, or pressing a button?
- Do we need input debouncing, so we do not send a request on every key press?
- How does filtering work?
- How do the empty, error, and loading states look?

## Functional vs Non-Functional Requirements

To structure your questions, group requirements into two categories.

### Functional Requirements: What the System Must Do

These are the features and user flows:

- What core actions can the user perform: read, create, edit, delete?
- What are the primary UI states: loading, empty, success, error?
- What data filters and sorting options are required?

For example, in a feed: create a post, like a post, and scroll infinitely are functional requirements.

### Non-Functional Requirements: How the System Must Perform

These are quality and constraints:

- **Performance:** What are the target Core Web Vitals (LCP, FID/INP, CLS)? What is the initial load budget?
- **Scalability:** How will the UI handle massive datasets: pagination, infinite scroll, or windowing?
- **Reliability and offline:** Does the app need offline support or optimistic updates?
- **Accessibility and devices:** Does it require keyboard navigation, screen reader support (ARIA), and cross-browser resilience?

For example: fast load time, mobile support, offline mode, and accessibility are non-functional requirements. Edge cases also belong here: what happens if the internet disconnects? What if there are thousands of comments?

## Example: Exploring a Facebook Feed

Before designing a feed, a good engineer asks:

- Can users create, edit, and delete posts, or only read them?
- Do we show likes and comments in real time?
- How many posts can appear: hundreds, or millions?
- Must it work offline? Must it work on slow phones?
- What happens when the network fails while loading more posts?

Each answer changes the design. That is why this step comes first.

## Summary

- Requirement Exploration is step **R** in RADIO. Its job is to remove ambiguity with good questions.
- Problems are often vague on purpose. Do not jump to code or tech stacks.
- Look from two sides: technical scope and constraints, and the user story and interaction flow.
- Group requirements into functional (what it must do) and non-functional (how it must perform).
