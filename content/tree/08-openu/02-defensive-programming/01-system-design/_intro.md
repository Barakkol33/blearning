---
source: blearning/openu-cs/defensive-programming/01-system-design/_index.md
---
## Concepts

- Correctness: Code should meet its specifications under all valid inputs.
- Complexity: Keep algorithms efficient and simple.
- Flexibility: Write modular, reusable components that can evolve.
  - Weak Coupling: Modules should have minimal dependencies on each other,
    meaning one module knows as little as possible about the implementation details of others.
    Achieved by relying on interfaces instead of concrete classes. (צמידות)
  - Strong Cohesion: Elements within a module (like a class or function) are tightly related,
    logically connected, and focused on a single, well-defined purpose. (לכידות)
- Use Cases: Define concrete user stories to clarify expected behavior.

## User Stories

Use cases and user stories describe what the user wants to do and why,
helping designers and developers understand functional requirements and user behavior.

## UML (Unified Modeling Language)

Standardized visual language used to model, design, and document software systems.

It has multiple relationship types.

### 1. Association (→)

- Meaning: A general relationship where one class uses or knows another.
- Multiplicity: 1-to-1, 1-to-many, or many-to-many.
- Example: `User` 0..\* → 1 `Account` (“A user has one or more accounts.”)

### 2. Inheritance (⇑)

- Meaning: A subclass inherits attributes and methods from a parent class.
- Example: `Admin` -> (arrow with dark head) `User` (“Admin is a specialized kind of User.”)

### 3. Implementation (– – – >)

- Meaning: A class implements the behavior defined by an interface.
- Example: `AuthService` – – – > `IAuthenticable`

## Data Flow Diagram

Visual representation of how data moves through a system.
It shows where data comes from, where it goes, and how it’s transformed.

```
[User] --> (Login Process) --> [Database]
```

## Example

### User Stories

1. “As a user, I can register and log in to access my profile.”
2. “As an admin, I can view and manage users.”
3. “The system stores users and login data securely.”

### Identified Classes

| Class       | Responsibility                                     |
| ----------- | -------------------------------------------------- |
| User        | Stores user information like username and password |
| Admin       | Inherits from User, adds admin-specific privileges |
| Account     | Represents user’s profile or data                  |
| AuthService | Handles registration and login logic               |
| Database    | Stores Users and Accounts                          |

### Relationships

- `Admin` inherits from `User`
- `User` has an `Account`
- `AuthService` uses `Database`
- `Database` stores many `Users`
- `AuthService` authenticates a `User`

```plaintext
             +-------------------+
             |     User          |
             +-------------------+
             | - username        |
             | - passwordHash    |
             +-------------------+
             | + login()         |
             | + logout()        |
             +-------------------+
                     ▲
                     │ Inherits
                     │
             +-------------------+
             |     Admin         |
             +-------------------+
             | + manageUsers()   |
             +-------------------+

             +-------------------+
             |     Account       |
             +-------------------+
             | - id              |
             | - data            |
             +-------------------+

User 1 ──── 1 Account
(User has one Account)

             +-------------------+
             |   AuthService     |
             +-------------------+
             | + registerUser()  |
             | + loginUser()     |
             +-------------------+
                     │
             Dependency ──→ Database

             +-------------------+
             |     Database      |
             +-------------------+
             | + saveUser()      |
             | + getUser()       |
             +-------------------+
```

---
