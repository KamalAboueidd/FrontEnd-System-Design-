---
title: "RADIO: Interface (API)"
description: "Design the contracts between client, server, and components."
number: 7
group: "RADIO Framework"
duration: "20:35"
---


## Introduction

This is step **I** in the RADIO framework: **Interface Definition (API)**. In this phase, we design the contracts, called interfaces, that allow different parts of our system to communicate.

An API is not only for talking to a server. It also defines how components talk to each other inside the frontend.

> Simple idea: an interface is a promise. It says what goes in, what comes out, and what the other side can trust.

## Types of Interfaces

### A. Client to Server (Network API)

- Uses **HTTP calls** (GET, POST, etc.) to request or send data to the backend.
- **Inputs:** Request method, query params, path params, and request body.
- **Outputs:** HTTP response, usually in JSON format.

You also choose the communication type here: REST API, GraphQL, or WebSocket for real-time updates.

### B. Client to Client (Component API)

- Uses **JS functions, events, and props** to send data between UI components, like parent to child.
- **Inputs:** Props and function arguments.
- **Outputs:** Rendered UI components, or returned function values.

## The Three Pillars of Any API

Every good API, network or component, answers three questions:

1. **Functionality:** What does it do? For example: "Fetch the user's feed."
2. **Parameters (Input):** What does it need? For example: `limit`, `offset` or `cursor`, or form data.
3. **Response (Output):** What does it return? For example: the requested data, error messages, or metadata.

If you can answer these three questions clearly, your interface is well defined.

## Real-World Example: Paginated Feed API

When users scroll their feed, we use **infinite scrolling** with pagination to fetch posts in chunks, meaning small batches, so the app stays fast. This is a Client to Server interface.

### High-Level API Design

- **Functionality:** Fetch the user's home feed posts with `GET /api/v1/feed`.
- **Parameters (Inputs):**
  - `size`: the number of posts to fetch, for example `10`.
  - `next_cursor`: a string pointer that tells the server where the next batch starts. It is sent as an empty string `""` for the first request.
- **Response (Output):**

```json
{
  "pagination": {
    "size": 10,
    "next_cursor": "=dxNlcjpVMEC5VOZYTlo"
  },
  "results": [
    {
      "id": "123",
      "author": {
        "id": "456",
        "name": "John Doe"
      },
      "content": "Hello world",
      "image": "https://www.example.com/feed-images.jpg",
      "reactions": {
        "likes": 20,
        "haha": 15
      },
      "created_time": 1620639583
    }
  ]
}
```

The `results` array continues with more posts, up to 10 in this example.

### How the Pagination Flow Works

1. The client sends a request asking for 10 posts.
2. The server responds with 10 posts and a token called `next_cursor`.
3. As the user scrolls near the bottom, the client automatically triggers a new fetch.
4. The client sends the `next_cursor` back to the server to get the next 10 posts. This prevents duplicate data and loading issues.

This is called cursor-based pagination. The alternative is page numbers. Choosing between them is part of interface design, and pagination has its own full lesson later in this series.

## Summary

- Interface Definition is step **I** in RADIO: design the contracts between parts of the system.
- There are two interface types: Client to Server (network API) and Client to Client (component API).
- Every API has three pillars: functionality, parameters, and response.
- In the feed example, `GET /api/v1/feed` takes `size` and `next_cursor`, and returns posts plus the next cursor for infinite scrolling.
