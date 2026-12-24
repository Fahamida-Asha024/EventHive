# EventHive – Event Management & Ticket Booking API

## 1. Project Overview

EventHive is a RESTful backend API for managing events and ticket bookings. It provides a platform where organizers can create and manage events, while attendees can browse events, book tickets, view their bookings, and cancel reservations.

The application provides secure authentication, role-based authorization, input validation, and PostgreSQL database management.

## 2. Technology Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express.js 5
- **Database:** PostgreSQL
- **Database Driver:** node-postgres (`pg`)
- **Authentication:** JSON Web Token (JWT)
- **Password Hashing:** bcrypt
- **Validation:** Zod

## 3. Features

### Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Two user roles: attendee and organizer.

### Event Management
- Organizers can create events.
- Public event listing and searching.
- View individual event details.
- Organizers can update and delete their own events.
- Automatic seat availability management.

### Booking Management
- Authenticated users can book event tickets.
- Automatic total price calculation.
- Prevent booking when seats are insufficient.
- Users can view their own bookings.
- Booking cancellation with seat restoration.
- Prevent duplicate booking cancellation.

### Security and Validation
- Role-based access control.
- Protected routes using JWT.
- Parameterized SQL queries.
- Input validation using Zod.
- Centralized error-handling middleware.
- Database transactions for booking operations.

## 4. Project Structure

```text
EventHive/
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── event/
│   │   └── booking/
│   ├── utils/
│   │   ├── AppError.ts
│   │   └── jwt.ts
│   ├── app.ts
│   └── server.ts
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 5. Installation and Setup

### Prerequisites

- Node.js 22.x or 24.x
- PostgreSQL
- npm

### Clone the Repository

```bash
git clone https://github.com/Fahamida-Asha024/EventHive.git
```

Navigate to the project directory:

```bash
cd EventHive
```

Install dependencies:

```bash
npm install
```

## 6. Environment Variables

Create a `.env` file in the root directory.

Use the following environment variable structure:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=eventhive_db
DB_USER=postgres
DB_PASSWORD=your_database_password

JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
```

Create a PostgreSQL database named `eventhive_db` and configure the database credentials.

The required database tables are:

- `users`
- `events`
- `bookings`

Create these tables according to the assignment's database schema.

**Security Note:** Never commit your actual `.env` file or expose database credentials and JWT secrets publicly. The `.env.example` file should contain only placeholder values.

## 7. Running the Application

Start the development server:

```bash
npm run dev
```

Build the TypeScript application:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

Local API base URL:

```text
http://localhost:5000
```

## 8. API Documentation

### Base URL

```text
/api/v1
```

### Authentication

Protected endpoints require a JWT token in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Roles

| Role | Permissions |
|---|---|
| Attendee | Browse events, book tickets, view and cancel own bookings |
| Organizer | Create events, manage own events |

---

### 8.1 Authentication Endpoints

#### 1. Register User

**POST** `/api/v1/auth/signup`

Access: Public

Request Body:

```json
{
  "name": "Event Organizer",
  "email": "organizer@gmail.com",
  "password": "Organizer123",
  "role": "organizer"
}
```

The `role` field is optional and defaults to `attendee`.

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Event Organizer",
    "email": "organizer@gmail.com",
    "role": "organizer",
    "created_at": "2026-12-22T10:00:00.000Z",
    "updated_at": "2026-12-22T10:00:00.000Z"
  }
}
```

Possible errors:
- `400 Bad Request` – Invalid input.
- `409 Conflict` – Email already exists.

#### 2. User Login

**POST** `/api/v1/auth/login`

Access: Public

Request Body:

```json
{
  "email": "organizer@gmail.com",
  "password": "Organizer123"
}
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "Event Organizer",
      "email": "organizer@gmail.com",
      "role": "organizer"
    }
  }
}
```

Possible error:
- `401 Unauthorized` – Invalid email or password.

---

### 8.2 Event Management Endpoints

#### 3. Create Event

**POST** `/api/v1/events`

Access: Authenticated Organizer

Headers:

```http
Authorization: Bearer ORGANIZER_TOKEN
```

Request Body:

```json
{
  "title": "Web Development Workshop",
  "description": "A practical workshop for beginners.",
  "category": "Technology",
  "date": "2027-08-20T10:00:00",
  "location": "Dhaka, Bangladesh",
  "total_seats": 50,
  "price": 300
}
```

Success Response: `201 Created`

Returns the created event with its organizer ID and available seats.

Possible errors:
- `400 Bad Request` – Invalid event data.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – User is not an organizer.

#### 4. Get All Events

**GET** `/api/v1/events`

Access: Public

Optional search query:

```http
GET /api/v1/events?search=Technology
```

Success Response: `200 OK`

Returns all events ordered by newest first. Search performs a case-insensitive partial match against event titles and descriptions.

#### 5. Get Event Details

**GET** `/api/v1/events/:id`

Access: Public

Example:

```http
GET /api/v1/events/1
```

Success Response: `200 OK`

Returns event information along with nested organizer information:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Web Development Workshop",
    "organizer": {
      "id": 1,
      "name": "Event Organizer",
      "email": "organizer@gmail.com"
    }
  }
}
```

The `data` object also contains the event's other fields.

Possible errors:
- `400 Bad Request` – Invalid event ID.
- `404 Not Found` – Event does not exist.

#### 6. Update Event

**PATCH** `/api/v1/events/:id`

Access: Authenticated Organizer (Owner only)

Headers:

```http
Authorization: Bearer ORGANIZER_TOKEN
```

Request Body (partial update):

```json
{
  "title": "Updated Web Development Workshop",
  "price": 500
}
```

At least one valid field must be provided.

Success Response: `200 OK`

Returns the updated event.

When total seats are changed, available seats are recalculated based on confirmed bookings. The total seats cannot be reduced below the number of already booked tickets.

Possible errors:
- `400 Bad Request` – Invalid data or total seats below confirmed bookings.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Not the event owner.
- `404 Not Found` – Event does not exist.

#### 7. Delete Event

**DELETE** `/api/v1/events/:id`

Access: Authenticated Organizer (Owner only)

Headers:

```http
Authorization: Bearer ORGANIZER_TOKEN
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

An event cannot be deleted while it has confirmed bookings.

Possible errors:
- `400 Bad Request` – Event has confirmed bookings.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Not the event owner.
- `404 Not Found` – Event does not exist.

---

### 8.3 Booking Management Endpoints

#### 8. Create Booking

**POST** `/api/v1/bookings`

Access: Authenticated User

Headers:

```http
Authorization: Bearer ATTENDEE_TOKEN
```

Request Body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Success Response: `201 Created`

Returns the created booking with booking ID, event ID, attendee ID, tickets booked, total price, and booking status.

Booking operations use database transactions and row locking to protect seat availability.

Possible errors:
- `400 Bad Request` – Invalid booking, past event, or insufficient seats.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – Organizer attempting to book their own event.
- `404 Not Found` – Event does not exist.

#### 9. Get My Bookings

**GET** `/api/v1/bookings`

Access: Authenticated User

Headers:

```http
Authorization: Bearer ATTENDEE_TOKEN
```

Success Response: `200 OK`

Returns only the authenticated user's bookings, ordered by newest first.

Each booking includes nested event information:

- Event ID
- Event title
- Event date
- Event location

#### 10. Cancel Booking

**PATCH** `/api/v1/bookings/:id/cancel`

Access: Authenticated User (Booking Owner only)

Headers:

```http
Authorization: Bearer ATTENDEE_TOKEN
```

Example:

```http
PATCH /api/v1/bookings/1/cancel
```

Success Response: `200 OK`

Returns the updated booking with status `cancelled`.

The event's available seats are restored after successful cancellation.

Possible errors:
- `400 Bad Request` – Event date has already passed.
- `401 Unauthorized` – Missing or invalid token.
- `403 Forbidden` – User does not own the booking.
- `404 Not Found` – Booking does not exist.
- `409 Conflict` – Booking is already cancelled.

---

## 9. Standard Error Response

The API uses centralized error handling.

Example:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

The `errors` array is included when field-level validation errors are available.

## 10. Testing

The API endpoints were tested using Postman.

Testing included:

- User registration and login.
- JWT authentication.
- Event creation and retrieval.
- Event searching and updating.
- Event deletion.
- Ticket booking and seat availability.
- Booking history.
- Booking cancellation.
- Duplicate cancellation prevention.
- Role-based authorization.
- Access without authentication token.

## 11. Deployment Information

**GitHub Repository:**  
https://github.com/Fahamida-Asha024/EventHive

**Live Backend API:**  
 https://eventhive-1-3qoe.onrender.com

**Interview Video:**  
https://drive.google.com/file/d/1zzcjXcvxxRAr8qrgJ-3rEzM8BjY1Bust/view?usp=sharing


The live deployment URL and interview video link will be added after deployment and video publication.

## 12. Author

EventHive Backend Assignment
