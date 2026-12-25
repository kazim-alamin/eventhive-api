# EventHive API

EventHive is a modular REST API for managing community events and ticket reservations. It supports attendee and organizer roles, public event discovery, seat inventory, booking history, and booking cancellation.

✅ GitHub Repo: [GitHub Repo Link](https://github.com/kazim-alamin/eventhive-api) <br/>
✅ Live Deployment: [Vercel deployment URL](https://eventhive-api-brown.vercel.app) <br/>
✅ Interview Video: [Interview video link](https://drive.google.com/file/d/1Sl7MUxA-bquC94b021QebJRqorDaDc24/view?usp=sharing) <br/>

## Tech Stack

- Node.js 24
- TypeScript with strict mode
- Express 5
- PostgreSQL with the native `pg` driver
- `bcrypt` for password hashing
- `jsonwebtoken` for authentication
- Zod for request validation

## Features

- **User Authentication**: User registration as attendee and organizer role. User login with JWT authentication.
- **Events Management**: Organizers can create, update, and delete events. Events listing and title/description search for public.
- **Tickets Booking**: Tickets booking with seat and event date validation. Show Users bookings with authentication. Booking cancellation with automatic seat restoration.

## Setup

```bash
git clone https://github.com/kazim-alamin/eventhive-api.git
cd eventhive-api
npm install
cp .env.example .env
npm run dev
```

The local server initializes PostgreSQL tables automatically and listens on `PORT`, which defaults to `5000`.

For a production build:

```bash
npm run typecheck
npm run build
npm start
```

## Environment Variables

| Variable         | Required | Description                           |
| ---------------- | -------- | ------------------------------------- |
| `DATABASE_URL`   | Yes      | PostgreSQL/Neon connection string     |
| `JWT_SECRET`     | Yes      | Secret used to sign and verify JWTs   |
| `JWT_EXPIRES_IN` | Yes      | Token lifetime, for example `7d`      |
| `PORT`           | No       | Local server port, defaults to `5000` |

Example `.env`:

```dotenv
PORT=5000
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=verify-full"
JWT_SECRET="replace_with_a_long_random_string"
JWT_EXPIRES_IN="7d"
```

## Project Structure

```text
src/
├── app.ts
├── server.ts
├── config/
├── db/
├── middleware/
├── utils/
└── modules/
    ├── auth/
    ├── event/
    └── booking/
```

Each feature module uses routes, controllers, services, schemas, and types.

## Authentication

Protected endpoints require the JWT in `Authorization`.

Both formats are accepted:

```text
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWTs contain:

```json
{
  "id": "<user-id>",
  "role": "attendee"
}
```

Roles are `attendee` or `organizer`.

## API Base URL

```text
/api/v1
```

## Standard Responses

Success:

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "field_name",
      "message": "Validation message"
    }
  ]
}
```

The `errors` array is optional for business-rule failures.

## API Endpoints

### 1. Register User

`POST /api/v1/auth/signup` - Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`.

Success: `201`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation failure, `409` duplicate email.

### 2. Login

`POST /api/v1/auth/login` - Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success: `200`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` validation failure, `401` invalid email or password.

### 3. Create Event

`POST /api/v1/events` - Organizer only

Header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

Success: `201`

The returned event includes `available_seats` initialized to `total_seats`. `organizer_id` is taken from the JWT. `price` is returned as a string with two decimal places.

Errors: `400` validation failure, `401` missing/invalid token, `403` caller is not an organizer.

### 4. Get All Events

`GET /api/v1/events` - Public

Optional query:

```text
GET /api/v1/events?search=TypeScript
```

`search` performs a case-insensitive partial match on event title or description. Results are ordered by `created_at` descending.

Success: `200` with an event array. An empty search result returns `data: []`.

### 5. Get Event by ID

`GET /api/v1/events/:id` - Public

Success: `200` with the event and its nested `organizer` object.

Errors: `400` invalid UUID, `404` event not found.

### 6. Update Event

`PATCH /api/v1/events/:id` - Event organizer only

Header:

```text
Authorization: Bearer <JWT_TOKEN>
```

At least one of these fields is required:

```json
{
  "title": "TypeScript Masterclass",
  "description": "Updated description",
  "category": "workshop",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 60,
  "price": 1500.0
}
```

Success: `200`.

Errors: `400` validation or invalid seat adjustment, `401` missing/invalid token, `403` not the event owner, `404` event not found.

When `total_seats` changes, `available_seats` is recalculated as `new_total_seats - confirmed_tickets_sold`. Updating `price` does not change existing bookings.

### 7. Delete Event

`DELETE /api/v1/events/:id` - Event organizer only

Header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Success:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: `400` confirmed bookings exist, `401` missing/invalid token, `403` not the event owner, `404` event not found.

### 8. Book Event Tickets

`POST /api/v1/bookings` - Attendee or organizer

Header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Request body:

```json
{
  "event_id": "550e8400-e29b-41d4-a716-446655440001",
  "tickets_booked": 2
}
```

Success: `201`

The booking `total_price` is calculated from the event price and returned as a string with two decimal places.

Errors: `400` validation, insufficient seats, or past event, `401` missing/invalid token, `403` organizer booking their own event, `404` event not found.

### 9. Get User Bookings

`GET /api/v1/bookings` - Authenticated user

Header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Success: `200` with only the authenticated user's bookings, newest first. An empty history returns `data: []`.

Errors: `401` missing/invalid token.

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` - Booking owner

Header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Success: `200` with the updated booking and `status: "cancelled"`.

Errors: `400` invalid UUID or event already started, `401` missing/invalid token, `403` booking belongs to another user, `404` booking not found, `409` booking already cancelled.

## Status Codes

| Code  | Meaning                                                 |
| ----- | ------------------------------------------------------- |
| `200` | Successful retrieval, update, cancellation, or deletion |
| `201` | Resource created                                        |
| `400` | Validation or business-rule failure                     |
| `401` | Missing, expired, malformed, or invalid token           |
| `403` | Authenticated user lacks permission                     |
| `404` | Requested resource or route not found                   |
| `409` | Duplicate email or conflicting booking state            |
| `500` | Unexpected server/database failure                      |

## Database

PostgreSQL tables:

- `users`
- `events`
- `bookings`

`bookings.event_id` cascades when an event is deleted. Confirmed bookings prevent event deletion.

## Contact Info

If you have any queries regarding this project, feel free to contact me.

- **Email**: [hello.kazimdev@gmail.com](mailto:hello.kazimdev@gmail.com)
- **Social**: [Linkedin](https://www.linkedin.com/in/kazimalamin/)
