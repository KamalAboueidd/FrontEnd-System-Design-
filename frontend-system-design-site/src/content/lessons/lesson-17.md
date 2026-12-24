---
title: "Real-time: Client Polling"
description: "Short polling, long polling, state, and scaling."
number: 17
group: "Real-time"
duration: "38:32"
---


The core problem with HTTP is simple: the client starts the request, the server responds, and then the connection closes. There is no channel that stays open, so the server cannot send updates the moment they happen.

**Client Polling** is the oldest and simplest solution to this problem. Instead of waiting for the server to say "there is new data", the client itself asks the server every period of time:

> Do you have new updates?

Under Client Polling there are two techniques: **Short Polling** and **Long Polling**.

## 1. Short Polling

The client sends a request every fixed interval, for example every 5 seconds:

- If there is no new data, the server responds with an empty response.
- If new data arrived, the server returns it.
- The client does not care exactly when the data arrived between requests. It only asks at its intervals.

### Interval and Latency

- **Latency** (delay) is directly connected to the interval.
- If the interval is five seconds, an update can be delayed up to five seconds, plus server processing time and round trip time. Round trip means the time for the request to go to the server and the response to come back.
- A smaller interval means less latency, but more load on the server.
- So choosing the interval is a trade-off between update speed and server load.

### The Simple Implementation

The basic idea uses `setInterval` to call a function, often named `poll`, every 5 seconds. The function sends a request to the API, for example `/messages`, sends the last time it asked, and then shows the response.

This simple version has four problems.

### Problem 1: Race Condition

Requests can return in a different order than they were sent. For example, request number 4 is sent before request number 5, but response number 5 arrives first, because request number 4 took longer to process.

This can show data in the UI in the wrong order.

Solutions:

- Use `setTimeout` with recursion, so the next request is not sent until the previous one finishes.
- Or cancel the old request when a newer request is sent, so the newest data is the data that arrives.

### Problem 2: Polling on a Hidden Tab

If the user leaves the tab and goes to do something else, `setInterval` can keep running and sending requests, even though the user is not looking at the application.

This causes:

- extra load on the server,
- battery and internet use for the user,
- and processing for nothing.

The solution is to track tab visibility: stop polling when the tab is hidden, and fetch fresh data when the user comes back.

### Problem 3: No Backoff on Errors

If an error happens or the server goes down, it is wrong to keep sending requests at the same rate, as if nothing happened.

The famous solution is **exponential backoff**: every time failures increase, you wait longer before you retry:

```text
2^0 = 1 second
2^1 = 2 seconds
2^2 = 4 seconds
2^3 = 8 seconds
2^4 = 16 seconds
```

It is also important to set a maximum number of retries, for example 5 or 10 times. If the problem continues after that, show an error state instead of trying forever.

It is also good to add a little **randomness** (jitter) to the retry time. If many clients or tabs get an error at the same time, they will not all retry in the same moment and create a sudden load on the server.

This idea is not only for Short Polling. It matters in any communication with a server or a third-party API.

### Problem 4: Re-rendering Identical Data

If the client asks for messages every time without telling the server when it last got data, the server may return the same data again and again.

This can cause:

- duplication in the data,
- and re-rendering for nothing.

The solution: the client sends something that shows the last time it fetched data, like:

- `lastSeen`
- a timestamp
- a cursor
- an `ETag`

Then the server returns only the new data that happened after the last successful fetch.

### The Better Short Polling Implementation

Instead of a fixed `setInterval`, use `setTimeout` with recursion, and handle:

- whether polling stopped or not,
- the number of failures, to calculate exponential backoff,
- the last `lastSeen`, to fetch only new data,
- stopping polling when the tab is hidden,
- and randomness in the retry time.

Most libraries that include Short Polling already provide some of these things for you.

### The Biggest Problem with Short Polling

The biggest problem is **waste**. The client sends many requests blindly, without knowing if the server even has new data. Many requests return empty and create load on the server and the client for no benefit.

## 2. Long Polling

**Long Polling** was made to reduce the wasted requests of Short Polling.

The idea: the client sends a request to the server. If there is no new data, the server does not respond immediately. Instead, it **holds** the request and keeps the connection open for a period of time, for example 30 seconds:

- If new data arrives during this period, the server responds immediately.
- If the period ends with no data, the server responds that there is no data and closes the connection.
- After any response, the client immediately sends a new request and repeats the process.

The timeout can be 15 or 30 seconds, depending on the nature of the application and how fast data changes.

### Latency in Long Polling

There is no fixed interval, so there is no delay from waiting for an interval.

Latency here depends mainly on:

- server processing time,
- and round trip time.

Because the connection is open almost all the time, the moment data is ready, the server can respond with it immediately.

### Advantages of Long Polling

- Much lower latency than Short Polling.
- Far fewer wasted requests.
- It still works with HTTP, so you do not need a new protocol.
- The main difference on the server side is that it keeps the connection open instead of responding immediately.

Long Polling was used in many applications, and it is still used today. WebSockets can also fall back to Long Polling if a WebSocket connection fails.

### Problems with Long Polling

- **1. Resources and state:** When the server holds a connection, it must keep state for that connection and track it until it responds. This uses resources and adds complexity to the server.
- **2. Load balancer and horizontal scaling:** State connected to a specific server makes horizontal scaling harder. Example: a user uploads a video, and the upload reaches 55% on Server A. If the connection drops and the next request goes through the load balancer to Server B, and Server B does not know the upload reached 55%, the upload may start from the beginning. The progress information exists only on Server A, not in a place all servers can reach.
- **3. Concurrent requests:** HTTP/1 has limits on the number of concurrent requests. If connections stay open and held in Long Polling, you must think about whether this affects other requests the application needs to make.

## Stateful vs Stateless

- **Stateful:** The server keeps information or context about the client or the operation, like upload progress or an open connection.
- **Stateless:** The server does not keep this state, so any server can handle the request.

## Vertical Scaling vs Horizontal Scaling

- **Vertical scaling:** You make the same machine bigger and give it more resources, for example from 8GB to 16GB or 32GB. Its problem: cost grows, and you still have a **single point of failure** if the machine goes down.
- **Horizontal scaling:** You add more machines and distribute the work across them. If one machine goes down, work can move to another machine. But if state lives on only one machine, the other machine cannot continue from the same point.

## Solutions to the State Problem in Long Polling

### 1. The Load Balancer Remembers Each Client

The load balancer makes a mapping between each client and the server it talks to, and always sends the client back to the same server. This is often called sticky sessions.

Advantages:

- It is simple.
- It continues on the existing setup.

Problems:

- **Uneven load:** Many clients can be tied to one server while other servers stay empty.
- If the server goes down, the state on it is lost, and you cannot continue from another server.
- It can be a security risk: if an attacker knows a client is tied to a specific server, they can send many requests to that server until it goes down, like a DDoS attack.

### 2. Shared Storage

Keep the servers themselves stateless, and put the state in shared storage, like Redis.

With this solution:

- Any server can read the state and continue the work.
- The load balancer can distribute requests freely.
- If a server goes down, another server can continue from the last saved state.
- Load is distributed in a better way.

But this solution:

- is harder to implement,
- needs an extra component like Redis,
- and has many server-side details about recovery and how to store state.

## Short Polling vs Long Polling

- **Latency:** Short Polling latency is tied to the interval, plus processing and round trip. Long Polling latency is tied to processing and round trip only, almost.
- **Wasted requests:** Many in Short Polling, because the client asks continuously even if there is no data. Far fewer in Long Polling, because the server responds when data is ready or the timeout ends.
- **Server cost:** Short Polling costs one request per interval per client. Long Polling costs one open connection almost always per client.
- **Scaling:** Short Polling is simpler because it is stateless and holds no connection. Long Polling is harder because it is stateful and the server keeps the connection and its state.
- **Protocol:** Both use HTTP.

## When to Use Each One

**Short Polling fits when:**

- Updates do not happen often.
- The small delay from the interval is acceptable.
- You want a simple, easy solution.
- The application does not need instant real-time.

Do not treat Short Polling as an old technique you must throw away. It is simple, it fits many cases, and it can be a good choice or a fallback depending on the application's needs.

**Long Polling fits when:**

- You need lower latency.
- You do not want to add a new protocol and you will keep working with HTTP.
- You can handle the complexity of keeping state and connections on the server.

## Summary

- **Short Polling:** The client asks every fixed period. It is simple and stateless, but it can waste many requests and create extra load.
- **Long Polling:** The server holds the request until data is ready or the timeout ends. Latency and wasted requests are lower, but it is stateful and harder to scale.
- Choosing the technique is not a frontend-only decision. You must understand its effect on the backend, because a solution that looks simple from the frontend can add big complexity to the server.
