---
title: "Pagination"
description: "Offset vs. cursor, data drift, and how to choose."
number: 11
group: "Data"
duration: "29:40"
---


**Pagination** is the process of splitting a massive dataset into smaller, manageable chunks. This way, data can be fetched, transmitted, rendered, and navigated efficiently.

Without pagination, rendering unbounded lists causes memory bloat, excessive DOM nodes, slow initial page loads, and backend database strain.

> Do not load everything. Load a small chunk, show it fast, then load the next chunk when the user needs it.

## 1. Why Pagination Matters

When applications scale from tens of items to hundreds of thousands or millions, loading all items at the same time breaks the user experience in 5 ways:

1. **Better Server Load:** It eliminates monolithic database queries that scan entire tables and consume massive memory buffers on the API gateway and database servers.
2. **Reduced Network Traffic:** It transmits only the payload required for the current viewport. This drastically cuts mobile data consumption and load latency.
3. **Lower Client Memory Usage:** It prevents DOM element explosion. Browsers can easily struggle or freeze when rendering more than a few thousand complex DOM nodes.
4. **Application Responsiveness:** It keeps the JavaScript main thread unblocked by avoiding prolonged JSON deserialization and layout thrashing.
5. **Enhanced User Experience (UX):** It provides rapid initial page paint times and predictable navigation states across all device tiers.

### Core Frontend UI Patterns for Pagination

Frontend applications show paginated data through three primary interaction patterns:

**Numbered Pagination**
- User trigger: Clicking explicit page numbers (`1, 2, 3...`).
- Best suited for: E-commerce catalogs, admin tables, search result indexes.
- Key trade-off: High navigation control, but it breaks user flow.

**Infinite Scrolling**
- User trigger: Auto-triggered when the user scrolls near the viewport bottom.
- Best suited for: Social media feeds and discovery platforms (Instagram, TikTok).
- Key trade-off: Seamless immersion, but the footer is inaccessible.

**"Load More" Button**
- User trigger: Clicking a discrete manual CTA button.
- Best suited for: Content blogs, portfolio sites, mobile-first product lists.
- Key trade-off: The user keeps explicit control over scrolling and data fetching.

## 2. Offset-Based Pagination (Page-Based)

Offset-based pagination is the traditional and most widely understood pagination strategy. It relies on two fundamental integer parameters:

- **`limit` (or `size`):** The number of records to return per page.
- **`offset`:** The exact number of records to skip from the beginning of the entire dataset.

### Mathematical Mapping

When exposed to clients as a user-friendly page number (`page`), the backend translates it into an offset using a simple linear equation:

```text
Offset = (Page - 1) × Size
```

For example, with a page size of 3:

- **Page 1:** Offset = (1 - 1) × 3 = 0
- **Page 2:** Offset = (2 - 1) × 3 = 3
- **Page 3:** Offset = (3 - 1) × 3 = 6

### SQL Mechanics

The database executes the query using the standard SQL `LIMIT` and `OFFSET` clauses:

```sql
-- Fetch Page 1 (first 3 posts)
SELECT * FROM posts
ORDER BY id ASC
LIMIT 3 OFFSET 0;

-- Fetch Page 2 (next 3 posts)
SELECT * FROM posts
ORDER BY id ASC
LIMIT 3 OFFSET 3;
```

### Advantages of Offset-Based Pagination

- **Direct Page Navigation:** Users can instantly jump to any arbitrary page number, for example jumping directly to Page 42 via `/posts?page=42`.
- **Easy Total Page Computation:** By running `SELECT COUNT(*) FROM posts`, the frontend can calculate total pages: Total Pages = ceil(Total Count / Page Size).
- **Simplicity and Ecosystem Support:** Native support across almost all database engines, ORMs (Prisma, TypeORM, Hibernate), and REST API conventions.

## 3. The Critical Flaws of Offset-Based Pagination

Despite its popularity, offset-based pagination suffers from two severe architectural bottlenecks. They make it unsuitable for dynamic, large-scale systems.

### Flaw 1: Inaccurate Page Results (Data Drift and Duplicates)

In dynamic systems where records are frequently inserted or deleted (such as social feeds, comment sections, or messaging logs), the fixed numerical offset is decoupled from the actual data records.

**The Duplicate Item Scenario:**

1. **Initial State:** The user loads Page 1 with `offset=0&limit=10`. The database returns **Posts #1 through #10**.
2. **Dynamic Insertion:** While the user is reading Page 1, another user publishes a new post (`New Post`). This new post is inserted at the top of the feed (index 0).
3. **Data Shift:** Every existing post is shifted down by one position. What used to be index 9 (Post #10) now shifts to index 10.
4. **Next Page Fetch:** The user scrolls down, requesting Page 2 with `offset=10&limit=10`.
5. **The Bug:** The database skips the first 10 items (`New Post`, `Post #1` ... `Post #9`) and returns the next 10 items starting at index 10, which is **Post #10**.
6. **Result:** The user sees **Post #10 twice**.

> **The Data Loss Scenario:** If a post is deleted from Page 1 while the user is browsing, all subsequent posts shift upward by one position. When Page 2 is fetched, the post that shifted from index 10 to index 9 is skipped entirely. This causes silent data omission.

**Why Client-Side De-duplication Fails:**

Frontend engineers often try to patch this by filtering duplicate IDs in client memory (`set.has(post.id)`). However, this is an anti-pattern:

- If a post is duplicate and discarded, the page now displays only 9 posts instead of 10, creating ragged UI jumps.
- Fetching replacement items requires extra network round-trips, multiplying backend latency.

### Flaw 2: Database Query Performance Degradation on Deep Pagination

The second critical issue with offset pagination is how SQL databases execute `OFFSET`.

When an API executes:

```sql
SELECT * FROM posts
ORDER BY id ASC
LIMIT 10 OFFSET 50000;
```

A common misconception is that the database magically seeks directly to row 50,000. **It does not.**

- The database engine must scan and read **50,010 rows** from disk or index.
- It loads all 50,010 rows into memory, discards the first 50,000 rows, and delivers only the remaining 10 rows.
- **Time Complexity:** Query execution time scales linearly with the offset: O(N) where N = offset.
- On large tables (millions of rows), deep offsets cause severe disk I/O bottlenecks, high memory consumption, and slow queries that can easily trigger database connection timeouts.

## 4. Cursor-Based Pagination (Keyset Pagination)

Cursor-based (or Keyset) pagination solves both the data drift problem and the performance degradation bottleneck. It abandons row counting.

Instead of saying "skip N items", it says "give me the next N items that come after this specific item".

A **cursor** is a stable, unique, sequential pointer referencing a specific record in the dataset. It is commonly an indexed `id`, an ISO `timestamp`, or an encoded compound value.

### The Request-Response Payload Lifecycle

Cursor pagination works through an asynchronous state handoff between the client and server:

**Round 1 (Initial Feed Request)**

- Client request: Requests the initial batch without a cursor:

```http
GET /api/v1/posts?size=10
```

- Server response: Returns the first 10 items with pagination metadata containing `next_cursor`:

```json
{
  "pagination": {
    "size": 10,
    "next_cursor": "=dxNlcjpVMEC5VOZYTlo"
  },
  "results": [
    { "id": 1, "creator": "Jamila", "content": "..." }
  ]
}
```

The results array contains 9 more posts, up to id 10.

**Round 2 (Fetching the Next Batch)**

- Client request: As the user scrolls near the bottom, the client passes back the `next_cursor` token:

```http
GET /api/v1/posts?size=10&cursor==dxNlcjpVMEC5VOZYTlo
```

- Server response: Decodes the cursor, fetches the next 10 items strictly after that anchor, and supplies a fresh `next_cursor`:

```json
{
  "pagination": {
    "size": 10,
    "next_cursor": "=akdBjpVMEc5VOZYTldI"
  },
  "results": [
    { "id": 11, "creator": "Ahmed", "content": "..." }
  ]
}
```

The results array contains 9 more posts.

**Termination:** When the dataset ends, `next_cursor` returns `null`. This tells the client infinite-scroller to stop listening for scroll triggers.

### SQL Mechanics (Keyset Seeking)

Instead of `OFFSET`, the database query uses an indexed `WHERE` clause:

```sql
-- Database Keyset Seek Query
SELECT * FROM posts
WHERE id > :cursor_id
ORDER BY id ASC
LIMIT 10;
```

**Why This Is Fast:**

Because the `id` column is an indexed Primary Key (B-Tree), the database engine uses an index seek to jump directly to the target row in O(log N) or O(1) time.

- It does **not** scan or read any prior rows.
- Query performance stays completely **constant**, whether you fetch the 1st page or the 1,000,000th page.

### Advantages of Cursor-Based Pagination

- **Constant High Performance:** Query latency is flat and predictable at any scale (O(1) seeking).
- **Immune to Data Drift:** New posts inserted at the top or items deleted in the middle do not change the cursor anchor. Duplicate items and skipped items are eliminated.
- **Optimal for Real-Time Feeds:** Perfect match for high-velocity streaming data, messaging threads, and social networks (Twitter/X, Facebook, Instagram, Slack).

### Disadvantages and Architectural Trade-offs

- **No Random Page Jumping:** Users cannot jump directly to a specific page number (such as "Page 15") without traversing all prior cursors sequentially.
- **Unknown Total Page Count:** It does not provide total page count without running an expensive separate `COUNT(*)` query.
- **Implementation Complexity:** It requires stable unique indexing, cursor encoding (such as base64 serializing timestamp + ID), and handling bidirectional cursors (`prev_cursor` and `next_cursor`) for two-way infinite scrolling.

## 5. Decision Framework: Offset-Based vs Cursor-Based

Choosing between Offset-Based and Cursor-Based pagination is an architectural trade-off. It depends on data volume, data volatility, and user interaction requirements.

**Offset-Based Pagination**
- **Data nature:** Static or slow-changing datasets.
- **Performance at scale:** Degrades linearly O(N) as offset grows.
- **Data accuracy:** Susceptible to item duplication and skips (Data Drift).
- **Page navigation:** Direct random access to any page (`page=5`).
- **Total pages / items:** Trivial to calculate and display.
- **Primary UI pattern:** Numbered pagination controls (`[1] [2] [3]...`).
- **Backend implementation:** Simple out-of-the-box SQL `LIMIT` / `OFFSET`.

**Cursor-Based Pagination**
- **Data nature:** Real-time, highly dynamic datasets.
- **Performance at scale:** Constant O(1) / O(log N) regardless of depth.
- **Data accuracy:** Highly stable; immune to inserts and deletes.
- **Page navigation:** Sequential only; cannot skip ahead.
- **Total pages / items:** Expensive to compute; typically omitted.
- **Primary UI pattern:** Infinite scrolling / "Load More" feeds.
- **Backend implementation:** Requires indexed sort keys and tokenization.

### Senior Engineer Decision Framework

```text
Do users need to jump to arbitrary page numbers?
        /            \
      YES             NO
      /                \
Use Offset-Based    Is the dataset large or frequently updated?
Pagination               /                 \
(E-Commerce,           YES                  NO
 Admin Grids)          /                     \
              Use Cursor-Based          Use Offset-Based
              Pagination                Pagination
              (Feeds, Real-Time         (Simple Static Lists)
               Streams)
```

> **Summary Rule of Thumb:** If the interface has numbered page buttons where the user might click "Page 10", use **Offset-Based Pagination**. If the interface has an infinite scroll or real-time stream where users continuously consume new data (like social media or chat), use **Cursor-Based Pagination**.

## Summary

- Pagination splits a massive dataset into small chunks. It protects the server, the network, the client memory, and the user experience.
- UI patterns: Numbered Pagination, Infinite Scrolling, and "Load More" Button. Each one fits a different product.
- **Offset-Based:** simple, supports jumping to any page and total page count. But it suffers from Data Drift (duplicates and skips) and O(N) deep-page performance.
- **Cursor-Based:** constant performance and immune to Data Drift. But no random page jumping, no easy total count, and more implementation complexity.
- Choose by the product: numbered pages means Offset; infinite feed means Cursor.
