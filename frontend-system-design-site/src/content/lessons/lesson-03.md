---
title: "System Design vs. Architecture"
description: "What architecture really means, and how it differs from design."
number: 3
group: "Foundations"
duration: "16:20"
---


## Introduction

People often use the words "architecture" and "design" as if they are the same thing. They are close, but they are not the same. In this lesson, we learn what software architecture means, how it is different from design, and why this difference matters for your team.

## What Is Software Architecture? Four Definitions

Software architecture has many definitions, because people look at it from different sides. Here are four famous ones:

1. **System Structure:** Software architecture is about the structure of a system. It is the big shape: the main parts and how they connect.
2. **Early Critical Choices:** Architecture is the decisions you wish you could get right early in a project. These are the choices that are very expensive to change later.
3. **Core Priorities:** Architecture is about the important stuff, whatever that is. In every project, some things matter more than others. Architecture protects those things.
4. **Organizing for Quality:** Architecture is the set of significant design decisions about how the software is organized to promote desired quality attributes and properties. Quality attributes are things like performance, security, and scalability.

> Simple idea: architecture is the set of big, early, and hard-to-change decisions that give the system its shape and its quality.

## Architecture vs Design

Architecture and design are not completely separate things. They live on one continuous spectrum, from high-level vision to detailed execution. Think of it like building a house: architecture decides where the rooms are; design decides the color of the walls and the shape of the door handles.

Here is the difference, point by point:

- **Questions answered:**
  - Architecture answers **What and Where**: the core modules and the system boundaries.
  - Design answers **Where and How**: the implementation details and the patterns inside each module.
- **Flexibility:**
  - Architecture is **hard to change**. Changing it later is expensive and takes a long time.
  - Design is **easy to change**. You can refactor locally and iterate quickly.
- **Planning scope:**
  - Architecture is **strategic planning**: long-term system health and scalability.
  - Design is **tactical planning**: feature building and day-to-day coding.

An example from the frontend: choosing React with a global store and a clear data layer is an architecture decision. Choosing how one button component receives its props is a design decision.

## Why Do We Need to Talk About This?

Knowing the difference protects both the team and the product. There are three main reasons:

### 1. Calibrate Decision Weight

It helps the team understand how seriously to treat each choice before committing to it. A small design choice needs a short discussion. A big architecture choice needs deep thinking, because you will live with it for a long time.

### 2. Avoid Underestimating Architecture

It prevents hasty, unresearched choices on fundamental system structures. If you choose the wrong structure early, fixing it later is painful and costly. Many projects suffer for years because of one fast decision at the start.

### 3. Avoid Overestimating Design

It prevents "analysis paralysis": spending too much time debating small, tactical implementation details that can easily be changed at any time. Not every small choice needs a meeting. If it is easy to change later, decide fast and move.

> Simple rule: slow down for architecture, move fast on design.

## Summary

- Architecture has four views: system structure, early critical choices, core priorities, and organizing for quality.
- Architecture answers What and Where, is hard to change, and is strategic.
- Design answers Where and How, is easy to change, and is tactical.
- We separate them to give each decision the right weight: do not rush architecture, and do not overthink design.
