---
source: blearning/openu-cs/defensive-programming/04-python/_index.md
---
## Docs

https://docs.python.org/3/tutorial

## Examples

```python
import string
import random

# Base Class
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def __str__(self):
        # Defines what str(obj) returns
        return f"Person(name={self.name}, age={self.age}, traits={self.traits})"

    def __getattr__(self, item):
        # Called *only if* attribute not found normally
        print(f"[__getattr__] '{item}' not found, returning default None")
        return None

    def __getattribute__(self, item):
        # Called for every attribute access
        print(f"[__getattribute__] Accessing '{item}'")
        return super().__getattribute__(item)

    def __setattr__(self, key, value):
        # Called for every attribute assignment
        print(f"[__setattr__] Setting '{key}' = {value}")
        super().__setattr__(key, value)

    def __lt__(self, other):
        # Called on < usage
        return self.age < other.age

    # Adding `__` performs changes name but does not really hide.
    def __pseudo_hidden():
      pass

# Derived Class
class Student(Person):
    def __init__(self, name , age, grades):
        super().__init__(name, age)
        self.grades = grades

    def add_grade(self, grade):
        self.grades.append(grade)

    def get_grades(self):
        return self.grades


# Function example
# - Required parameters
# - Optional parameters
# - kwargs - generic arguments in form a,b,c
# - kwargs - generic arguments in form k1=v1,k2=v2,
def func(name, age=0, *args, kwargs):
    print({"name": name, "age": age, "args": args, "kwargs": kwargs})

# Decorator - a function that gets a function and returns a wrapper function.
def timer_decorator(func):
    def wrapper(*args, kwargs):
        start_time = time.time()
        result = func(*args, kwargs)
        end_time = time.time()
        print(f"Function '{func.__name__}' executed in {end_time - start_time:.4f} seconds.")
        return result
    return wrapper

def main():
    # Dictionaries
    details = {"major": "Computer Science", "year": 2}
    year = details["year"]
    for key, value in details.items():
        print(f"{key}={value}")

    # Lists
    lst = [1,2,4]
    lst.insert(2, 3)
    lst.append(5)
    print(sum(lst))

    # Strings
    # Constants
    chars = string.ascii_letters + string.digits
    # `str.split()` - splits by space or newline

    # Random choice
    print(random.choice(chars))

    # Functions
    func("bob")
    func("bob", 1)
    func(name="bob", age=1)
    func("bob", 1, 2, 3, d=4, e=5)

    # Objects
    s = Student("Alice", 20, [70, 80])
    s.add_grade(95)
    print(s.get_grades())

    print("\n--- Access attributes (triggering __getattribute__) ---")
    print(s.name)
    print(s.age)

    print("\n--- Access a missing attribute (trigger __getattr__) ---")
    print(s.non_existent_field)

    print("\n--- Print object (trigger __str__) ---")
    print(s)

    print("===== metaprogramming =====")
    print(f"Object attributes: {dir(s)}")
    print(f"Object class: {s.__class__}")
    print(f"Object base classes: {s.__class.__.__bases__}")

    print("Monkey patching:")
    import math
    original = math.sin
    math.sin = lambda x: 41
    print(math.sqrt(30)) # 1

    print("setattr, getattr")
    class C: pass
    c = C()
    setattr(c, 'num', 1)
    # getatter() will call __getattribute__ on normal access and __getattr__ on special access.
    print(getattr(c, 'num')) # 1

    print("inspect")
    import inspect
    def func(num): return num
    print(inspect.signature(func)) # (num)
    print(func.__name__) # 'func'

    # Decorating all the methods of an object:
    # @classmethod
    # def class_method(cls):
    #     for attribute, item in cls.__dict__.items():
    #         if callable(item):
    #             setattr(cls,attr,decorator(item))
    with open(filename, permissions) as file:
        content = file.read(1024)
        file.write(content)

    # - Default permission is read - "r"
    # - Write (deletes current content)  - "w"
    # - Append - "a"
    # - Binary mode - "b"
    # - Read/write with existing file - "r+"
    # - Read/write with new file (deletes current content) - "w+"

if __name__ == "__main__":
    main()
```

- `range(50,60)` returns type `range`
- `[[1, 2, 3],[4, 5, 6]].copy()` - shallow copy
- Copy - default is shallow copy

## Networking

### Error Handling

```python
try:
    conn = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    ...
except socket.error as e:
    ...
except socket.timeout:
    ...
```

### Client

```python
import socket

HOST = "127.0.0.1"
PORT = 1234

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as client_socket:
    client_socket.connect((HOST, PORT))

    # sendall is better than send - actually sends all information
    client_socket.sendall("Hello World".encode('utf-8'))
    data = client_socket.recv(1024)
    print(data)
```

- IPv6 - address is 128 bit, use `AF_INTET6` sockets.

### Server - Using threads

```python
import socket
import threading

HOST = "127.0.0.1"
PORT = 5000

def handle_client(conn, addr):
    print(f"[NEW CONNECTION] {addr} connected.")
    with conn:
        while True:
            data = conn.recv(1024)
            if not data:
                break  # client disconnected
            message = data.decode('utf-8')
            print(f"[{addr}] {message}")
            conn.sendall(f"Echo: {message}".encode('utf-8'))
    print(f"[DISCONNECT] {addr} disconnected.")


def main():
    server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server_socket.bind((HOST, PORT))
    server_socket.listen()
    print(f"[LISTENING] Server listening on {HOST}:{PORT}")

    try:
        while True:
            conn, addr = server_socket.accept()
            thread = threading.Thread(target=handle_client, args=(conn, addr))
            thread.start()
            print(f"[ACTIVE CONNECTIONS] {threading.active_count() - 1}")
    except KeyboardInterrupt:
        print("\n[SERVER SHUTDOWN]")
    finally:
        server_socket.close()


if __name__ == "__main__":
    main()
```

### Server - Using select

```python
import selectors
import socket
selector = selectors.DefaultSelector()

def accept_client(socket_, mask):
    client_socket, client_address = socket_.accept()
    print(f"New connection from {client_address}")
    client_socket.setblocking(False)
    selector.register(client_socket, selectors.EVENT_READ, read_client)

def read_client(client_socket, mask):
    data = client_socket.recv(1024)
    if data:
        print(f"Echo: {data}")
        client_socket.sendall(data)
    else:
        print(f"Closed connection: {client_socket}")
        selector.unregister(client_socket)
        client_socket.close()

server_socket = socket.socket()
server_socket.bind(('localhost', 1234))
server_socket.listen(100)
server_socket.setblocking(False)
selector.register(server_socket, selectors.EVENT_READ, accept_client)

while True:
    events = selector.select()
    for key, mask in events:
        callback = key.data
        callback(key.fileobj, mask)

```

- mask - bitmask that contains information, such as error / ready for reading / ready for writing

---

## Struct

```python
import struct

# B - uint8_t
# H - uint16_t
# I - uint32_t
# < - little endian
packed = struct.pack('<IB', 1, 2)
print(packed)

num1, num2 = struct.unpack('<IB', packed)
print(num1, num2)
```

## Descriptors

Python descriptors are objects that customize attribute access on a class.
If an attribute stored on a class defines any of `__get__`, `__set__`, or `__delete__`, Python routes this attribute access through those methods.

Call logic:

```py
value = descr.__get__(obj, type(obj))         # on instance access
value = descr.__get__(None, Cls)              # on class access
descr.__set__(obj, value)                     # on assignment: obj.attr = value
descr.__delete__(obj)                         # on del obj.attr
```

Types:

- **Data descriptor**: defines `__set__` and/or `__delete__`. Takes precedence over instance attributes.
- **Non-data descriptor**: defines only `__get__`. Instance attributes override it.

Example:

```py
class UpperCase:
    def __get__(self, obj, owner):
        return obj._name.upper()

class Person:
    name = UpperCase()
    def __init__(self, name): self._name = name

p = Person("Ada")
print(p.name)  # "ADA"
```

---
