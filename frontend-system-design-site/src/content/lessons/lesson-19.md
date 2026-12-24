---
title: "Real-time: WebSockets + Recap"
description: "Full duplex, lifecycle, reconnection, and the full comparison."
number: 19
group: "Real-time"
duration: "51:38"
---


## Introduction

This is the last part of our Real-time Updates topic. In the earlier lessons, we looked at Short Polling, Long Polling, and Server-Sent Events. Now we look at **WebSockets**: what they are, how they work, how they are different from the other techniques, and when they are the right choice.

At the end of the lesson, we also do a full **recap**. We compare all four real-time techniques together, and we list the questions you should ask yourself before you choose one of them. The main idea of the whole topic is simple: **the use case decides the architecture.** There is no one technique that is right for every app.

## First, remember what we already have

Before WebSockets, we had three ways to get real-time updates:

- **Short Polling:** The client keeps asking the server again and again: "Do you have new updates?" The server answers, the connection closes, and the client asks again after some seconds.
- **Long Polling:** The client asks once, and if there is no data, the server does not answer immediately. It keeps the request open for a short time, for example 10 or 30 seconds. If data arrives in this time, the server answers immediately. If not, the server answers "no data", the connection closes, and the client asks again.
- **Server-Sent Events (SSE):** The client opens a connection and keeps it open. The server is the source of the data, so only the server writes on this connection. The server can push data to the client at any time.

These three techniques have one thing in common: **the data moves in one direction only**, from the server to the client. In Polling and Long Polling, the client asks and the server only reacts. In SSE, the server pushes, but the client cannot send on the same connection.

## The problem WebSockets solve

Now think about a different situation. What if **both sides** have updates to send, again and again, at any moment?

This is not only theory. It happens in real apps every day:

- **Chat apps:** Person A can send a message at any time. As soon as the message reaches the server, the server needs to send it to person B immediately. Communication comes from both sides.
- **Stock prices and live numbers:** Updates come very often and must arrive fast.
- **Collaborative editing:** Two people edit the same document. Their cursors move all the time. When my cursor moves from one point to another, my client must tell the server, and the server must send this to the other people so they see my cursor move too.

The common point in all these examples: **the client and the server both have updates**, and these updates do not come at fixed times. They can come at any moment. We need a way for both sides to send quickly, without heavy cost. This is exactly where WebSockets fit.

## What is a WebSocket?

A WebSocket is a **full-duplex** connection. Full-duplex means:

- The client can send at any time.
- The server can send at any time.
- Both use the **same open connection**.

It is important to know that WebSocket is **not normal HTTP**. The earlier techniques are all built on HTTP requests, so they are stateless like HTTP. WebSocket is a different protocol.

But it starts in an interesting way: **it begins as a normal HTTP request, then it changes in the middle.** This change is called the **handshake** or the **upgrade**.

## How the handshake works

The client sends a normal HTTP `GET` request to the server, but with special headers. The most important ones are:

- **`Upgrade: websocket`** — This header tells the server: "I want to change our connection from normal HTTP to a WebSocket connection."
- **`Sec-WebSocket-Key`** — A random string the client sends to confirm that it really wants to open a WebSocket. This protects against a request that was sent by mistake. The server can say: "I still need this key from you as confirmation."
- **`Sec-WebSocket-Protocol`** — Another header that can be sent to tell the server which protocol or format the client wants to use on the connection.

Then the server has two choices:

- **Reject the handshake:** The request is treated like a normal HTTP request, and everything stops there.
- **Accept the handshake:** The server answers with a special status code: **`101 Switching Protocols`**. This code means: "Yes, we are upgrading our connection from HTTP to WebSocket."

After this moment, the connection is no longer HTTP. It stays open between the client and the server, and both sides can send messages on it at any time.

## Low overhead: small frames

One big advantage of WebSockets is the very small **overhead**. Overhead means the extra data we pay on top of our real data.

With HTTP, every request carries headers, and this cost is paid again and again when you send requests often. With WebSockets, after the connection is open, messages travel as small **frames**. A frame adds only about **2 to 10 bytes** of overhead. That is very light.

There is a nice experiment that shows this clearly. Imagine we listen to updates for **5 minutes**. The result changes about every 45 seconds, and we compare the techniques:

- **Polling over HTTP** (asking every 10 seconds, so about 30 requests): about **68 KB** of overhead.
- **The technique that keeps the connection open** (SSE): about **16 KB**.
- **WebSockets:** only about **852 bytes**.

So WebSockets cost about **80 times less** overhead than HTTP polling in this experiment. This is one of their most important advantages.

Another point: WebSockets can send **binary data** directly, like files or video data. With normal HTTP text-based sending, binary data often needs encoding first so it can travel as text.

## The WebSocket lifecycle

The lifecycle of a WebSocket in the browser is simple. There are four main events:

- **`onopen`** — The connection is open. Now you can start sending.
- **`onmessage`** — A message arrived from the server. You handle the data here.
- **`onerror`** — Something went wrong.
- **`onclose`** — The connection is closed.

And you send data with the `send` method:

```js
const socket = new WebSocket("wss://example.com/chat");

socket.onopen = () => {
  console.log("Connection is open");
  socket.send("Hello server");
};

socket.onmessage = (event) => {
  console.log("Message from server:", event.data);
};

socket.onerror = (error) => {
  console.log("Something went wrong", error);
};

socket.onclose = () => {
  console.log("Connection is closed");
};
```

This lifecycle is simple, but as we will see, the hard parts are not in opening the connection. The hard parts are: what happens when the connection drops, how we know it dropped, how we reconnect, and how we prove who the user is.

## Problem 1: Reconnection and recovery

In the SSE lesson, we saw a nice advantage: the browser remembers the **last event ID** it received. If the connection drops, the client can tell the server: "The last data I took was number 15. Continue from 15. Do not send from the beginning."

With WebSockets, **we must control this ourselves.** The protocol does not do it for us. So we need to think about four things:

1. **How do we know the connection dropped?** Wi-Fi can stop, power can go, or anything can happen. We need a signal. The `onclose` event helps here: when it fires, we know our connection is now closed, and we can start thinking about reconnecting.
2. **What if reconnecting fails?** If we fail, do we try again immediately, every time? No. We use **exponential backoff**: try again after 1 second, then 2 seconds, then 4, then 8, and so on. Each wait is longer than the one before.
3. **Where were we?** We need to remember the last message we received, like a **sequence number**. When we reconnect, we tell the server: "Continue after number 42." The server then sends only the messages we missed, not the old ones we already have.
4. **What about messages we wrote but never arrived?** A message can be waiting in a buffer and never reach the server. We need to keep it, manage it, and send it again later.

These are the four basics of handling disconnection.

### Exponential backoff and jitter

Exponential backoff means the wait grows: 1 second, 2 seconds, 4 seconds, 8 seconds, and so on.

But there is one more detail: **jitter**, which means adding a little randomness to the wait time.

Imagine the server goes down, then comes back. If 10,000 clients all try to reconnect at the same moment, the server suddenly gets 10,000 connection requests at once. It is like a closed door that suddenly opens and everyone shouts "let us all in now!" — chaos.

With jitter, clients do not all come back together. One reconnects after 1 second, another after 1.5 seconds, another after 1.8 seconds, another after 3 seconds. The traffic is spread out and smooth for the server.

So a good reconnection flow looks like this:

1. The connection drops.
2. The client waits with exponential backoff plus jitter.
3. The client reconnects and tells the server its last message ID, for example 42.
4. The server continues from 42 and sends only the missed messages.

## Problem 2: Heartbeat — is the connection alive or dead?

There is another important question. How do we know the difference between these two situations?

- The connection is open and healthy, but there is simply **no message to send** right now.
- The connection is **dead**, but we do not know it yet.

We need a mechanism to tell them apart. This mechanism is called a **heartbeat**. The client sends a small **ping**, and the server answers with a **pong**. They move back and forth between the two sides.

The idea is simple:

1. The client sends a ping and starts waiting.
2. If the pong comes back, the connection is alive and we continue normally.
3. If no answer comes after some seconds, for example 5 seconds, something is wrong. We should treat the connection as broken and reconnect.

So the heartbeat answers one question: is the connection open and quiet, or is there a real problem?

## Problem 3: Many connections — multiplexing

Now think about a bigger app. Your system may have many different services: a database, a cache, chat, notifications, and more. What if every part needs its own WebSocket connection and its own heartbeat?

If you have 4 parts, you have 4 connections. In real life, you may have 10 or 20. Each connection costs resources, and you pay this cost again and again.

There is one advantage to separate connections: if one part fails, the others stay fine. A delay in one does not affect the others.

But the cost is high. So we ask: why not open **one single connection** and send everything on it?

This idea is called **multiplexing**: one connection, many logical channels on top of it. The difference between the messages is their **identity** — for example, which user or which topic the message belongs to. So instead of one connection per user or per feature, we have one connection, and each message says who it belongs to.

This saves the cost of many connections, saves resources, and saves effort. And if something fails, since everything is in one place, you can know where it stopped and continue from there. This is generally what real systems that use WebSockets do: **one connection, with many things sent over it.**

## Three architecture patterns

When you use WebSockets, you still need to decide **how data flows** in your system. In general, there are three architecture patterns. Each decision gives you some benefits and makes you accept some problems. Your job is to look at the options and choose what fits your app.

### Pattern 1: Everything over the WebSocket

The client sends on the WebSocket, and the server answers on the same WebSocket. For example, Abdullah sends a message to Ahmed, Ahmed replies, and both the message and the reply travel on the same channel.

- **Advantage:** The request and the response are both on the same channel. Nobody tells you "go and ask somewhere else to know what happened." This is very good when you need very low latency and fast back-and-forth communication.

### Pattern 2: Send with HTTP, receive with WebSocket

The client does not send on the WebSocket. Instead, the client sends with a normal **HTTP request** to a normal endpoint. The server processes it, and when the answer is ready, the server pushes the answer back on the WebSocket.

Think of a video upload or a heavy job: you send the request, a worker processes it, and when it is ready, you get the result pushed to you. You do not need an instant answer on the same channel.

- **Advantage:** You use all the power and benefits of HTTP for sending — it is a normal, well-understood path — and you avoid many connection and proxy problems on that side. The WebSocket is used only for pushing results to the client.

### Pattern 3: Notify first, then fetch

The client sends a request. The server does not answer with the full data. Instead, the server saves the result in a **cache** and sends only a small notification: "Your request number 42 is ready." Then the client sends a normal request to fetch the result of number 42.

- **Advantage:** The result is cached, so it is always available. If the client misses the notification or reconnects later, it can still fetch result 42 at any moment. The server only sends the ID, and the client goes and gets the data itself.

Which pattern is best? It depends on the app:

- If the client needs an instant response and the situation is simple, sending and receiving on the same channel can be best.
- If there is a lot of traffic or heavy work, separating the sending path can use the benefits of the whole architecture better.

## Problem 4: Authentication

Authentication is a real problem with WebSockets. The question is: how do I know the person opening this connection is really the right user?

Remember: a WebSocket starts as an HTTP request with a handshake, but the browser API does not let you add **custom headers** to that request. So you cannot simply send your normal `Authorization` header like you do with REST.

So we have two big directions:

- **Authenticate before the upgrade**, while it is still HTTP.
- **Upgrade first, then authenticate inside the socket** as the first step.

Here are the approaches:

### Approach 1: Token in the query string

Put the user's token in the URL itself, like `wss://example.com/chat?token=...`.

- **Problem:** This is risky. Every URL is written in the server logs. Anyone who can see the logs can see the token and steal it, then act as that user. Putting the user's secret inside a URL is not the best way.

### Approach 2: Short-lived ticket

First, send your normal authentication token over HTTP and get back a **new temporary ticket** that lives for a very short time, like 10 or 15 seconds. Then use this ticket to open the WebSocket.

- **Advantage:** Even if the ticket appears in logs, it dies after a few seconds. You never expose the user's main token, the one that lets someone do anything as that user.
- **Cost:** There is an extra HTTP step and a little extra time before the socket opens. But you also know the user is valid **before** you open the socket.

### Approach 3: First message inside the socket

Open the socket first, and make the token the **first thing** the client sends inside it. If everything is fine, the server answers and the connection continues. If not, the server closes it.

- **Advantage:** Simple, and the token is not in the URL.
- **Problem:** Anyone can open a socket with you and hold the connection and resources before proving who they are. This can be abused by opening many connections again and again. You will need protections like rate limiting.

### Approach 4: Cookies

If the user already has a cookie from your site, the cookie travels with the handshake request. The server checks the cookie, and if it is valid, it allows the connection. If not, it closes it immediately.

- **Things to think about:** This depends on your setup — for example, whether the cookie is available for the socket's domain, and what happens if you have several services or domains.

### Approach 5: Using the handshake protocol field

Another advanced approach uses a field that already travels inside the handshake to carry the authentication information with the connection request itself.

- **Things to think about:** Approaches like this can add delay, and your whole connection may depend on things in the middle, like proxies, which can be slow or less reliable.

There is no single perfect answer. Choose based on your requirements: Can you accept a little extra time? Do you have a very large number of users? Are you ready to protect open sockets with rate limiting and other defenses?

## Native WebSockets or a library like Socket.io?

After you understand the protocol, you have another choice:

- **Use native WebSockets** and build everything yourself: reconnection, heartbeat, message format, state, and so on. You do the manual work, but you control everything.
- **Use a higher-level library, like Socket.io.** It handles some of the problems you would otherwise solve by hand, and it manages a big part of the connection state for you. This removes a lot of the overhead from your shoulders.

But remember: even with a library, the connection is still your responsibility, and you still need to think about the architecture. Each step up simplifies things, but each tool is a different thing with its own costs.

Do not rush to use everything. Ask: does my project really need all these details? Does the library solve the problems I actually have? Do I need to build this from zero with my own hands, or not?

## What you gain, and what you still pay

WebSockets are not magic. They do not solve all your problems just because a connection is open.

**What you gain:**

- A true two-way connection: the client sends and the server sends, on the same channel.
- Very low latency for frequent updates.
- Very low overhead per message, as the experiment showed.
- The ability to send binary data directly.

**What you still pay:**

- You must handle reconnection and recovery yourself.
- You must handle heartbeat to know if the connection is alive.
- You must solve authentication without custom headers.
- You must think about multiplexing, message identity, and state.
- Scaling WebSockets on the backend has its own hard details.

So yes, you gain something real compared to the other techniques — but there is still a price, and you must be ready to pay it.

## Recap: comparing all four techniques

Now let us put everything together. We have four techniques:

### Short Polling

- The client asks the server again and again on a fixed interval.
- Simple to build, and it is normal HTTP.
- But many requests return empty, so there is waste and extra load.
- Latency depends on the interval: a longer interval means slower updates.

### Long Polling

- The client asks once, and the server holds the request open until data arrives or a timeout ends.
- Better latency and less waste than Short Polling.
- Still HTTP, so no new protocol.
- But the server must hold many open requests and keep state for them, which makes scaling harder.

### Server-Sent Events

- The client opens a connection, and the server pushes data on it at any time.
- One direction only: server to client.
- The browser helps with reconnection and remembers the last event ID, so recovery is easier.
- Good when the server is the only source of updates, like notifications or live feeds.

### WebSockets

- One open connection, and both sides can send at any time.
- The lowest latency and the lowest overhead per message.
- Best when updates are frequent and come from both sides, like chat and collaborative editing.
- But you pay with more complexity: reconnection, heartbeat, authentication, and scaling are all your responsibility.

## The five questions before you choose

Before you choose a technique, ask yourself these five questions. Every answer makes the options smaller, until the right technique becomes clear.

### Question 1: What does "real-time" mean for me?

How important is it that the data is instant? In a collaborative page, the other user must see your cursor move now. In chat, a message cannot arrive after 10 or 20 seconds. But in other screens that only display data, some delay is fine.

If you truly need very low latency, you may accept the operational cost of WebSockets. If your updates can accept some delay, you can choose something simpler, like polling, and avoid all that cost.

### Question 2: Do I really need two-way communication?

Do both sides need to send on the same channel? Or does the server only push, while the client sends rarely through a normal endpoint?

If the server is the only one talking, you may not need WebSockets at all. SSE, or even normal REST requests, may be enough.

### Question 3: How frequent are the updates?

If updates are very frequent, the client cannot send a full HTTP request every time, with the whole TCP, TLS, and HTTP flow. Frequency is an important factor: the more frequent the updates, the stronger the case for WebSockets.

### Question 4: What is my environment?

The first three techniques are based on HTTP. Long Polling and SSE keep a connection open, but in a different way from WebSockets. You must think about your environment:

- CDNs and proxies between the client and the server
- Backend support: can your backend do the WebSocket upgrade, or not?
- Do you really need the upgrade?

### Question 5: What about operations and scaling?

Each technique has different operational costs: recovery, reconnection, and scaling. How will you scale WebSockets horizontally or vertically? Is it easier to scale with normal HTTP techniques? If the client sends updates through a normal HTTP endpoint instead of the socket, how does that change scaling?

## When to use WebSockets

Use WebSockets when:

- Both the client and the server send updates often, like chat or collaborative editing.
- Latency must be very low, and even a small delay is a problem.
- Updates are frequent, so HTTP request overhead becomes too expensive.
- You need to send binary data directly.
- Your team is ready to handle reconnection, heartbeat, authentication, and scaling.

Do not use WebSockets just because they are famous. If updates come only from the server, SSE may be enough. If some delay is acceptable, polling may be simpler and cheaper.

## Summary

- WebSockets give you one open, full-duplex connection: both sides send at any time.
- The connection starts as HTTP, then upgrades with a handshake: `Upgrade` header, `Sec-WebSocket-Key`, and a `101 Switching Protocols` answer.
- Frames have very low overhead — in the experiment, about 852 bytes against 68 KB for polling over 5 minutes.
- The hard parts are yours: reconnection with exponential backoff and jitter, remembering the last message ID, heartbeat with ping and pong, multiplexing many channels on one connection, and authentication without custom headers.
- You can use native WebSockets or a library like Socket.io, but the architecture decision is still yours.
- Before choosing any real-time technique, answer the five questions: How instant must it be? Do I need two-way communication? How frequent are the updates? What is my environment? What about operations and scaling?

There is no better closing sentence than this: **the use case decides the architecture.** Think well before you decide to use a technique in every problem. Look at your environment, your requirements, and your app — then choose.
