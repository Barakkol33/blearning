---
source: blearning/openu-cs/defensive-programming/02-object-oriented-programming-oop/_index.md
---
A programming model where software is organized around data, or "objects", rather than functions and logic.

After we design the general structure of a system we delve into each object / entity and the services it supplies for other entities.

### Core Concepts

- Class: Blueprint for objects.
- Object: Instance of a class.
- Encapsulation: Hide internal state behind public methods.
- Inheritance: Reuse and extend base functionality.
- Polymorphism: Common interface, different implementations.

### Code Example

- Scopes: Public (`+`), Private (`-`) and Protected (`#`).
- Abstract base class `Shape`.
- Derived `Circle` overriding `area()`.
- Use of virtual destructor.
- Polymorphism through base pointer.
- Note: calling virtual functions in ctor does not work as expected, original function will be called.
- By default, `class` fields are `private` (for encapsulation) and `struct` fields are `public` (to ensure compatbility with C).

```cpp
class Shape {
public:
  // Abstract method
    virtual double area() const = 0; 
    virtual ~Shape() = default;
};

class Circle : public Shape {
private:
    double radius;
public:
    Circle(double r): radius(r) {}
    double area() const override { return 3.1415 * radius * radius; }
};

int main() {
    // Polymorphism
    Shape* shape = new Circle(5.0);   
    std::cout << "Area: " << shape->area() << std::endl;
    delete shape;                     
    return 0;
}
```

---
