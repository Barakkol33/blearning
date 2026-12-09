---
source: blearning/openu-cs/defensive-programming/06-sql/_index.md
---
SQL, or Structured Query Language, is a domain-specific programming language designed for managing and manipulating relational databases. It is the standard language used to interact with and extract information from these databases.

SQL is primarily used with RDBMS (Relational Database Management Systems), which store data in a structured, tabular format with rows and columns. Examples include MySQL, Oracle, PostgreSQL, and Microsoft SQL Server.

## Useful Commands

```SQL
CREATE TABLE Table(column1 datatype, column2 datatype,…);
CREATE TABLE Users(UserID int NOT NULL PRIMARY KEY, UserName varchar(255), Age int);

INSERT INTO Table VALUES (value1, value2, ...);
INSERT INTO Users VALUES (123, "Dan", 12);

UPDATE Table SET column1 = value1, column2 = value2, … WHERE condition;
UPDATE Users SET Age = 12 WHERE UserID = 123;

SELECT column1, column2, … FROM Table WHERE condition;
SELECT * FROM Table WHERE condition;
SELECT UserID, UserName FROM Users WHERE age >= 12;

DELETE FROM Table WHERE condition;
DELETE FROM Users WHERE UserID = 123;
```

## SQL in Python

```python
import sqlite3

# Connect
conn = sqlite3.connect('databasename.db')

# Use this to return TEXT as bytes and not str (if storing non-readable strings)
conn.text_factory = bytes

# Execute without data
conn.executescript(query)

# Execute with data
cur = conn.cursor()
cur.execute(query)
rows = cur.fetchall()

row = cur.fetchone()
value1, value2, value3 = row

# Parameterized queries
cur.execute("QUERY ... VALUES (?, ?, ?);", (value1, value2, value3))

# Save changes
conn.commit()

# Close
conn.close()
```

## SQL in Cpp

```cpp
#include "sqlite3.h"

...

sqlite3* db = nullptr;
char *query = nullptr;
char* error = nullptr;
int result = 0;


result = sqlite3_open("database.db", &db);
if (result != SQLITE_OK) { /* error */ }

query = "QUERY;";
result = sqlite3_exec(db, query, nullptr, nullptr, &error);
if (result != SQLITE_OK) { /* error */ }

sqlite3_close(db);
```

---
