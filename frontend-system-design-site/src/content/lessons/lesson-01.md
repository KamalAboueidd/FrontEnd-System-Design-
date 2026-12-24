---
title: "Introduction"
description: "Why frontend system design matters for every engineer, not only interviews."
number: 1
group: "Foundations"
duration: "12:47"
---


## Introduction

Welcome to this series about **Frontend System Design**.

In this first lesson, we ask simple but important questions:

- Why do we need to learn Frontend System Design?
- Do we really need this topic?
- Who needs it? Only senior engineers?
- Is it only for interviews, or also for daily work?

The short answer is: **every frontend engineer needs it**, not only in interviews, but in normal daily work too.

> System Design is not only for interviews. It is part of your daily work, every time you make a decision.

## Frontend Is Getting More Complex

Frontend today is not simple anymore. Its complexity grows day by day.

New things appear all the time:

- New libraries
- New frameworks
- New tools
- New rendering patterns

You do not need to update your knowledge with every new release. But you need to understand what these frameworks, patterns, and libraries do, so you can make a good decision.

In the end, we all try to build systems in the most **efficient** and **stable** way. We want the system to reach its goals.

So it is very important to understand:

- What options do we have today?
- What does each option give us?
- What are the **trade-offs** between them?

A trade-off means: every choice gives you something good, but you lose something else. There is no perfect choice. There is only the right choice for your problem.

When you understand the trade-offs, you can build your system on patterns you truly believe in — patterns that serve the goal of the system.

## Myth: System Design Is Only for Interviews

Many people think System Design is only an interview topic. This is not true.

System Design is the responsibility of **everyone** in the company, no matter your level:

- A **junior engineer** may be responsible for one component or one page. They design it and implement it.
- A **senior engineer** may be responsible for a whole product.
- A **staff engineer** may be responsible for the entire team or a very large scope.

The scope is different, but the idea is the same: **you are responsible for something, so you are designing part of the system.**

For example, if you build a small component, you must think:

- Does this component need to be **reusable**?
- How can I design it so another person can use it?
- How can I use it in another place without copying code?

Copying the same code in many places is called **redundancy**, and good design helps you avoid it.

This is true for a small feature and for a large feature.

## Design Is Part of the Process in Many Companies

In many companies, design is an official part of the process. They have a document called a **TDD — Technical Design Document**.

The goal of a TDD is to have a clear process when the team introduces a new design or a new feature.

When a new feature is added, the engineering team — frontend and backend — sits together and agrees on the TDD. In this document, they write things like:

- The contract between frontend and backend
- Any expected performance problems because of this feature
- How the team will handle the load
- Any needed database migrations
- All the technical decisions for this feature, component, or product

So design is not extra work. In many companies, it **is** the process. And this makes it the responsibility of every person — the person who builds a small component, and the person who builds the whole system.

You must be responsible for your decisions.

## Companies Expect You to Make Decisions

Because there are many different patterns today, companies need engineers who can **make decisions** and be responsible for them.

For example:

- "I will build this component in this way."
- "I will use this rendering pattern here."
- "Here I will use Client-Side Rendering, not Server-Side Rendering."

Companies expect this from you, whatever your seniority level is.

It is true that System Design interviews are usually for senior engineers and above: senior, staff, architect, principal. But many companies also ask less senior engineers System Design questions — just on a **smaller feature**.

For example, an interviewer may say: "Let us design a small component together."

The interviewer is interested in your **thought process**:

- How do you divide the feature into small components?
- How do you design the interface of a small component so it is easy to put inside the system?
- Does this component really need to be reusable?

So System Design became an important part of the interview process. Companies use it to test one thing: **can this person understand the problem and make a decision?**

Or does this person always use the same patterns, without thinking if there is a better pattern for this problem? Does this person have the knowledge to change the technology or use a different pattern when needed?

## You Already Do System Design

Here is an important idea: **most engineers already do System Design every day, but they do not know it.**

In your normal work, you design a component. You decide:

- "I will put this prop here."
- "This component will be **encapsulated** — it will do its logic in a specific way."
- "I will not expose this information to the interface, or to anyone who uses the component."

All of these are design decisions. So you are already doing System Design.

The goal of this series is to help you do it **in a correct and systematic way**, using a framework. A framework helps you not miss any area or any part of the System Design process.

It also helps you organize your ideas. So when someone asks you to design something — in an interview or in your job — you have a clear method to follow, step by step.

## What Will We Cover in This Series?

Everyone makes design decisions every day, at work or in an interview. The goal of this series is to give you a **framework** and a clear order for your ideas.

When you get any System Design problem, you will know:

- How to think about the problem
- How to divide it into small parts
- How to approach each small part in the correct way
- Which frontend patterns can help you build the feature, based on the problems you have

The most important goal is **not** interviews. The most important goal is your daily work: every day, you make decisions about a component, a product, or a page. This series helps you make better decisions and think about your system or feature in a systematic way, so you get a better result and a better design.

Here is what we will cover:

### 1. Frontend vs Backend System Design

Backend System Design is the famous one. But Frontend System Design is now a repeated topic, and it became mandatory in most interviews. We will learn the difference between them.

### 2. System Design vs Architecture

People often use the words "System Design" and "Architecture" in an interchangeable way. We will learn the real difference between them.

### 3. The RADIO Framework

We will use a famous framework called **RADIO** to solve our problems. Many people now suggest using it.

RADIO has five steps:

- **R — Requirements Exploration:** Collect information. Ask the right questions about the feature, so later you do not have vague or unclear points.
- **A — Architecture / High-Level Design:** Divide your feature, component, or product into parts, explain the architecture, and choose an architecture pattern.
- **D — Data:** How do you store data, represent data, and work with data on the frontend side?
- **I — Interface:** The interface between components, and the interface between you and the backend.
- **O — Optimizations:** Everything else you may need to talk about: performance, security, testing, accessibility, and more.

The letter **O** is for Optimizations, but you can think of it as any other topic you need to discuss, outside the topics above.

Every problem has a different nature. For example:

- If you design a feature for a **bank**, security is very important.
- If a mistake is very critical and hard to roll back, you will focus on **testing** — how to cover this area with tests in a correct way.
- If users leave because the app is **slow**, performance becomes your main focus.

### 4. Frontend Patterns for Each Area

For each area, there are many options and many decisions. For example, in API design, there are many choices.

We will look at the different patterns for each area, and learn:

- Why do we choose this pattern?
- Why did we not choose the other pattern?

### 5. Evaluation Criteria

How does someone evaluate your design?

This is useful in two cases:

- You are in an interview, and the interviewer evaluates your design.
- You are a senior engineer or tech lead, and you evaluate the designs of your team, suggest improvements, and decide which areas need more focus.

### 6. Real Systems and Case Studies

We will take real systems that already exist and study them:

- How is this system implemented?
- What other options were possible?
- Why was each decision made?
- Was there a better decision?

We will design things like:

- A chat app, like Messenger
- Video streaming, like Netflix
- A news feed, like Twitter or Facebook

## The Core Idea of the Whole Series

Every system is just a set of **decisions** you made.

Each decision was made to optimize for a specific metric. A decision may work well in one system, and not work in another system.

So we need to understand:

- How does the nature of each product or feature change your decisions?
- How does the size of your scope — big or small — change your decisions?
- How can changing the priority of one metric make you use a completely different pattern, or build the system in a completely different way?

## Summary

- Frontend is getting more complex every day, with new libraries, frameworks, tools, and rendering patterns.
- You need to understand your options and their trade-offs to make good decisions.
- System Design is **not** only for interviews. It is the responsibility of every engineer, junior to staff.
- Many companies make design part of the process, with documents like the TDD.
- Companies expect engineers who can make decisions and explain them.
- You already do System Design every day. This series teaches you to do it in a systematic way.
- We will cover: Frontend vs Backend, System Design vs Architecture, the RADIO framework, frontend patterns, evaluation criteria, and real case studies.
- Every system is a set of decisions. The right decision depends on the product, the feature, and your priorities.
