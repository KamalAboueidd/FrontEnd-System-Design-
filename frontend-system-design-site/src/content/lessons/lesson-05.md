---
title: "RADIO: Architecture"
description: "Draw the big picture: components, data flow, and boundaries."
number: 5
group: "RADIO Framework"
duration: "15:50"
---


## Introduction

This is step **A** in the RADIO framework: **Architecture / High-Level Design**. In this phase, our goal is to define the big picture of the system before writing any detailed code. We identify the core building blocks and show how data moves between them.

Think of it as drawing a map of the city before building any house. You decide where the main roads are first.

## Core Concepts

Two simple ideas are enough to draw the whole picture:

- **Component (Node / Box):** A modular building block in the system. Examples: a UI Module, a Global Store, a Controller, or a Network Layer.
- **Dependency (Arrow / Edge):** The relationship and direction of data flow between components: who triggers who, and where data comes from.

> Simple idea: boxes are the parts. Arrows show how data moves between the parts.

## Steps to Follow

### Step 1: Wireframe (UI Breakdown)

First, understand the interface layout and identify the high-level UI sections. You do not need beautiful design here; simple boxes on paper are enough.

Example breakdown for a social feed:

- **Post Composer:** the area where the user writes a new post.
- **Post Header:** user info and timestamps.
- **Post Content:** text and media.
- **Comments List and Comment Input:** where comments are shown and written.

### Step 2: Architecture Graph (Data Flow and Services)

Next, map the relationship between the UI, data storage, and the backend. The flow usually looks like this:

- **User Action:** UI components, like the Post Composer or Comment Input, send actions to the **Controller**.
- **Network Communication:** The Controller makes HTTP or WebSocket requests to the **Server**.
- **State Management:** Responses are stored in the **Store** (server cache or global state).
- **Reactive UI:** Visual components subscribe to the Store and re-render with the latest data.

This is also the moment to choose big things, like the rendering strategy: Client-Side Rendering or Server-Side Rendering.

## Best Practices to Keep in Mind

- **Modularity:** Keep each component focused on a specific job, with clear boundaries. A component that does everything is hard to change and hard to test.
- **Separation of Concerns:** Separate data fetching and state management from rendering UI. The UI should mostly show data; other layers should fetch and store it.
- **Server vs Client Balance:** Decide early what computations belong on the client and what should be calculated on the backend. Heavy work on a weak phone makes the app slow; heavy work on the server costs money and time.

## Summary

- Architecture is step **A** in RADIO: draw the big picture before detailed code.
- Components are boxes; dependencies are arrows that show data flow.
- Start with a wireframe to break the UI into sections, then draw the architecture graph: UI, Controller, Server, and Store.
- Keep components modular, separate concerns, and decide early what runs on the client and what runs on the server.
