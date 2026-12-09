---
source: blearning/openu-cs/defensive-programming/12-surprising/_index.md
---
- Convert string to int - `std::stoi()` | int to string - `std::to_string()`
- Pointer to function - `int (*fp)(int,int)`
- Stream friend function - `friend std::ostream& operator<<(std::ostream& stream, const Buffer& buffer) { return stream << buffer.data; }`
- `std::map` - `ages.insert_or_assign("Tom", 31)`, `ages.at("Tom")`
ages.at("Tom")
- `std::vector` - 
  - Ctor - `std::vector<int> v(10, 0); // (items, initial_value)`
  - find - `auto it = std::find(v.begin(), v.end(), item); if (it == v.end()) { return "Not found"; } `
  - Access items - `.front()`, `.back()`
- Special functions:
  - `__getattr__` - item not found normmally
  - `__getattribute__` - every member every access
  - `__setattr__` - every assignment
- When DNS uses TCP: If the response doesn’t fit in UDP (even with EDNS0) or the server sets TC=1 (Truncated), the client retries over TCP.
- SQL using Cpp:
  ```cpp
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
- SafeSEH (Safe Structured Exception Handling) restricts exception handler addresses to a validated list in the binary’s load-time table, preventing an attacker from using arbitrary exception handlers to gain control.
