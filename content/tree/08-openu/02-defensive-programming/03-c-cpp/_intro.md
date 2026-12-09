---
source: blearning/openu-cs/defensive-programming/03-c-cpp/_index.md
---
## Basics

Cpp is a compiled language that combines low-level memory control with high-level abstractions.

It has no garbage collector, so it is up to the user to plan objects destruction and memory cleanup.

```cpp
#include <iostream>
#include <string>
#include <cstdint>
#include <algorithm>

int add(int a, int b) {
    return a + b;
}

int main() {
    // Well-defined number types.
    uint8_t age = 25;
    uint32_t salary = 100000;
    uint32_t max = std::max(1,3);
    uint32_t min = std::min(1,3);

    // I/O
    std::cout << "Age: " << age << std::endl;
    std::cout << "Salary: " << salary << std::endl;

    std::string name;
    std::cout << "Enter your name: ";
    std::cin >> name;
    // Also valid: std::getline(std::cin, name);
    std::cout << "Hello, " << name << "!" << std::endl;
    // Get line from stdin with max length:
    int max_length = 1024;
    char data[max_length];
    std::cin.getline(data, max_length);

    // foreach
    std::vector<int> nums = {1, 2, 3, 4, 5};
    for (int value : nums) {
        std::cout << value << " ";
    }
    std::cout << std::endl;

    // strings
    std::string text = "hello world";
    // length()
    std::cout << "Length: " << text.length() << std::endl;
    // substr()
    std::string sub = text.substr(0, 5); // "hello"
    // find()
    size_t pos = text.find("world");
    if (pos != std::string::npos) {
        std::cout << "'world' found at position " << pos << std::endl;
    }

    // numbers <--> strings
    int num = 42;
    std::string str = std::to_string(num);

    std::string text = "123";
    int n = std::stoi(text);
    double d = std::stod("3.14");

    // Function pointer
    int (*fp)(int,int) = &add;
}
```

---

## Cpp Runtime Memory Layout — Stack, Heap, Code, and Growth Direction

When a Cpp program runs, memory is divided into regions:

| Region                  | Purpose                                                         | Example                                         |
| ----------------------- | --------------------------------------------------------------- | ----------------------------------------------- |
| Code / Text Segment     | Stores compiled instructions (functions).                       | `main()` machine code lives here.               |
| Static / Global Segment | Stores global and static variables.                             | `static int counter = 0;`                       |
| Heap                    | Dynamically allocated memory (`new`, `malloc`, smart pointers). | `int* p = new int(10);`                         |
| Stack                   | Function calls, local variables, return addresses.              | Inside `main()`, local `int x = 5;` lives here. |

### Growth Direction

- Stack grows downward (toward lower memory addresses).
- Heap grows upward (toward higher addresses).
  They expand toward each other. Memory collision = stack/heap overflow.

```
| high addresses |
+----------------+
|   Stack (↓)    |
|----------------|
|      ...       |
|----------------|
|   Heap (↑)     |
+----------------+
| low addresses  |
```

### Stack

- Calling convention - how functions pass parameters
  - cdecl - caller cleans stack, used in c/cpp.
  - stdcall - function cleans stack, used in WinAPI.
- Stack Frame - return address, parameters, local variables, registers backup
- ESP - register that stores current location on the stack, changes with push/pop.
- EBP - points to current stack frame.

## Endianness

Little Endian means the least significant byte (LSB) is stored first (at the lowest address).

Example:

```cpp
int x = 0x12345678;
```

Memory layout (addresses increasing →):

```
78 56 34 12
```

Big Endian would store:

```
12 34 56 78
```

Most modern PCs (x86, ARM) are Little Endian.

---

## Manual Memory Management - `new` / `delete`

```cpp
#include <iostream>

int main() {
    int* num = new int(42); // allocate memory
    std::cout << "Value: " << *num << std::endl;

    *num = 100;             // modify value
    std::cout << "New Value: " << *num << std::endl;

    delete num;             // free memory
    num = nullptr;          // avoid dangling pointer

    Dog* d = new Dog(); // create object on heap
    d->bark();
    delete d;           // must delete manually

    return 0;
}
```

---

## References, Move, and Smart Pointers

| Term                             | Definition                                                                                                                   | Example                              |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| lvalue reference (`T&`)          | Refers to an existing object (has address).                                                                                  | `int x = 5; int& r = x;`             |
| rvalue reference (`T&&`)         | Refers to a temporary or movable value. Used for move semantics.                                                             | `int&& temp = 10;`                   |
| `std::move`                      | Casts an lvalue to an rvalue reference, allowing resources to be moved.                                                      | `vec2 = std::move(vec1);`            |
| Smart pointer vs Regular pointer | Smart pointers manage memory automatically; raw pointers require manual `delete` - Shouldn't be used together to avoid bugs. | `new/delete` vs `std::unique_ptr`    |
| `std::unique_ptr`                | Smart pointer that owns an object exclusively (no copies). Automatically deletes when out of scope.                          | `auto p = std::make_unique<int>(5);` |
| `std::shared_ptr`                | Smart pointer that uses reference counting; multiple owners.                                                                 | `auto p = std::make_shared<int>(5);` |

### `std::unique_ptr` Example

```cpp
#include <memory>
#include <iostream>

struct Node {
    int value;
    Node(int v): value(v) {}
};

int main() {
    std::unique_ptr<Node> ptr = std::make_unique<Node>(42);
    std::cout << ptr->value << std::endl;
    // In order to pass value - pointer must be moved.
    // From now on ptr can't be used - points to nothing.
    std::unique_ptr<Node> ptr2 = std::move(ptr);
    std::cout << ptr2->value << std::endl;

    // Can also be given a "raw" pointer.
    std::unique_ptr<Node> ptr2(new Node(43));
}
```

### `std::shared_ptr` Example

```cpp
#include <memory>
#include <iostream>

struct Resource {
    ~Resource() { std::cout << "Freed\n"; }
};

int main() {
    std::shared_ptr<Resource> r1 = std::make_shared<Resource>();
    std::shared_ptr<Resource> r2 = r1;
    std::cout << "Use count: " << r1.use_count() << std::endl;
}
```

---

## Classes

- `const` function - means that object properties cannot be changed.
  `const` reference to object - only `const` functions can be used.
- Use public inheritence because then your users can use the public members of the mother class.
- Copy ctor and operator= are available by default and perform shallow copy, implictly deleted if any member is non-copyable.

```cpp
#include <iostream>
#include <cstring>
#include <string>

// ---------------- Base Abstract Class ----------------
class Printable {
public:
    // Abstract method (pure virtual)
    virtual void print() const = 0;
    virtual ~Printable() = default;
};

// ---------------- Buffer Class ----------------
class Buffer : public Printable {
private:
    char* data;
    size_t size;

    // Private functions
    void _allocate(const char* str) {
        size = std::strlen(str);
        data = new char[size + 1];
        std::strcpy(data, str);
    }

public:
    // Constructors - Rule of 5
    // Regular (not counted)
    Buffer(const char* str) { _allocate(str); }
    // Copy
    Buffer(const Buffer& other) { _allocate(other.data); }
    // Operator=
    Buffer& operator=(const Buffer& other) {
        if (this != &other) {
            delete[] data;
            _allocate(other.data);
        }
        return *this;
    }
    // Move
    Buffer(Buffer&& other) : data(other.data), size(other.size) {
        other.data = nullptr;
        other.size = 0;
    }
    // Move operator=
    Buffer& operator=(Buffer&& other) {
        if (this != &other) {
            delete[] data;
            data = other.data;
            size = other.size;
            other.data = nullptr;
            other.size = 0;
        }
        return *this;
    }
    // Virtual destructor
    ~Buffer() override { delete[] data; }

    // Method overloading
    void print() const override { std::cout << data << std::endl; }
    void print(const std::string& prefix) const { std::cout << prefix << data << std::endl; }

    // Public functions
    const char* c_str() const { return data; }
    size_t length() const { return size; }

    // Friend operators
    friend std::ostream& operator<<(std::ostream& stream, const Buffer& buf) {
        return stream << buf.data;
    }

    friend Buffer operator*(int times, const Buffer& buf) {
        std::string s;
        for (int i = 0; i < times; ++i)
            s += buf.data;
        return Buffer(s.c_str());
    }
};

// ---------------- Derived Class ----------------
class UpperBuffer : public Buffer {
public:
    // Constructors...
    UpperBuffer(const char* str) : Buffer(str) {}

    void print() const override {
        std::string temp = c_str();
        for (char& c : temp)
            c = std::toupper(c);
        std::cout << temp << std::endl;
    }
};

// ---------------- Usage ----------------
int main() {
    std::cout << "=== Base buffer ===\n";
    Buffer b1("Hello");
    b1.print();

    std::cout << "\n=== Prefix print ===\n";
    b1.print("Prefix: ");

    std::cout << "\n=== Operator * ===\n";
    Buffer b2 = 3 * b1;
    std::cout << b2 << std::endl;

    std::cout << "\n=== Derived class ===\n";
    UpperBuffer ub("hello world");
    ub.print();  // prints uppercase

    return 0;
}
```

## VTABLE — Virtual Function Table

A vtable (virtual table) is a hidden mechanism that Cpp uses to implement runtime polymorphism for classes with virtual functions.

When a class has at least one `virtual` function:

- The compiler generates a vtable — a table of function pointers.
- Each object of that class stores a hidden pointer (`vptr`) to its class’s vtable.
- At runtime, the correct function is called through that table, based on the actual type of the object (not the pointer type).
- The vtable is essentially an array of pointers to functions and is located at offset 0 of the object's memory.

### Example

```cpp
#include <iostream>

class Base {
public:
    virtual void speak() const { std::cout << "Base speaks\n"; }
    virtual ~Base() = default;
};

class Derived : public Base {
public:
    void speak() const override { std::cout << "Derived speaks\n"; }
};

int main() {
    Base* obj = new Derived();
    obj->speak(); // dynamically calls Derived::speak via vtable
    delete obj;
}
```

Output: `Derived speaks`

If there were no `virtual` functions, it would instead call `Base::speak()` (static binding).
So the vtable enables dynamic dispatch.

In memory, the 4 bytes at `*obj` are the pointer to `Derived::speak()`.

If there were more functions their pointers would be at `*(obj + 4)`, `*(obj + 8)`, etc (assuming 32 bit architecture).

## Excptions

- Throwing copies the object to the exception object, Unwinding (finding `catch` handler) destroys the local object.
- After the handler finishes, the thrown exception object is destroyed

```cpp
#include <iostream>
#include <exception>
#include <string>

// Custom exception
class MyException : public std::exception {
private:
    std::string message;
public:
    MyException(const std::string& msg) : message(msg) {}

    const char* what() const override {
        return message.c_str();
    }
};

int main() {
    try {
        std::cout << "Starting program..." << std::endl;

        int scenario = 0;
        std::cin >> scenario;

        if (scenario == 1)
            throw MyException("custom");
        else if (scenario == 2)
            throw std::runtime_error("runtime");
        else if (scenario == 3)
            throw std::exception("generic");
        else if (scenario == 4)
            // This runs but please don't do it.
            throw 1;

        std::cout << "Program finished normally." << std::endl;
    }
    catch (const MyException& e) {
        std::cerr << "[MyException caught] " << e.what() << std::endl;
    }
    catch (const std::runtime_error& e) {
        std::cerr << "[std::runtime_error caught] " << e.what() << std::endl;
    }
    catch (...) {
        std::cerr << "[Unknown exception caught]" << std::endl;
    }

    std::cout << "Program continues after catch." << std::endl;
    return 0;
}
```

## Environment

Windows: `_dupenv_s(&variable_value, &value_length, "VARIABLE")`

Linux: `char* variable_value = getenv("VARIABLE")`

## Files

```cpp
#include <fstream>
#include <iostream>
#include <string>

int main() {
    // Write to file
    std::ofstream out("example.txt");
    if (!out.is_open())
    {
        throw std::runtime_error(std::string() + "Could not open file");
    }

    std::string content = "...";
    out.write(content.c_str(), content.size());

    out << "Hello, file!" << std::endl;
    out.close();

    // Read from file
    std::ifstream in("example.txt");
    if (!in.is_open())
    {
        throw std::runtime_error(std::string() + "Could not open file");
    }

    std::string line;
    while (std::getline(in, line))
        std::cout << line << std::endl;
    in.close();

    int size = 1024;
    char result[size];
    in.read(result, size);

    // Open in binary mode.
    std::ofstream file;
    file.open(file_path, std::ofstream::out | (binary ? std::ofstream::binary : 0));
}
```

## `std::map` — Key–Value Operations

```cpp
#include <iostream>
#include <map>
#include <string>

int main() {
    // === 1. Constructors ===
    std::map<std::string, int> ages;  // empty map

    // Initializer list constructor
    std::map<std::string, int> scores = {
        {"Alice", 90},
        {"Bob", 85},
        {"Charlie", 95}
    };

    // Copy constructor
    std::map<std::string, int> copyScores(scores);

    // === 2. Insert and Assign ===
    // Cpp17 insert_or_assign - always updates value (even if exists)
    ages.insert_or_assign("Tom", 31);
    ages.insert_or_assign("Spike", 40);

    // === 3. Access ===
    std::cout << "\nAccess by key:" << std::endl;
    // at() throws exception if key is not found - better than []
    std::cout << "Tom: " << ages.at("Tom") << std::endl;

    // === 4. Iteration ===
    std::cout << "\nAll entries:" << std::endl;
    for (const auto& items : ages)
        std::cout << items.first << " -> " << items.second << std::endl;

    // === 5. Find and Erase ===
    auto it = ages.find("Spike");
    if (it != ages.end()) {
        std::cout << "\nErasing: " << it->first << std::endl;
        ages.erase(it);
    }

    return 0;
}
```

## `std::vector` — Dynamic Array Operations

```cpp
#include <iostream>
#include <vector>
#include <algorithm> // for std::find

int main() {
    // === 1. Constructors ===
    std::vector<int> v1;                   // empty
    std::vector<int> v2(5, 42);            // {42,42,42,42,42}
    std::vector<int> v3 = { 1, 2, 3, 4, 5 }; // initializer list
    std::vector<int> v4(v3.begin(), v3.end()); // copy from range

    // === 2. push_back / emplace_back ===
    v1.push_back(10);
    v1.push_back(20);
    v1.emplace_back(30);  // constructs in-place

    std::cout << "v1 contents: ";
    for (int x : v1) std::cout << x << " ";
    std::cout << std::endl;

    // === 3. Access ===
    // at() is better than [] - throws std::out_of_range on error
    std::cout << "Second element (at()): " << v3.at(1) << std::endl;

    // === 4. Iteration ===
    std::cout << "v3 elements: ";
    for (auto it = v3.begin(); it != v3.end(); ++it)
        std::cout << *it << " ";
    std::cout << std::endl;

    // === 5. find() ===
    auto it = std::find(v3.begin(), v3.end(), 3);
    if (it != v3.end())
        std::cout << "Found 3 at index " << (it - v3.begin()) << std::endl;

    // === 6. Append another vector ===
    std::vector<int> chunk = { 6, 7, 8 };
    v3.insert(v3.end(), chunk.begin(), chunk.end());
    std::cout << "After append: ";
    for (int x : v3) std::cout << x << " ";
    std::cout << std::endl;

    // === 7. Erase elements ===
    v3.erase(v3.begin(), v3.begin() + 2);  // erase first two
    std::cout << "After erase first 2: ";
    for (int x : v3) std::cout << x << " ";
    std::cout << std::endl;

    // === 8. Other useful methods ===
    std::cout << "Size: " << v3.size() << std::endl;
    std::cout << "Front: " << v3.front() << ", Back: " << v3.back() << std::endl;

    return 0;
}
```

## Diamond Inhertiance Problem & Virtual Inheriance

- Virtual functions (`virtual void f()`): solve _which override to call_ (dynamic dispatch). They do not prevent having two separate base subobjects in a diamond.
- Virtual inheritance (`struct B : virtual A {}`): makes the most-derived class hold one shared `A` subobject, removing duplication/ambiguity of state.

#### Without virtual inheritance — duplicate `A`

```cpp
struct A { int x = 0; };
struct B1 : A {};
struct B2 : A {};
struct D : B1, B2 {}; // diamond

D d;
// d.A::x is ambiguous; there are two A subobjects: via B1 and via B2
```

#### With virtual inheritance — single `A`

```cpp
struct A { int x = 0; virtual ~A() = default; };
struct B1 : virtual A {};
struct B2 : virtual A {};
struct D : B1, B2 {
    D() { x = 42; }  // OK: there's only one A subobject
};
```

### Notes

- The most-derived class (`D`) is responsible for constructing the virtual base (`A`) in its constructor initializer list:

  ```cpp
  struct D : B1, B2 {
      D() : A{} {}   // initialize the virtual base
  };
  ```

- Access may still need qualification if multiple intermediate bases define members with the same name.
- Virtual functions work orthogonally: if `A::f` is virtual and overridden in `B1/B2/D`, dynamic dispatch chooses the most-derived override, but you still need virtual inheritance to avoid duplicate `A` state.

---

## Networking

`htons()` - converts little endian to big endian

### Server

```cpp
#include <boost/asio.hpp>
#include <iostream>
#include <string>

using boost::asio::ip::tcp;

int main() {
    try {
        unsigned short port = 12345;
        boost::asio::io_context io_context;
        tcp::acceptor acceptor(io_context, tcp::endpoint(tcp::v4(), port));

        std::cout << "Server listening on port 12345...\n";

        for (;;) {
            tcp::socket socket(io_context);
            acceptor.accept(socket);

            std::cout << "Client connected!\n";

            // To prevent block:
            // std::thread(handle_function, socket).detach();

            // Read message from client
            char data[max_length];
            boost::asio::read(s,boost::asio::buffer(data, max_length));
            std::cout << "Received from client: " << data;

            // Reply to client
            std::string response = std::string() + "Server received: " + data;
            boost::asio::write(socket, boost::asio::buffer(response.c_str(), response.size()));
        }
    } catch (std::exception& e) {
        std::cerr << "Server error: " << e.what() << std::endl;
    }
}
```

---

### Client

```cpp
#include <boost/asio.hpp>
#include <iostream>
#include <string>

using boost::asio::ip::tcp;

int main() {
    try {
        char* address = "127.0.0.1";
        char* port = "1234";
        boost::asio::io_context io_context;
        tcp::socket socket(io_context);
        tcp::resolver resolver(io_context);
        boost::asio::connect(socket, resolver.resolve(address, port));
        std::cout << "Connected to server.\n";

        // Send message
        std::string msg = "Hello from client!\n";
        boost::asio::write(socket, boost::asio::buffer(msg.c_str(), msg.size()));

        // Read response
        char data[max_length];
        boost::asio::read(s,boost::asio::buffer(data, max_length));
        std::cout << "Response from server: " << data << std::endl;

    } catch (std::exception& e) {
        std::cerr << "Client error: " << e.what() << std::endl;
    }
}
```

### Cryptopp

Download and extract -https://www.cryptopp.com/ -> Downloads

Build and add lib to link libraries, add directory as include directory.

### Boost

Download and extract - https://www.boost.org/releases/latest/

Note: To use `asio` you don't need to build it.

---
