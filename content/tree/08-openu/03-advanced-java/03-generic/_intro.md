---
source: blearning/openu-cs/advanced-java/03-generic/_index.md
---
```
class MyClass<T> {
   private ArrayList<T> items = new ArrayList<T>();
    public void f1(MyClass<T> other) {
    }
    public boolean f2(T item) {
    }
    public <T extends Comparable<T>> T f3( T[] array) {}

    // Give OtherClass or class that inherits from it
    public void f4(MyClass<? extends OtherClass> other) {}
}
```
