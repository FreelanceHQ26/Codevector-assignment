# CodeVector Backend Assignment

A scalable product browsing backend built with Node.js, Express, MongoDB, and Mongoose.

The system supports browsing 200,000+ products with:

- Newest-first ordering
- Category filtering
- Fast cursor-based pagination
- Snapshot consistency while data is changing

---

## Problem Statement

Build a backend that allows users to browse approximately 200,000 products.

Requirements:

- Show newest products first
- Filter by category
- Pagination should remain fast
- Users should not see duplicate products
- Users should not miss products while data is changing

Example:

If a user is browsing products and 50 new products are inserted or updated during browsing, pagination should still remain consistent.

---

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose

---

## Why MongoDB?

MongoDB works well for this use case because:

- Supports efficient sorting
- Supports compound indexes
- Cursor pagination is easy to implement
- Handles large datasets efficiently

---

## Database Schema

Each product contains:

```js
{
  _id,
  name,
  category,
  price,
  createdAt,
  updatedAt
}
```

Mongoose timestamps are used to automatically generate:

- createdAt
- updatedAt

---

## Seed Script

Location:

```bash
scripts/seed.js
```

The seed script generates:

```text
200,000 products
```

Each product contains:

- Name
- Category
- Price
- createdAt
- updatedAt

### Performance Consideration

Instead of inserting products one-by-one:

```js
await Product.create(...)
```

products are generated in batches and inserted using:

```js
insertMany()
```

This significantly reduces database round trips and improves seed performance.

Run:

```bash
npm run seed
```

---

## API Endpoint

### Get Products

```http
GET /products
```

Response:

```json
{
  "count": 20,
  "snapshot": "...",
  "nextCursor": {
    "updatedAt": "...",
    "id": "..."
  },
  "products": []
}
```

---

## Category Filtering

Example:

```http
GET /products?category=electronics
```

Supported categories:

- electronics
- books
- fashion
- sports
- home

---

## Pagination Strategy

### Why Not Offset Pagination?

Offset pagination:

```js
.skip(page * limit)
```

becomes slower as page numbers increase because MongoDB must scan and skip records.

Example:

```text
Page 1     -> Fast
Page 5000  -> Slow
```

---

### Cursor-Based Pagination

This project uses cursor pagination.

Products are sorted by:

```js
updatedAt DESC,
_id DESC
```

The next page uses:

```http
cursorUpdatedAt
cursorId
```

Example:

```http
GET /products?cursorUpdatedAt=2026-06-24T10:00:00.000Z&cursorId=685a...
```

Benefits:

- Consistent ordering
- No expensive skip()
- Scales better for large datasets

---

## Why Sort By updatedAt and _id?

Multiple products can share the same updatedAt timestamp.

Example:

```text
Product A -> 10:00
Product B -> 10:00
Product C -> 10:00
```

Sorting only by updatedAt can create unstable ordering.

Using:

```js
updatedAt DESC,
_id DESC
```

creates a deterministic order and prevents duplicate or missing records during pagination.

---

## Snapshot Consistency

### Problem

Assume:

1. User loads Page 1
2. New products are inserted
3. User loads Page 2

Without protection:

- Products can appear twice
- Products can be skipped

---

### Solution

A snapshot timestamp is generated on the first request.

Example:

```json
{
  "snapshot": "2026-06-24T12:00:00.000Z"
}
```

All subsequent pages reuse the same snapshot.

Query:

```js
updatedAt <= snapshot
```

This freezes the dataset for the browsing session.

Benefits:

- No duplicates
- No missing products
- Consistent browsing experience

New products become visible when the user starts a new browsing session or refreshes Page 1.

---

## Indexing

The following compound index is used:

```js
{
  category: 1,
  updatedAt: -1,
  _id: -1
}
```

Benefits:

- Faster filtering
- Faster sorting
- Faster cursor pagination

---

## Validation

The API validates:

### Invalid Category

```http
GET /products?category=invalid
```

Returns:

```json
{
  "message": "Invalid category"
}
```

### Invalid Snapshot

```http
GET /products?snapshot=abc
```

Returns:

```json
{
  "message": "Invalid snapshot"
}
```

### Invalid Cursor

```http
GET /products?cursorUpdatedAt=abc
```

Returns:

```json
{
  "message": "Invalid cursorUpdatedAt"
}
```

---

## Running Locally

### Install Dependencies

```bash
npm install
```

### Configure Environment

Create:

```env
.env
```

Example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/codevector
PORT=5000
```

### Seed Database

```bash
npm run seed
```

### Start Server

```bash
npm start
```

Server:

```text
http://localhost:5000
```

---

## Future Improvements

With more time I would add:

- API tests
- Docker support
- Cursor encoding (Base64)
- Rate limiting
- Caching
- Monitoring and metrics

---

## AI Usage

AI tools were used to:

- Discuss pagination approaches
- Review implementation ideas
- Explain cursor pagination and snapshot consistency

All code was reviewed, tested, and understood before submission.

---

## Author

Suryadeep Das
