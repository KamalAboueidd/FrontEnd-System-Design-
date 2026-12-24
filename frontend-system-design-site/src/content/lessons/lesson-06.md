---
title: "RADIO: Data Model"
description: "Core entities, server state, UI state, and clean data."
number: 6
group: "RADIO Framework"
duration: "18:06"
---


## Introduction

This is step **D** in the RADIO framework: **Data Model / Core Entities**. In this phase, we identify what data exists in our application, where it comes from, and where it lives on the client.

Before you build screens, you must know your data. A clear data model makes every later decision easier.

## Data Classification by Source

All data in a frontend app comes from one of two sources.

### 1. Server Originated Data

- Data that comes directly from the backend database.
- It is accessed by multiple users, or by the same user across multiple devices.
- Examples: user profiles, feed posts, and comments.

This is sometimes called **server state**: data that lives on the server and is only copied to the client.

### 2. Client Only Data (State)

Data created and managed inside the client app. It has two categories:

- **Persisted:** Created locally, then sent to the server. Example: the draft content of a new post. The user writes it on the client, and later it is saved on the server.
- **Temp (Ephemeral):** Short-lived state that is never saved to a database. Examples: `isLoading`, `isExpanded`, and modal toggles. This is **UI state**: local screen details, like whether a modal is open.

> Simple question for every piece of data: does the server own it, or does only this screen own it?

## Core Entities Example

Let us model a simple social feed. The core entities are:

- **New Post**
  - Source: Client
  - Belongs to: Composer
  - Fields: post content, media (image, video)
- **User**
  - Source: Server
  - Belongs to: Store
  - Fields: `id`, `username`, `profile_pic`
- **Post**
  - Source: Server
  - Belongs to: Store
  - Fields: `id`, `date`, `content`, `media`, `comments`

Notice the pattern: each entity has a source, a home in the app, and a clear list of fields. Main entities are object shapes like `User`, `Post`, and `Comment`.

## Best Practices

- **Use TypeScript:** Describe entities with clear TypeScript types or interfaces. The type is documentation that the compiler checks for you.
- **Keep It Minimal:** Store only essential data. Fewer state variables mean fewer bugs.
- **Omit Derived State:** Never store values that can be computed from existing data. For example, calculate `itemsCount` from `items.length` instead of storing it as separate state. Stored copies can disagree with each other.
- **Component Isolation:** Ensure component states stay encapsulated and do not interfere with each other. A modal state inside one component should not break another component.
- **Avoid duplicate data:** Keep your data clean and avoid storing the same entity in many places. This idea is called normalization, and it has its own full lesson later in this series.

## Summary

- Data Model is step **D** in RADIO: define what data exists, where it comes from, and where it lives.
- Server originated data is shared and saved on the backend. Client only data is either persisted later or temp UI state.
- Model core entities with a source, a home, and clear fields, like `User`, `Post`, and `Comment`.
- Use TypeScript, keep state minimal, never store derived state, and isolate component state.
