---
title: "Normalization"
description: "Store each entity once. Reference it by ID everywhere else."
number: 15
group: "Data"
duration: "46:14"
---


Most applications we build are **relational**: data is made of **entities** connected by relationships. Think of a Facebook News Feed. We have a `User`, a `Post`, and a `Comment`. Each post has an author and comments, and each comment has an author.

The problem is that the backend usually returns data in a **nested structure**. So the same entity, like the author, repeats in many places: as the author of a post, as the author of a comment, and again in another post.

**Normalization** means changing nested data on the client into a **flat** structure, split into separate entities like database tables. Each entity is stored **once**, in one single place. Everything else points to it by its **ID**, instead of copying its content.

The API stays the same. Normalization is only a **transformer** at the client boundary, before you store data in state.

> Core rule: store the full object **once** in an entities map (`byId`), and everywhere else store only its `id` as a reference.

## Problems with Nested and Duplicated State

Imagine a social app where **Sara** wrote 2 posts in the feed and also appears in the profile sidebar. Without normalization, her data is copied in 3 different places:

```javascript
// Duplicated state: Sara's data is repeated in 3 places
const state = {
  posts: [
    {
      id: "p1",
      text: "Hello world!",
      author: { id: "u1", name: "Sara", avatar: "pic1.jpg" }
    },
    {
      id: "p2",
      text: "Learning System Design",
      author: { id: "u1", name: "Sara", avatar: "pic1.jpg" }
    }
  ],
  profileSidebar: {
    id: "u1",
    name: "Sara",
    avatar: "pic1.jpg"
  }
};
```

If Sara changes her name to `"Sara Ali"`, you must loop through every post and also update `profileSidebar`:

```javascript
// Painful update: loop over arrays and update every copy manually
function updateUserName(state, userId, newName) {
  state.posts.forEach((post) => {
    if (post.author.id === userId) {
      post.author.name = newName;
    }
  });

  if (state.profileSidebar.id === userId) {
    state.profileSidebar.name = newName;
  }
}
```

This code works only because you, the developer, know all the places by hand. If you forget one place, the old name shows in one part of the screen and the new name shows in another part.

### The Four Main Problems

- **1. Duplicate source of truth:** The same information repeats in many places, so there is no single source of truth. If a user changes their name or profile picture, you must update every place. The same problem happens in e-commerce: a product appears on the Home page, in Checkout, and in Favorites. If its price changes, you must update all places.
- **2. Deep immutable updates:** To update one comment, you must walk through the whole feed: every post, then every comment inside it, and keep every property on the way down. One small mistake can lose part of the data.
- **3. Unnecessary re-renders:** Every update returns a new array or object reference for the feed, so all posts re-render. Even `memo` and `useMemo` in React do not help, because the reference itself changed.
- **4. Consistency across screens:** One screen can show stale (old) data while another screen shows fresh data for the same user. The same person appears with two names and two pictures.

## Conditions for Normalization

To normalize data, you need three things:

- **1. Stable ID:** Every entity must have an ID that never changes, like `post.id`, `user.username`, or `comment.id`. A unique identifier is itself a sign that something is an entity.
- **2. Clear relations:** Relationships between entities are clear through IDs. A post connects to its author with `authorUsername` and to its comments. A comment connects to its author and to its post.
- **3. Order:** You keep the order of items as the backend sent them (post 1, then post 2, then post 3), even after you split them apart.

## The Solution: Normalized State (`byId` + `allIds`)

Think of your data like database tables:

```text
users:    { username, name }
posts:    { id, authorUsername, content }
comments: { id, authorUsername, postId, content }
```

Each entity type (`users`, `posts`, `comments`) is stored with **`byId`** plus **`allIds`**:

```javascript
// Normalized state: each entity is stored ONCE in `byId`
const entities = {
  users: {
    byId: {
      user1: { username: "user1", name: "Abdullah Ahmed" }
    },
    allIds: ["user1"]
  },
  posts: {
    byId: {
      post1: { id: "post1", authorUsername: "user1", content: "..." }
    },
    allIds: ["post1"]
  },
  comments: {
    byId: {
      comment1: { id: "comment1", authorUsername: "user1", postId: "post1", content: "..." }
    },
    allIds: ["comment1"]
  }
};
```

- **`byId`:** An object keyed by ID. You reach any entity directly by its ID, in O(1) time.
- **`allIds`:** An array of IDs only. It keeps the order, and it makes search and sort easy without changing the structure inside `byId`.
- **Parent references:** The parent stores IDs only, not content. At render time, if you need the author's details, you go to the `users` table with the ID and get them.

The state you store is the `entities`, not the posts themselves.

## Practical Examples

### A. Rename: Update in One Place

- **Nested:** You loop through every post, compare the author, then loop through every comment and compare its author. You update every place the author appears. If you miss one place, the name is old in one spot and new in another.
- **Normalized:** You update one place only, and the change appears everywhere, because every place reads from the same entity:

```javascript
// Instant update: no loops, update once in `users.byId`
function updateUserName(entities, userId, newName) {
  entities.users.byId[userId].name = newName;
}
```

### B. Load More Comments: Merging and Upsert

- **Nested:** You must find the right post, keep all its details, and merge old and new comments into one array.
- **Normalized:** Merging means running normalization again on the new data. You add the new comments and users to their entities, and you add the comment IDs to the post. `allIds` must stay **unique**: a user ID must not repeat if the user appears again.

Details from the code:

- The transformer function walks through the posts and does an **upsert** for each entity. Upsert means: if the ID was seen before, do not add it again. This stops duplicate information.
- If old components still expect a nested shape, you can **denormalize**: build the nested shape back from the entities before you pass it to them, without changing the component.
- Or you can change how components think: instead of `post.author.name`, the component takes the ID and reads the user from the store directly.

## Cons of Normalization

- **More code:** You write helpers for normalization, denormalization, and merging. And `allIds` must always stay in sync with `byId`.
- **Selectors and different thinking:** The UI is usually built with a nested mindset: a post contains comments, and a comment contains an avatar and a name. So you either change how components are built, or you add a denormalize layer. Selectors become part of your daily work.
- **Mental overhead:** The whole team must understand the entities, the relations, and the merging rules. Wrong merging shows wrong data.
- **Unnecessary overhead:** If the tree is small, or the data is mostly static, normalization is work for nothing.

## When to Use It, and When to Skip It

**Use normalization when:**

- An entity repeats in many places and updates often, and you want to update in one place and see the change everywhere. For example, an author who appears in a post, a comment, a sidebar, and group members.
- You have pagination or incremental updates: data comes in chunks or partial updates, and the client is responsible for merging, like loading more comments again and again.

**Skip normalization when:**

- The UI is mostly read-only and updates are rare. Then the consistency problem does not really exist.
- The server is the source of truth: every update refreshes and the backend returns all the data from the start, so client state cannot go out of sync with the server.

## Summary

- Nested data repeats entities, and repeated data creates update, re-render, and consistency problems.
- Normalization stores each entity once, in `byId`, keeps order in `allIds`, and connects entities by ID.
- Updates and merging become simple, but you pay with more code and more mental overhead.
- Use it when entities repeat and update often, or when the client merges partial data. Skip it for small, static, read-only data.
