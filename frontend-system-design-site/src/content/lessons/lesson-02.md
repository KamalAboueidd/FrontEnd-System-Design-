---
title: "FE vs. BE System Design"
description: "Different goals: backend scale and data, frontend UX and performance."
number: 2
group: "Foundations"
duration: "10:31"
---


## Introduction

System Design is not one job. The frontend and the backend have different goals and different focus areas.

- The **backend** focuses on distributed systems and servers: how data is stored, how many users the system can take, and how services talk to each other.
- The **frontend** focuses on client-side architecture and user experience: how the page is built, how fast it feels, and how easy it is to use.

> Simple idea: the backend asks, "How do we store and serve the data for millions of users?" The frontend asks, "How do we show this data in a fast, clear, and easy way?"

## Backend System Design: Data and Scale

Backend engineers design the parts the user never sees. The main building blocks are:

- **Web Servers:** They receive HTTP and network requests from clients and send responses back.
- **API Gateways:** One single entry point for the system. It handles routing, authentication, and security.
- **Load Balancers:** They spread traffic across many servers, so one server does not crash under too much load.
- **Caches and Databases:** Databases store data safely, for example SQL or NoSQL. Caches, like Redis, keep hot data close so reads become much faster.
- **Microservices:** The system is split into small, independent services. Each service does one job.
- **Message Queues and Streams:** Tools like Kafka and RabbitMQ handle background tasks in an async way, so the user does not wait for slow work.

The big backend questions are about scale: How many requests per second? How much storage? What happens if a server dies?

## Frontend System Design: UX and Performance

Frontend engineers design everything that runs in the browser. The main focus areas are:

- **Rendering Strategies:** Choose how pages are displayed: SSR, CSR, SSG, or Hydration. Each choice changes speed and SEO.
- **Accessibility (a11y):** The app must be usable for everyone, including users with disabilities. This means keyboard navigation, screen reader support, and good contrast.
- **Data Fetching:** Manage caching, pagination, polling, and network states on the client. The user should never stare at a broken screen.
- **Managing State:** Handle complex local and server data flows with tools like Redux, Zustand, or React Query.
- **Performance and Core Web Vitals:** Keep the app fast, make bundles smaller, and prevent UI lag.
- **Components:** Design reusable, modular, and maintainable UI logic, so the team can build new screens quickly.

The big frontend questions are about the user: Is it fast? Is it clear? Does it work on a slow phone and a weak network?

## Case Study: Designing the Facebook Feed

The same product looks very different from the two sides. Let us take the Facebook Feed as an example.

### The Backend Scope

- **Capacity estimation:** Calculate storage, bandwidth, and read/write requests per second before building anything.
- **Database schemas:** Design tables and relationships for users, posts, and feeds.
- **Service scalability:** Scale services horizontally and handle very high server traffic.
- **Scalable feed generation:** Use fan-out strategies to deliver millions of posts efficiently. Fan-out means: when a user posts, push that post into the feeds of their friends, or build the feed when a friend opens the app.
- **Typical users vs celebrities:** A normal user has a few hundred friends. A celebrity has millions of followers. The system must handle these two cases in different ways to protect the servers.

### The Frontend Scope

- **Client-side data storage:** Decide what data stays in memory, in LocalStorage, or in IndexedDB.
- **Feed pagination:** Use infinite scrolling and virtualized lists to save device memory. Only the posts on the screen are rendered.
- **Post interactions:** Likes and comments must give instant feedback. This is called an optimistic update: show the result now, then sync with the server.
- **Creating new posts:** Autosave drafts so the user never loses text, and compress media before uploading.
- **User experience and accessibility:** Smooth rendering, fast loading, and screen-reader support.

> Same feed, two different jobs. The backend makes sure the posts exist and arrive. The frontend makes sure reading and using them feels fast and easy.

## Local Maximum vs Better Decision (Organization Value)

Sometimes engineers make a decision that is great for their own team, but not great for the whole company. This is called a **local maximum**.

### Team Scope: The Local Maximum

- The team looks only at their own effort.
- **Option A** looks better because it is faster, easier, and comfortable for the team right now.
- **Option B** looks worse because it takes extra effort from the team.

### Organization Scope: Global Value

- When you look at the whole company, **Option B** gives huge extra value.
- Option B may be a little harder for one team, but it saves money, speeds up other teams, and improves the whole system.

> Key rule: A great senior engineer does not only optimize for their own comfort. They optimize for the whole organization.

## Summary

- Backend System Design is about data and scale: servers, databases, caches, queues, and microservices.
- Frontend System Design is about UX and performance: rendering, state, data fetching, accessibility, and components.
- In the Facebook Feed example, the backend worries about fan-out and capacity, while the frontend worries about virtualization, optimistic updates, and drafts.
- Good engineers think beyond their own team. A local maximum can hurt the whole organization.
