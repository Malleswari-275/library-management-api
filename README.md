# 📚 Library Management System API

A complete backend system for managing books, members, transactions, and fines using Node.js, Express, Sequelize and MySQL. The project implements a state-machine-driven workflow for book statuses and enforces critical business rules with transactional consistency.

This README contains:
- Setup & run instructions
- Environment variables
- API endpoints with request/response examples
- Database schema (MySQL)
- State machine & business rule explanations
- Fine calculation examples
- Thunder Client import instructions
- Recommended test flows and troubleshooting

---

## 🚀 Tech Stack
- Node.js (v16+ / v20 recommended)
- Express.js
- Sequelize ORM
- MySQL (InnoDB)
- dotenv
- Thunder Client (VS Code) / Postman (collection available)

---

## 📁 Project Structure

Library_Management/
│── config/
│ └── db.js  
│  
│── controllers/
│ ├── bookController.js
│ ├── memberController.js
│ ├── transactionController.js
│ └── fineController.js
│
│── models/
│ ├── book.js
│ ├── member.js
│ ├── transaction.js
│ └── fine.js
│
│── routes/
│ ├── bookRoutes.js
│ ├── memberRoutes.js
│ ├── transactionRoutes.js
│ └── fineRoutes.js
│
│── services/
│ ├── bookService.js
│ ├── memberService.js
│ └── transactionService.js
│
│── thunder-client/
│ └── thunder-collection_library-management.json
│
│── http/
│ └── requests.http   (optional REST Client file)
│
│── .env
│── server.js
│── package.json
│── README.md

---

## ⚙️ Installation & Setup

### 1) Clone the repository
```bash
git clone https://github.com/Malleswari-275/LibraryManagement-GPP.git
cd LibraryManagement-GPP
```

### 2) Install dependencies
```bash
npm install
```

### 3) Create `.env` in project root
Example `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=library_db
DB_USER=root
DB_PASSWORD=your_password
DB_DIALECT=mysql
JWT_SECRET=replace_with_a_secret
JWT_EXPIRES_IN=7d

# Business config
MAX_BORROWED_BOOKS=3
OVERDUE_FINE_PER_DAY=0.5
BORROW_DAYS_DEFAULT=14
AUTO_SUSPEND_OVERDUE_THRESHOLD=3
```

### 4) Create the MySQL database
Connect to MySQL and run:
```sql
CREATE DATABASE library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5) Run migrations / start server
This project uses Sequelize. The code is configured to sync models on start (adjust if you use migrations).

Start in development:
```bash
npm run dev
# or
npm start
```

Expected console output:
```
Database connected successfully
Tables synced successfully
Server running on port 5000
```

Scripts in package.json (example):
- "dev": nodemon server.js
- "start": node server.js
- "migrate": npx sequelize-cli db:migrate (if migrations used)
- "seed": npx sequelize-cli db:seed:all

---

## 🧭 API Overview

Base URL (development): `http://localhost:5000/api/v1`

Common headers:
- `Content-Type: application/json`
- `Authorization: Bearer <token>` (if auth implemented)

HTTP status usage:
- 200 OK, 201 Created, 204 No Content
- 400 Bad Request
- 401 Unauthorized
- 403 Forbidden
- 404 Not Found
- 409 Conflict (business rule violation)
- 500 Internal Server Error

---

### Auth (if implemented)
Register
- POST /api/v1/auth/register
Request:
```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "StrongPass123"
}
```
Response 201:
```json
{
  "id": 1,
  "name": "Alice",
  "email": "alice@example.com",
  "status": "active"
}
```

Login
- POST /api/v1/auth/login
Request:
```json
{
  "email": "alice@example.com",
  "password": "StrongPass123"
}
```
Response 200:
```json
{
  "token": "jwt.token.here",
  "member": { "id": 1, "name": "Alice", "email": "alice@example.com", "status": "active" }
}
```

---

### Books
Create Book (admin)
- POST /api/v1/books
Request:
```json
{
  "isbn": "978-1234567890",
  "title": "Node.js Guide",
  "author": "John Doe",
  "category": "Programming",
  "total_copies": 5
}
```
Response 201: created book object

Get All Books
- GET /api/v1/books
Query params supported: `q`, `status`, `author`, `category`

Get Available Books
- GET /api/v1/books/available

Get Single Book
- GET /api/v1/books/:id

Update Book (admin)
- PUT /api/v1/books/:id
Example:
```json
{ "status": "maintenance" }
```

Delete Book (admin)
- DELETE /api/v1/books/:id

---

### Members
Create Member
- POST /api/v1/members
Request:
```json
{ "name":"Bob", "email":"bob@example.com", "membership_number":"M-0001" }
```

Get All Members (admin)
- GET /api/v1/members

Get Member's Borrowed (active) Transactions
- GET /api/v1/members/:id/borrowed

Update Member
- PATCH /api/v1/members/:id
Example:
```json
{ "status": "suspended" }
```

---

### Transactions (Borrow & Return)
Borrow a book
- POST /api/v1/transactions/borrow
Request:
```json
{
  "member_id": 1,
  "book_id": 3
}
```
Server-side checks (atomic transaction):
- Member.status === 'active'
- Member active borrow count < MAX_BORROWED_BOOKS (3)
- Member has no unpaid fines
- Book.available_copies > 0 and status = 'available'
Processing:
- Lock book row, decrement available_copies, create transaction with borrowed_at = now and due_date = now + BORROW_DAYS_DEFAULT
Response 201:
```json
{
  "id": 123,
  "member_id": 1,
  "book_id": 3,
  "borrowed_at": "2025-12-01T12:00:00Z",
  "due_date": "2025-12-15T12:00:00Z",
  "status": "borrowed"
}
```

Return a book
- POST /api/v1/transactions/:id/return
Request:
```json
{ "condition": "good" } // options: good | damaged | lost
```
Processing:
- Lock transaction & book rows transactionally
- Compute overdueDays = max(0, floor((now - due_date) / 1 day))
- If overdueDays > 0: create fine = overdueDays * OVERDUE_FINE_PER_DAY (0.5)
- If condition == 'damaged': set book.status = 'maintenance' and create a damage fine if policy requires
- If condition == 'lost': decrement total_copies (or flag copy lost) and create replacement fine if policy requires
- Increment available_copies (unless lost)
- If member accumulates >= AUTO_SUSPEND_OVERDUE_THRESHOLD (3) overdue transactions => set member.status = 'suspended'
Response 200:
```json
{
  "transactionId": 123,
  "status": "returned",
  "overdueDays": 3,
  "fineCreated": { "id": 45, "amount": 1.5 }
}
```

List overdue transactions
- GET /api/v1/transactions/overdue

---

### Fines
Get fines (filter by member)
- GET /api/v1/fines?member_id=1

Pay fine
- POST /api/v1/fines/:id/pay
Request:
```json
{ "method": "card", "amount": 1.5 }
```
Processing:
- Mark `paid_at` timestamp and set status = paid
- If member has no unpaid fines and not otherwise suspended, they may borrow again
Response 200:
```json
{ "id": 45, "status": "paid", "paid_at": "2025-12-05T09:00:00Z" }
```

---

## 🗃️ Database Schema (MySQL / Sequelize mapping)

Tables (simplified SQL examples)

#### `books`
```sql
CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  isbn VARCHAR(50) UNIQUE,
  title VARCHAR(512) NOT NULL,
  author VARCHAR(255),
  category VARCHAR(255),
  status ENUM('available','borrowed','reserved','maintenance','overdue') DEFAULT 'available',
  total_copies INT DEFAULT 1,
  available_copies INT DEFAULT 1,
  price DECIMAL(10,2) DEFAULT 0.00,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

#### `members`
```sql
CREATE TABLE members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  membership_number VARCHAR(100) UNIQUE,
  status ENUM('active','suspended') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

#### `transactions`
```sql
CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL,
  book_id INT NOT NULL,
  borrowed_at DATETIME NOT NULL,
  due_date DATETIME NOT NULL,
  returned_at DATETIME NULL,
  status ENUM('borrowed','returned','overdue') DEFAULT 'borrowed',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

#### `fines`
```sql
CREATE TABLE fines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL,
  transaction_id INT NULL,
  amount DECIMAL(10,2) NOT NULL,
  paid_at DATETIME NULL,
  reason VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (transaction_id) REFERENCES transactions(id)
) ENGINE=InnoDB;
```

Relationships:
- members 1 --- * transactions
- books 1 --- * transactions
- members 1 --- * fines
- transactions 1 --- * fines (optional)

---

## 🔁 State Machine (Book Lifecycle)

Visual:
```
AVAILABLE → BORROWED → RETURNED (→ AVAILABLE)
             ↓
           OVERDUE → (FINE GENERATED) → RETURNED
ANY → MAINTENANCE → AVAILABLE
```

Allowed transitions (enforced by services):
- AVAILABLE → BORROWED (action: borrow)
  - Conditions: available_copies > 0, book.status == 'available', member valid
- AVAILABLE → RESERVED (if reservation implemented)
- RESERVED → BORROWED (reserved member picks up)
- BORROWED → OVERDUE (action: due_date passes; scheduled job or check)
- BORROWED → RETURNED (action: return; may create fines)
- ANY → MAINTENANCE (admin marks damaged)
- MAINTENANCE → AVAILABLE (after repair)

Notes:
- For multi-copy books we maintain `available_copies` and update status accordingly (e.g., if available_copies becomes 0 you may set status='borrowed' or keep 'available' but hide from available endpoint — implementation detail).
- All transitions that affect multiple tables (book counts, transactions, fines, member status) are executed inside a DB transaction (Sequelize transaction) to ensure atomicity and prevent inconsistent state.

---

## 🧮 Business Rules (Enforced in Service Layer)

Borrowing
- Member must be `active`.
- Member must have fewer than `MAX_BORROWED_BOOKS` (3) active borrowings.
- Member must have NO unpaid fines.
- Book must have `available_copies > 0` and be in an allowable status.
- Due date = borrowed_at + `BORROW_DAYS_DEFAULT` (14 days).

Returning
- Transaction marked `returned` with `returned_at`.
- If overdue: fine created = `overdueDays * OVERDUE_FINE_PER_DAY` ($0.50/day).
- If damaged: book.status → `maintenance` and (optionally) a damage fine created.
- If lost: decrement `total_copies` or mark copy lost and create replacement fine as per policy.

Overdue handling
- A scheduled job (cron / setInterval / background worker) or manual endpoint scans for `transactions` where `due_date < NOW()` and `status = 'borrowed'` and updates them to `overdue`.
- If a member has `AUTO_SUSPEND_OVERDUE_THRESHOLD` (3) or more overdue transactions, `member.status` → `suspended`.

Fines
- Member with unpaid fines cannot borrow.
- Paying a fine sets `paid_at`. When no unpaid fines remain and member is not suspended for other reasons, borrowing is allowed again.

Race conditions & consistency
- Borrow/return flows lock rows using Sequelize's locking options (`FOR UPDATE`) inside a transaction to prevent two members from taking the last copy simultaneously.
- Use transactions to ensure book counts, transactions, and fines are updated atomically.

---

## 🧾 Fine Calculation Examples

- Overdue fine:
  - OVERDUE_FINE_PER_DAY = $0.50
  - Borrowed until 2025-11-15, returned 2025-11-18 → overdueDays = 3 → fine = 3 * $0.50 = $1.50

- Lost book replacement (policy example):
  - replacementFine = book.price * 1.5 (if implemented)

---

## 🧪 Thunder Client (VS Code) / Postman

Thunder Client collection included:
```
/thunder-client/thunder-collection_library-management.json
/thunder-client/thunder-env_library-management.json
```

Import steps (Thunder Client):
1. Install Thunder Client extension in VS Code.
2. Open Thunder Client → Collections → Import → choose the collection JSON above.
3. Open Thunder Client → Environments → Import the env JSON above and update `base_url` & tokens.
4. Run the requests in collection (register/login → create books → borrow → simulate overdue → return → pay fine).

If you prefer Postman, the same JSON can be imported into Postman.

---

## ✅ Recommended Test Flows

1. Seed or create admin user, login as admin.
2. Create several books as admin.
3. Create member A and login as member.
4. Member A borrows up to 3 books (should succeed).
5. Attempt to borrow a 4th book → expected: 409 Conflict with message "Borrowing limit reached (3 active borrowings)".
6. Simulate overdue (adjust `due_date` in DB or run overdue job) → transactions become `overdue`.
7. If member accumulates 3 overdue transactions → `member.status` becomes `suspended`.
8. Return a book late → verify fine created at $0.50/day.
9. Pay fine via POST /api/v1/fines/:id/pay → verify fine marked paid and member can borrow again if eligible.

---

## ⚠️ Troubleshooting

- Database connection errors:
  - Check `.env` DB settings and that MySQL service is running.
- Borrow fails with 409:
  - Check member.status, unpaid fines, active borrow count, and book.available_copies.
- Race conditions:
  - Ensure transactions use proper locking (Sequelize `FOR UPDATE`) when modifying counts.
- Overdue job not running:
  - Ensure your scheduler or periodic job is active; provide a manual endpoint for testing.

---

## 📝 Examples — CURL

Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
 -H "Content-Type: application/json" \
 -d '{"name":"Alice","email":"alice@example.com","password":"StrongPass123"}'
```

Borrow a book
```bash
curl -X POST http://localhost:5000/api/v1/transactions/borrow \
 -H "Content-Type: application/json" \
 -H "Authorization: Bearer <token>" \
 -d '{"member_id":1,"book_id":3}'
```

Return a book
```bash
curl -X POST http://localhost:5000/api/v1/transactions/123/return \
 -H "Content-Type: application/json" \
 -H "Authorization: Bearer <token>" \
 -d '{"condition":"good"}'
```

Pay a fine
```bash
curl -X POST http://localhost:5000/api/v1/fines/45/pay \
 -H "Content-Type: application/json" \
 -H "Authorization: Bearer <token>" \
 -d '{"method":"card","amount":1.5}'
```

---

## 📌 Final Notes

- This README matches the implemented rules in your project:
  - Max 3 simultaneous borrowings per member
  - Overdue fine = $0.50/day
  - Borrow period default = 14 days
  - Member auto-suspend after 3 overdue transactions
- If any endpoint names or request/response shapes differ from your code, provide:
  - `package.json`
  - `server.js`
  - one sample routes file (e.g., `routes/transactionRoutes.js`)
  and I will update the README to match exactly.
- If you want, I can open a PR to add this README to your repo.

Thank you — good luck with your submission! 👩‍💻📖👨‍💻