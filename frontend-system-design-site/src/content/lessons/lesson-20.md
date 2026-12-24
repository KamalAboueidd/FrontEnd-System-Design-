---
title: "Data Layer & Caching"
description: "Freshness, invalidation, race conditions, and production architecture."
number: 20
group: "Data"
duration: "30:56"
---


## Introduction

In this lesson, we start a new topic: **caching**.

We will answer simple but important questions:

- How do we use caching inside our application?
- When does a component decide it needs to fetch data?
- After we fetch data, how long can we say this data is **fresh** and safe to show to the user?
- If two views read similar data, or data from the same source, which view is correct?
- Do both views fetch in the same way?
- How do we deal with **deduplication** (not fetching the same data many times)?
- How do we deal with **cache invalidation** (marking cached data as old)?

> The main question of this lesson is: **When do I fetch data, when is my data fresh, and when must I refetch?**

## The Read Path of Data

First, we need to understand the **read path**. This is the road data takes, from the moment the component asks for it until it is shown on the screen.

The read path has four parts:

1. The component, or the client side, decides to **request** the data.
2. We decide **how much data** we need to request.
3. We choose **the way** the data will come to us.
4. After the data arrives, we decide how to **save and structure** it inside the frontend, so we can read it and write it in a smooth way, and so different components and views can work with it.

In the past lessons, we already talked about three of these parts:

- **Pagination**: how we decide the size of the data we need.
- **Normalization**: how we store and structure data on the client side.
- **Real-time updates**: part of how we fetch data and bring it from the server.

The missing part in this chain is the idea of **when** to bring the data:

- When does a component, a view, or a service decide: "I need to fetch data now"?
- After I bring the data, will it stay on the screen forever?
- Can this data change on the server?
- When do I decide that this data needs an update?
- If many views read this data, and each view needs a part of it, does each view fetch alone? Or is there one fixed source that brings the data, saves it in one place, and the different views read from that source?

This is what we talk about in this lesson.

## Example: A Board and a Detailed View

Let us look at an example. We have a board, like a to-do list or a product board. There are two views:

- The **board view** on the left: it shows the whole board and all the tickets — open tickets, in-progress tickets, and closed tickets.
- The **detailed view** on the right: when you want to see all the details of one issue or one ticket, you open this view.

Now, ticket number **42** has two sources of data:

- The board request brings the whole board, with the status of every card. For ticket 42, it brings simple details, like: is it open or not?
- The issue details view brings all the details: all the properties and the content of the issue itself.

So the question is: **which source do I trust?**

Now imagine an update happens. In the board, ticket 42 looks **open**. But when you click it, a new fetch happens for this ticket. In the middle, someone updated the ticket, and now it is **closed**.

So now we have two answers:

- The board says: **open**.
- The details view says: **closed**.

Which one is correct? This is the question we need to answer.

## The Four Places We Save Data on the Client

To answer this, let us remember the different places where we save data on the client side.

### 1. Local UI Data

This is data you need locally. It is not saved anywhere else. It usually lives inside a component, and it is usually temporary data. For example:

- Is the drawer open or closed?
- Is the modal open or closed?
- Which tab is selected?
- What is the value inside an input right now, while the user is typing?

The user will either submit the input (for example, save a comment or a post), or ignore what he wrote. So this data is local and temporary.

### 2. URL Data

This is data saved in the URL. It tells us:

- Which page are we on?
- Is there sorting or not?
- Are there filters? What are the filter values?

This data is not owned by a component. It is owned by the **location**. The location holds this information and stores the values inside it.

### 3. Server Data

This is the data we talk about in this lesson. It is the persisted data, and it has the read path we talked about:

- When does the component decide it needs to bring data?
- Is this data valid or not?
- When do we refetch?
- How do we structure the data?

### 4. Persisted Local Storage

This is a mix of the other types:

- It can be part of the local UI data. For example, the user wrote something in a post composer, then refreshed the page. With persisted local storage, he can find his text again.
- It can also be part of the server-originated data, to help us talk to the server later and bring the data we want.

In this lesson and the next lessons, we focus on **server-originated data**, or **server data**. This is the data we cache, save, and manage — including its duplication and how we deal with it.

## What We Design in the Data Layer

The **data layer** is the part we design in this lesson. We design four things:

### 1. Identity

How do we give the data an identity? For example, we have a list of products, or a list of product cards. What is the identity of this data? What tells me: "This whole list is identity number one" or "This is the list of issues" or "This is the list of tickets"?

### 2. Sharing

If we have many views — for example, the board shows card 42, and the detailed view also shows card 42 — this is shared data. So it should have **one request** and **one saved result**, so the different views read the same source of truth. When an update comes to this data, all views see the new update.

### 3. Lifecycle

What is the lifecycle of this data?

- There is no data at all.
- The data just arrived, and it is fresh.
- The data is not fresh anymore, or not valid. We need to refresh it.
- And so on.

### 4. Invalidation

How do we mark data as invalid? How do we do the invalidation we want?

## Cache Identity

The first topic is **cache identity**.

We want a way to name the data we work with. We want a **unique name** for this state. With this name, if component A needs this data, we can know: does component B need the same data, or does it need more data, or less data?

So we need an **identifier**. This identifier marks our data. If any other view in the world wants the same data, I can know from its identifier that it is the same data I already have in the cache.

### Example: Issues with Filters

Imagine a query that brings a list of issues — the tickets from the board example. The issues can be open, closed, or anything. If I do not define the identifier, and I do not say which type of issues I want, this is not a clear query.

But someone can say: "I want the issues, but only the **open** issues, in the project called **Alpha**."

Now this data has an identifier:

- The data comes from **issues**.
- The filter, or status, is **open**.
- The project is **Alpha**.

So the identifier is something like: `issues + open + Alpha`.

If any view in the application needs this data, it must know its filters, or its identifier. If its identifier is the same as mine — issues, open, Alpha — this means the two views need to read the same data. This is a **shared query**: data that both views need.

### One Request for Shared Data

If I know that the issue board, the open count, and the detailed view all ask for the same identifier, I can send **one request** when any of them needs this data.

This means: I have one, two, three, or four places that need the same information. Why should each place have its own source, be responsible for fetching, send its own request, and save its own response?

Instead, we can have **one router, one place**. Since they all need the same identifier, when anyone needs it, I go and fetch it, then save the data. After that, all the views that read from this query get updates automatically, and they all see the same source of information.

## The Freshness Lifecycle

The second part of the data layer is the **freshness lifecycle**. It tells us the steps data goes through.

### State 1: Missing

The data does not exist at all. You did not make the first request or the first fetch yet. For example, you did not bring the list of tickets or the list of issues yet.

### State 2: Fresh

The data just arrived. It is new. The server just sent us the new updates. So we can trust this data: it is fresh data. The different views can read it with confidence. In this state, I do not need to talk to the server again and ask: "Do you have a new update?"

### State 3: Stale

The data becomes **stale**: it is not fresh anymore.

The change from fresh to stale is different from one application to another. For example, my application can have a real-time subscriber — WebSocket, polling, or Server-Sent Events — that tells me when the server has new information. Then the server sends me a signal that the data changed in a different way.

In general, there are rules between the fresh state and the stale state. These rules tell us:

- When do I say: "This data is not fresh anymore, and it needs an update"?
- What technique, or what way, will I use to send a request for the new data, so the stale data becomes fresh again?

### State 4: Inactive

**Inactive** means nobody looks at this data anymore. There are no listeners or observers watching this piece of data.

The data stays in this state for a while. After a long time with no observers or subscribers looking at it, this data becomes a chance to delete it from memory. We can remove it from memory. This is what changes it from inactive to **removed**.

### Stale Data Is Not Wrong Data

This is a very important point: **stale data does not mean wrong data**.

Stale data means: this data was a correct state at some time. It is not wrong data. It is only a sign that I need to fetch again, or try again, to check if there is new data or not.

Stale data helps us in two ways:

- It tells us we need to bring new data.
- It lets us keep showing data in the view. For example, you have a board, and an update happens to the tickets — new tickets are added. This does not mean you delete the board and leave it in a loading state until new data comes. You keep the stale data in the view as it is, and you do a **background refetch** or background update that brings the new data. Then you update the view with it.

So stale data is useful because it was correct at some time. It is important to show it until we prove the opposite: that there is new data, or a new change, that we need to update in our board.

You will notice that most patterns in the applications we use look like this:

- The **first load** has a skeleton or a loading indicator.
- When there is a sign that the data is old and needs refetching, you see an indicator that says: "I am refetching now. User, the data you see now is fine, but I am refetching as a kind of validation, to check if there are new updates."

So you need to think: am I fetching for the first time, or am I refetching as part of validation — bringing new data based on the old data I have, and based on the sign that told me: "Your data is old, you need to make a new request"?

## Refetch Triggers and the Freshness Budget

Next, we talk about **refetch triggers**. These are the things that make me say: "Now I need to refetch the data. I need to invalidate the cache, or bring this data again."

Before we look at the triggers one by one, you need to answer an important question:

> **What is the freshness budget of my app?**

This means: how much can the data be late? How much can the shown data not be the newest thing, while there may be different updates?

This idea is connected to the real-time updates spectrum from the past lessons. Real-time is not the same in all apps:

- Some apps need strong real-time updates. For example, a trading app cannot accept late data. If there is an update, it must be visible.
- Other things can accept some delay. For example, app reviews on an app store: if the rating is 4.3 or 4.2, it is not critical. The data can be a little late, and its updates can be a little late.

The same idea applies to triggers and data freshness: how fresh does this data need to be? How much can the app accept that its data is not fresh, and stale data is shown to the user?

### Examples of Refetch Triggers

There are many examples of triggers. You do not need to use all of them, but you can take them into account when you design your cache.

**Window focus:** The user opened your tab, then went to do something else and switched tabs. Your tab was not focused. Then the user came back. In the background, during the time he was away, updates happened on the server. So you need to refetch the data and invalidate the cache again, to bring the new updates from the server.

**Network reconnect:** The network disconnected and then connected again. The app was using the cache data in the different views. So when the network reconnects, or the network changes, you need to do invalidation.

**Explicit invalidation:** Your app depends on a signal, like WebSocket or Server-Sent Events. The server sends a message: "Refetch. Your data is old." This is an explicit signal to update the data.

There are different ways and ideas for triggers. They change based on:

- The needs of the person.
- The needs of the app.
- The freshness budget we talked about.

You need to think about these parts and the different triggers when you design your cache.

## Races and Race Conditions

Now we talk about **races**, or **race conditions**.

Imagine the user is searching in our app. We look for the tickets that match his search, and we show them to him.

First, the user types `RE` in the search. After debouncing, we send a request. This request is a little late. While it is late, the user continues and completes the word `REACT`. So a new request, a second request, is sent.

Now we have different cases.

**Case 1: Responses arrive in order.** The first request runs, the second request runs. The data of the first returns and we update. The data of the second returns and we update. The data is shown in the natural sequence.

As a view, to decide what to show, you need two things. First, you need to know: what is the last thing, or the **active key** — the view that should be shown? Based on what we said, the view that should be shown is the latest one. The latest is the word `REACT`. So we can say `REACT` is our key.

**Case 2: Responses arrive out of order.** The second request returns before the first request.

If I always force my state or my UI with the new data that arrives, I do not take into account that the first request may be late, and the data of the second request may come before the data of the first.

So here is an important point: **you need to fetch and store by request key.**

In your cache, you have the key `RE` and its data. You also have `REACT` and its data. But this is completely separate from the question: "What do I show?"

I show the latest. I show the active key.

So in our case, I save both results in the cache, because I already made the request and paid the cost of this search, so I need to save its results. But what is shown to the user in the view is the active key, or the latest key — in our case, the word `REACT`.

## Cache Invalidation: One Change, Many Queries

Next, we talk about **cache invalidation**: when do I need to say the cache needs invalidation, and the data I have is stale data that I need to update?

Imagine we have many queries, or many cache keys:

- A query for one issue: "Bring me issue number 42."
- Another query, or another view, that shows the open issues.
- The count of issues in a project.
- The number of tickets for a user, based on his ID.

These are different queries, different identities, and different cache keys.

Now imagine an update arrives: "Issue number 42 changed." This can come from WebSockets, Server-Sent Events, polling, or any way we knew that issue 42 changed.

Now I have very important information. I need to see: based on this change, which queries depend on it, or will be affected by this update?

For example:

- Issue 42 itself will be affected, because it changed.
- The open issues will change. I do not know: was this issue open and became closed, so I need to reduce the count or remove it from open? Or was it closed and became open, so the closed list also changes? Or was it deleted, so the count of issues in this project needs to go down, or up, and so on?

So an important point is: **one change on the server can affect different reads, or different queries.**

We need to decide when we need to update, and when a signal needs us to update. Because:

- If, with every big or small signal, you start invalidating many things, in the end you will do too much invalidation. You will have overhead and heavy traffic, because you update all the time.
- On the other side, if you do not react to every signal, and you only update on very few signals, in the end you will have late data and a lot of stale data.

So you need **balance**: when do I need to invalidate? Which signals do I really need, so I start invalidating specific queries that are connected to the change that happened?

## Small Notification vs Canonical Snapshot

This takes us to an important point: the relationship with real-time updates.

We need to ask ourselves: when a signal comes and says "this data changed" or "this issue changed" or "this ticket changed", what does this notification look like?

There are two versions of this:

### Version 1: Small Notification

Nobody tells me what changed. The signal only says: "Issue number 42 changed." Or: "Issue 42 changed, and the version you need to fetch is version 8."

So it marked my data as stale data, and I am responsible for going and fetching this data.

**Good side:** It is easy. It only tells me the issue changed. I follow the normal steps of updating the cache: I fetch the data with the normal endpoint, in the normal way, and the mechanism updates the cache.

**Bad side:** It leaves me to go again and try to bring this data from the start. I do not have the new value yet.

### Version 2: Canonical Snapshot

The signal says: "This issue was updated, and here is the new issue. Here is the new update."

When the signal comes, the whole update comes with it. So I can depend on this canonical snapshot as a source of truth to update the whole issue.

**Good side:** You have the value right away. The update itself is with you.

**Bad side:** There is overhead, or a cost, with this approach: you need to **merge** this data.

If I use the normal request to fetch data with my endpoint, there is already a mechanism and steps to update the cache with this data. But with a canonical snapshot, I need a way to make separate **handlers**. These handlers take the issue and think: how will I merge this issue with the cache?

It is a trade-off:

- In the small notification, you do not have the update, but you gained that you follow the same steps of updating the cache.
- In the canonical snapshot, you have the value right away, but you need to think and do your own merge of the new data with the data you have in the cache.

## The Cache Is the Source of Truth

This takes us to an important point: we need a mechanism that makes sure **the cache is in the middle. The cache is the source of truth.**

You do not update data by hand. You do not connect a component directly to WebSockets, so the component itself listens to WebSockets, and when an update comes, the component does the merging.

The one responsible for updating this data must be a fixed source. In our case, it is the **cache**.

Whatever the technique, signal, or way you know that data will update, it must go through the **shared cache**. The cache must see it.

Because if you connect the update to a component, in the end you will have other views and other components that need to read the same update, but they do not see it, because it is local inside this component. You connected the signal source directly to the one who uses the signal.

So the shared cache is very important.

### Example: Small Notification Through the Shared Cache

The signal source — WebSockets, polling, or Server-Sent Events — says: "I have an update for issue 42."

The shared cache is responsible for:

1. **Identity:** deciding which queries this update is connected to.
2. **Freshness:** checking if this change really needs revalidation or invalidation again, or if it is a change with no effect, based on the freshness budget we talked about.
3. **Invalidation:** saying "fetch issue 42 again", and handling the mechanism of merging the data from issue 42 into the shared cache.

This step makes many problems much easier. You do not connect the component to the signal source. You have a fixed source in the middle, responsible for the connection between the signal and the thing that changed, and the readers who read this data or depend on it.

## Production Architecture: The Four Layers

Now we talk about **production architecture**: how do we use all of this in production? How do we map the concepts and steps to libraries that people use every day in production?

If we summarize the read path, we can divide it into four steps, or four layers:

### Layer 1: Views (Observers)

This is logical: we have people who need to read this data. For example, a board, a detailed view, and a count of open cards and closed cards.

So first, we need **observers**. We need views. We need someone who really needs this data and needs to read it.

### Layer 2: Observers / Cache (Identity)

This layer is responsible for deciding that every query has an identity. I have an ID, or an identity, or an identifier that tells me: "This query — this is the unique thing for it."

This helps me know: if different views need the same data, these views can use one request, use one response, and all read from the same cache, with the same key, or the same query.

### Layer 3: Read Policies

These are the policies that are different from one app to another. They depend on:

- How fresh do you need your data to be?
- When do you do retries?
- What are the different invalidation triggers?
- Your freshness budget.

### Layer 4: Fetching Layers

These are the layers that go and fetch the data and talk to the server directly. This can be normal HTTP requests, or signals that come from a socket, from polling, or from Server-Sent Events.

These are the four layers we need to think about, and see how each one maps inside our application.

## This Works with Any Framework or Library

Everything we said until now is **framework-agnostic**. It works if you use React, Vue, or Angular, with any framework.

But we need to see how this is really used inside our apps, in libraries like **TanStack Query** and **RTK Query** (Redux Toolkit Query).

There are many differences between libraries and tools. But the main goal is to see: whatever the tool is, it must follow the concepts and questions we talked about. It must map an identifier. How does it manage the identifier?

For example, in **TanStack Query**:

- The identifier is the **query key**. You define a key for the query.
- It does invalidation with `invalidateQueries`.
- The cache shape is key and response: you have a key, and you have its response saved, like normalization.
- The main trade-off: general lifecycle control, with no automatic entity graph.

You will find differences between one library and another. One can be very strong and suitable if you use Redux. One depends more on keys. One lets you customize the keys layer and how you structure it. There are many options.

But the main goal is this: with any tool, and any framework we use, they all must depend on the same structure. They all must have:

- An **identifier**: a way to identify my data.
- A way to do **revalidation**.
- An identifier with a **dependency** on this query, so when this dependency changes, I need to refetch again and do invalidation.

With any tool, they must have the same structure, or the same base that moves them all in the same way.

## Summary

Let us summarize what we talked about:

1. **Identity:** How do you have an identity for every query, or every type or shape of data?
2. **Fresh data:** How do you save this data, and know it is fresh?
3. **Signals:** What signals tell us this data was updated?
4. **Invalidation:** You need a mechanism to invalidate, or refresh, this data.

If we summarize the whole lesson, it is about one thing. The main question is:

> **When do I need to call for data? When do I say my data is fresh? When do I say: now I must refetch the data?**

Many factors affect this:

- Your techniques.
- Your freshness budget.
- The dependencies.

You go through all the steps: from identify, to fresh data, to invalidation, to validation. All these steps are important so you can say: "The data shown to the user on the screen is data the user can trust."

And this is 100% different based on the nature of your application.
