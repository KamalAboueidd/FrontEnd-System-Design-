---
title: "Real-time: Server-Sent Events"
description: "Server push over HTTP, EventSource, and its limits."
number: 18
group: "Real-time"
duration: "41:46"
---


## Introduction

In the last lesson, we learned about Client Polling. With polling, the client asks the server again and again: "Do you have new data?" Short Polling asks at fixed times. Long Polling waits, but in the end it also closes the connection and opens a new one.

Every new request has a cost. The browser and the server repeat the connection steps again and again. Authentication checks, headers, and other work are also repeated with every request. When updates are frequent, this cost becomes large.

**Server-Sent Events (SSE)** use a different idea. The client opens one connection and keeps it open. After that, the client does not keep asking. When the server has new data, the server pushes it to the client on the open connection.

It is like an open phone call. You do not call every minute and ask, "Is there news?" You keep the call open, and the other person speaks when there is something new.

SSE is one of the most useful real-time techniques, but people do not use it as much as it deserves. It fits this time very well, especially with AI chatbots and AI streaming.

> The main change is simple: with polling, the client pulls data. With SSE, the server pushes data.

## How SSE Works

SSE is not magic. It is a normal HTTP request.

1. The client sends an HTTP request to the server. In many AI apps, this is a POST request with the user's message and other details.
2. The server answers with a special content type:

```http
Content-Type: text/event-stream
```

3. This header tells the browser: "This is not a normal response. This is a stream of events. Keep the connection open."
4. The server sends data in small parts, called chunks or events, whenever new data is ready.
5. The connection stays open until the stream ends or someone closes it.

After the first request, data moves in one direction only: from the server to the client. The client sends its question or context at the start, then waits for the server's answers.

You can think of SSE as a normal HTTP response that the server sends very slowly, in small pieces, instead of all at once.

### Why the Cost Is Lower

With polling, every update cycle can need a new connection and new request work. With SSE, you pay the connection cost once, then the server sends small events on the same connection.

Each event has a small overhead of only a few bytes. A new polling request has a much bigger overhead. So when there are many updates, SSE saves a lot of cost compared with polling.

## The Event Format

The server sends plain text. The format is very simple and has only a few fixed fields. The browser ignores lines it does not understand, so the format is easy to predict and parse.

### A Simple Event

```text
data: Hello

```

- `data:` is a fixed key. It means: "Here is a piece of the stream."
- The empty line after it is very important. It is not a mistake. The empty line tells the browser: "This event is complete."

If the server sends many events, it puts an empty line between them:

```text
data: Hello

data: How are you?

```

### JSON Data

Most of the time, the data is JSON:

```text
data: {"text": "Hello"}

```

The client reads the text after `data:` and parses it in the format it needs.

### Custom Events

An event can have a name. Use the `event:` field:

```text
event: user-typing
data: {"userId": 5}

```

This means: "Do not treat this as a general message. This is a `user-typing` event." The client can listen to each event name and handle it in a different way.

In the ChatGPT example from the lesson, the stream sent custom events such as delta events with small parts of the answer. At the end, it sent a signal that the response was complete, so the client knew the stream was finished. If the user sends a new message, the client makes a new request and receives a new stream.

### Event IDs

An event can also have an ID:

```text
id: 42
event: message
data: {"text": "Hello"}

```

The ID is very important when the connection breaks. If the client received events 1 to 42 and then the network cut, it does not need to start from zero. On reconnect, the browser can tell the server the last event ID it received, and the server can continue from event 43.

### Heartbeat Comments

Sometimes the server has no new data, but it wants to keep the connection alive. It can send a comment line that starts with a colon:

```text
: heartbeat

```

This tells the browser: "I am still here. The connection is still open. Wait for the next event." It keeps the browser from thinking the connection is dead.

### The Format Rules

- Every event ends with an empty line.
- A line that starts with `:` is a comment, often used as a heartbeat.
- The important fields are fixed and limited: `data`, `event`, `id`, and `retry`.
- The data itself can be in any format you choose, such as plain text or JSON.

## A Real Example: ChatGPT

In the lesson, we looked at a real AI chat request in the Network tab.

- The response header had `Content-Type: text/event-stream`.
- The Network tab showed an event stream view, not a normal finished response.
- Events arrived one by one, with an empty line after each event.
- Some events were custom events, such as delta events with small parts of the answer.
- The client collected the small parts, joined them together, and showed the growing answer on the screen.
- At the end, a final signal told the client that the response was complete.

This is the same basic format: `event:` and `data:` lines, then an empty line, again and again.

## The EventSource API

The browser has a built-in API for SSE called **EventSource**. It has existed for a long time, and it makes handling the stream simple. It also solves many problems that we had to solve by hand with polling.

```js
const source = new EventSource("/api/updates");

source.onmessage = (event) => {
  console.log("New message:", event.data);
};

source.onerror = () => {
  console.log("Connection error");
};

// When you want to stop:
source.close();
```

- `onmessage` runs when a normal message arrives.
- `onerror` runs when there is an error.
- `close()` closes the connection when you are done.

### Listening to Custom Events

With one connection, you can listen to many custom event types. Each type can have its own handler:

```js
const source = new EventSource("/api/updates");

source.addEventListener("message-created", (event) => {
  // Handle a new message
});

source.addEventListener("user-typing", (event) => {
  // Handle typing status
});
```

The server sends chunks on one stream. Each chunk has a type, and the client routes each type to the right handler. So you keep one stream, but you can handle many different kinds of events.

## Automatic Reconnection

This is one of the strongest features of SSE.

With Long Polling, if the connection is lost, you must handle retry and reconnection by hand. You also need to think about how to continue from the point where you stopped.

With EventSource, reconnection is automatic in most cases:

1. The connection breaks.
2. The browser waits a short time, often about 3 seconds.
3. The browser reconnects to the same endpoint.
4. If events have IDs, the browser sends the last event ID it received.
5. The server continues after that event. For example, if the last received event was 42, the server sends 43 next, not 1.

The best part: you write almost no code for this. The browser does it for you, as long as the server sends event IDs and knows how to continue.

With polling, we wrote code for backoff, retry, and continuing from the last point. With SSE, you get this behavior for free.

## Five Things to Think About

SSE is strong, but there are five problems or limits you must think about.

### 1. Authentication Headers

The native EventSource API does not let you send custom headers, such as an `Authorization` header with a token. There are three common solutions:

- **Token in the URL:** Put a token in the query string. This is risky, because URLs are often logged. If you do this, use a short-lived token made only for this connection.
- **Cookies:** Rely on cookies for authentication. This needs care with origin and same-site settings.
- **A polyfill:** Use a library such as Microsoft's `fetch-event-source`. It lets you send a normal POST request with headers and a body, while still keeping the benefits of SSE. Many AI apps use this approach, because it feels like a normal request and still gives you streaming.

### 2. Connection Limits per Origin

Browsers limit the number of open connections to the same origin. With HTTP/1.1, the limit is about 6 connections. If a user opens many tabs and each tab opens an SSE connection, the seventh tab may not receive updates.

Solutions include using HTTP/2, which can share one connection, or sharing one stream between tabs instead of opening a new connection in every tab.

### 3. Proxy Buffering

Some proxies and servers buffer the response. They collect several chunks and send them together in one batch. Then the user does not see the answer word by word; it arrives all at once.

To fix this, the server must tell the proxy not to buffer the stream. In the demo, the server set the event-stream content type and disabled buffering, so each chunk went to the client as soon as it was ready.

If your stream arrives in one batch instead of piece by piece, buffering is the first thing to check.

### 4. Stateful Servers and Scaling

Every open SSE connection is held by a server. That server keeps state for the connection. This is the same scaling problem we saw with Long Polling.

You must think about the backend architecture: How will you scale? Do you need sticky sessions, a shared storage such as Redis, or a dedicated service for streams? A big part of streaming is the backend, so your choice must fit your real needs and your expected scale.

### 5. One-Way Communication Only

SSE is server push only. After the first request, the client cannot send messages on the same connection.

If you build a chat app where messages go back and forth all the time, you have two options:

- Keep the SSE connection for server updates, and send client updates through a separate endpoint, such as a POST request. The server then pushes the result on the open connection.
- If the use case becomes complex and you find yourself building the second direction by hand, SSE may not be the best choice. A two-way technique such as WebSockets may fit better.

Ask yourself: Does the client send its context once at the start, and then the server pushes updates? Or do both sides need to send messages all the time?

## Why SSE Fits AI Streaming So Well

AI chatbots are a perfect use case for SSE. Most AI apps today are built on it.

Think about what an AI chat needs:

- The user asks a question. The model may think for 10 or 15 seconds. You do not want the user to wait in silence and then see the full answer at once.
- The model produces the answer in small tokens or chunks. The client shows each chunk as it arrives, so the user feels the model is fast and can start reading.
- After the user asks the question, the model is the one speaking. The user waits until the answer is complete. So one-way communication is enough.
- The payload is text, so the client can parse each chunk and render it in its own format.
- SSE is just HTTP, so you keep all the benefits and tools of HTTP. You do not pay for a new protocol.
- If the connection breaks, automatic reconnection and event IDs can help the stream continue from the last point.

## A Small Demo

In the lesson demo, there was a small chat app. The user wrote a message, and the answer appeared in small pieces, not all at once.

On the server side:

- The server received the chat message.
- It called an AI model through a provider.
- The model answered in chunks.
- For each chunk, the server wrote it in SSE format: `data: `, a space, then the content, then an empty line.
- The response used `Content-Type: text/event-stream`, and buffering was disabled.
- At the end, the server sent a custom `done` event with empty data, so the client knew the stream was finished.

On the client side:

- The client sent a normal POST request with the user's message.
- It read the response as a stream of bytes and chunks.
- It collected the chunks, removed the `data:` part, joined the text, and showed it on the screen.
- When the `done` event arrived, the client knew the answer was complete.

This manual reading works, but EventSource and libraries such as `fetch-event-source` handle the stream in a cleaner way.

## When to Use SSE

Use SSE when:

- Data moves mainly in one direction: from the server to the client.
- There are many updates, and you want to avoid the cost of repeated polling requests.
- You want automatic reconnection without writing retry logic by hand.
- You want to stay with plain HTTP and use its tools and benefits.
- You are building AI streaming, live prices such as dollar or gold prices, notifications, or live dashboards where the user mainly watches updates.

## When to Avoid SSE

Avoid SSE when:

- The client sends messages all the time and both sides talk back and forth, like a full two-way chat. WebSockets may fit better.
- Your data is not text-based streaming, for example video streaming. You need a different technique.
- Your backend cannot hold many open connections, so scaling will be a problem.

## Summary

- Polling repeats requests and repeats connection cost. SSE opens one connection and keeps it open.
- SSE is a normal HTTP request. The key header is `Content-Type: text/event-stream`.
- The server pushes small events. Each event ends with an empty line.
- Events can have `data`, a custom `event` name, and an `id` for resuming after a break.
- Heartbeat comments keep the connection alive when there is no new data.
- The EventSource API gives you `onmessage`, `onerror`, custom event listeners, and `close()`.
- Reconnection is automatic, and with event IDs the stream can continue from the last received event.
- Watch out for authentication headers, connection limits, proxy buffering, stateful scaling, and the one-way limit.
- SSE is a great fit for AI streaming, live prices, notifications, and dashboards.

> Do not ask the server again and again. Open the connection once, and let the server push when it has something new.
