---
title: "Real-time Updates: Introduction"
description: "The spectrum, staleness window, and the three workarounds."
number: 16
group: "Real-time"
duration: "19:35"
---


**Real-time updates** do not always mean data appears instantly with zero delay. And there is no single fixed technique for every application. Before you choose a technique, you must understand the **use case**, the **requirements**, and the **constraints**. Then you choose the right solution for them.

> Real-time is not one tool. It is a decision you make after you understand the problem.

## Why This Topic Matters

Real-time updates are used in many apps around us:

- Chat apps
- Notification systems
- Live dashboards
- Stock prices and currency prices

The topic became even more important with **AI chatbots** and **AI agents**, like ChatGPT, Claude, Cursor, and Gemini. Many companies now try to add an agentic part or an AI chatbot to their apps, even if the app had no real-time updates or notifications before.

This is also why interviewers ask about it often, in questions like:

- Design a Chat App
- Design a Stock Application
- Design a Live Dashboard

## The Most Important Point in the Interview

The interviewer does not mainly want you to say "the correct answer" or pick a ready tool immediately, like WebSockets.

The interviewer wants to see:

- Do you understand the problem first?
- Do you ask about requirements and constraints?
- Is your decision based on understanding the different tools, or on one tool you memorized and use for everything?
- Can you connect the constraints to the right technique?

> In system design, a big part of solving the problem is asking the right questions and drawing the borders of the problem before you choose the solution.

## Questions to Ask Before Choosing a Technique

### 1. What Does "Real-time" Mean in This Business Requirement?

- Do you need **strict real-time**, where a one-second delay is critical?
- Or is a delay of one, two, or three seconds acceptable, as long as the user does not refresh the page?
- Or do updates happen at fixed intervals anyway, like every 10 seconds?

Each case has different requirements, solutions, and options.

### 2. What Is the Direction of the Updates?

- Do both the client and the server need to send to each other?
- Or does only the server send updates to the client?
- Does the client need to send information to the server continuously, or does information come from the server only?

### 3. How Often Does the Data Change?

- Do updates come every second?
- Do they come at fixed intervals?
- Do they come irregularly?
- Or does data change every few minutes, hours, or days?

Frequency is an important factor in choosing the technique.

### 4. What Is the Infrastructure and Backend Situation?

Even when you design a frontend system, you must understand the other side:

- Do you control the backend? Can you change it?
- Can you introduce a new protocol?
- Or does the backend already exist and will not change?
- Does the current system use sockets?
- Or does it only provide APIs, and you must treat it as a black box?

### 5. What Scale and Load Do You Expect?

- How many users are there?
- What does concurrency look like? Concurrency means how many users are active at the same time.
- How much load will the server carry?

Some techniques are heavy on the server because the server must receive requests and do calculations continuously. Understanding scale helps you compare solutions.

## No One Solution Fits All

Your choice depends on the nature of the app, the use case, the constraints, the infrastructure, and the scale.

Two real examples:

- **LinkedIn Messages** uses **Server-Sent Events**, even though WebSockets give two-way communication and more flexibility.
- **Stack Overflow** uses **sockets** for feed and question updates, even though the updates come from the server.

This proves there is no **one solution fits all**. You can use a technique in the wrong case and it may still work, but you pay extra cost for power you do not need.

## The Real-time Spectrum

Real-time is not true or false. It is a wide **spectrum**. It starts with a very strong need for no delay, and it goes step by step to cases where delay is acceptable.

The categories are:

- **Hard real-time**
- **Soft real-time**
- **Near real-time**
- **Eventual**

Examples:

- An email can arrive one, two, or three seconds late. That is not a real problem for the user.
- A dashboard can update its numbers every period of time, depending on its nature.
- A stock app with high-frequency updates, where the user takes action based on the numbers, may need hard real-time.
- Most of our apps and dashboards are **near real-time**. They do not need high strictness, so some delay is acceptable.

The right question is not: "Do I want real-time or not?"

The right question is: "How real-time do I need it, and what delay is acceptable in my app?"

## Staleness Window

The **staleness window** is the biggest delay that can happen in your app without the user feeling a problem.

Approximate examples:

- If the acceptable delay is under 30 seconds, solutions like **Short Polling** can be among the options.
- If the delay must be under 500ms, options like **Server-Sent Events**, **Long Polling**, and **WebSockets** enter the picture.

But the goal is not to memorize a fixed mapping between a number and a technique. The goal is to understand that every technique:

- gives a certain level of real-time,
- can cause a certain delay,
- and has different requirements and cost.

Some techniques are expensive to implement, but their infrastructure, load, and scalability are better later. Other techniques are very easy to implement, but expensive for the server and infrastructure.

## The Core Problem with HTTP

In the normal HTTP flow:

1. The client starts the request.
2. The server receives the request and processes it.
3. The server returns a response.
4. The connection closes.

The core problem: **the server cannot start the conversation and send data to the client by itself.** The server only answers a request that comes from the client.

That is why all real-time techniques are **workarounds** around this problem. The client starts the connection in some way, but each technique tries to keep the communication channel working with a different level of delay.

## The Three Basic Workarounds

### 1. Client Pull

The client keeps asking the server:

> Do you have new updates?

The client starts the request and controls how often it asks.

Under Client Pull there are two techniques:

- **Short Polling**
- **Long Polling**

### 2. Server Push

The client opens a connection, but the connection does not close. The server can send updates on it whenever it has new data.

This fits single-direction communication, from the server to the client.

The main example is **Server-Sent Events**.

### 3. Full Duplex

The connection stays open and becomes **bidirectional**, which means it works in both directions:

- The client can send data or a request to the server at any time.
- The server can send updates to the client at any time, on the same channel.

The main example is **WebSockets**.

### An Important Trade-off in Polling

If you use Short Polling or Long Polling, you must accept some delay. And if you try to make the delay very small by asking again and again, you can create a big load on the server.

## Summary

- Do not start by choosing WebSockets, Server-Sent Events, or Polling just because they are famous.
- First understand: the real-time level you need, the staleness window, the direction of updates, the frequency of change, the infrastructure and backend constraints, and the scale and load.
- Then choose the technique that fits the use case.
- In the next lessons, we study each paradigm in detail: Client Pull with Short and Long Polling, then Server-Sent Events, then WebSockets, with comparisons and when to use each one.
