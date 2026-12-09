---
source: blearning/openu-cs/advanced-java/01-general/_index.md
---
## Basics
### String
```
charAt(index);
concat(other);
equals(other);
compareTo(other);
indexOf(char)
subString(begin), subString(begin, end)
toLowerCase(), toUpperCase()
split(regex)
matches(regex)
replace(search, replace)
trim()
System.out.println(string);
String.valueOf(digitChar) - // TODO - why this and not tostring? 
Integer.parseInt(string);

Scanner sc = new Scanner(System.in);
sc.nextInt()
```
### StringBuilder
```
length()
charAt(index)
setCharAt(index, char)
reverse()
append(other)
insert(index, str)
delete(begin, end)
deleteCharAt(index)
```
### Random and Math
```
(new Random()).nextInt(bound)
Math.random() // 0 <= r <= 1
Math.pow()
Math.PI
```

### Enums
```
enum E1 {V1, V2, V3};
E e = E.V1; 

enum E2 {
    V1(name);
    private String name;
    Suit(String name){ this.name = name;}
    public String getName(){return name;}
} 
E2[] values = E.values();
for (int i=0; i < values.length; i++)
    System.out.println(values[i].getName()); 
```

### Variable Arguments
```
public void method1(String st, int … quantity)
```

### Commandline Arguments
```
args[0], args[1]... - commandline arguments 
```

## Classes 
- public class - main class of file, only one per file.

### Common Functions
```
public String toString() {}

public boolean equals(Object other) {
    if (other == null || !(other instanceof MyClass)) {
        return false;
    }
    MyClass otherObj = (MyClass) other;
    return otherObj.name.equals(name) && otherObj.age == age && otherObj.color.equals(color);
}

public int hashCode() 
protected void finalize() throws Throwable
public final Class<?> getClass() 
```
### Clone
```
public class MyClass implements Cloneable

protected Object clone() throws CloneNotSupportedException 
```
- make sure to clone members too

examples:
```
ArrayList<String> clone = new ArrayList<String>();
clone.addAll(members);

Event[] clone = arraylist.toArray(new Event[0]);
```

### Syntax
```
[modifiers] class ClassName [extends SuperClassName] [implements interfaces...] {}
[private/protected/public] [static] [final] [transient] [volatile] type variableName;
[accessSpecifier] [static] [abstract] [final] [native] [synchronized] returnType methodName(params...) [throws exceptions...] {}
```
- Abstract functions and classes - using `abstract` keyword.

### Interface
```
public interface Collection {
 void f1(Object obj);
 void f2(Object obj);
} 
```

### Comparable Interface 
- -1 smaller, 0 equals, 1 greater (than other)
```
public interface Comparable {
    public int compareTo(Object o);
}

examplel:
public int compareTo(Object other) { 
    return this.idNumber.compareTo(((Person) other).idNumber);
}
```
### More
- hiding / overloading - TBD
- super - TBD
- polymorphism - TBD
- static/regular inner classes - TBD

## Exceptions
```
public func() throws IOException {}

class E1 extends RuntimeException {
    public E1() {
        super();
    }
    public E1(String message) {
        super(message);
    }
}

throw new E1(string);

assert condition;
assert condition: message;
```
- checked exceptions - must catch or specify

## Files 
Streams:
```
FileInputStream, FileOutputStream

ByteArrayInputStream, ByteArrayOutputStream

ByteArrayOutputStream stream = new ByteArrayOutputStream();
stream.write(data);
stream.toByteArray();

PipedInputStream, PipedOutputStream

FilterInputStream, FilterOutputStream

ObjectOutputStream, ObjectInputStream

Reader / Writer - for chars, not bytes
```

examples:
```
// throw IOException
FileReader in = new FileReader("f.txt");
int c = in.read();

BufferedReader in = new BufferedReader(new FileReader("f.txt"));
String st = in.readLine();

System.in, System.out 

Paths.get("c:\temp\g.txt");
DirectoryStream<Path> stream = Files.newDirectoryStream(path); 
for (Path path : directoryStream)
 System.out.println(path);
 
Formatter output = new Formatter("f.txt"); 
output.format("format", object); 
output.close(); 

Scanner input = new Scanner(Paths.get("f.txt")); 
while (input.hasNext()){
    String string = input.next();
    int number = input.nextInt();
}
input.close(); 
```

### I/O Class Hierarchy
TBD

## Containers
```
String[] array = {"a","b"};
String[] array = new String[10];
int x[][] = {{0},{1, 1},{2, 2}};
array.length

new ArrayList<String>();
new ArrayList<String>(10);
ArrayList<Integer> intArray = new ArrayList<Integer>(); 

for (MyClass item : items) {}
```

### class ArrayList, class Vector:
```
add(item)
get()
set(index, iteem)
indexOf(item)
contains(item)
remove(item)
size()
toArray()
iterator()
```

### interface Iterator:
```
hasNext()
next()
remove()
```
### class Stack (Vector):
```
push(item)
pop()
peek()
empty()
```

### Conversions
```
// Array -> ArrayList 
ArrayList<String> arraylist = new ArrayList<String>(Arrays.asList(array));
ArrayList<String> arraylist = new ArrayList<String>(Arrays.asList(new String[]{"a","b"}));
// ArrayList -> Array
String[] b = arraylist.toArray(new String[0]);
``` 

### class LinkedList (List)
```
LinkedList<MyClass> queue = new LinkedList<MyClass>(); 
addFirst()
removeLast()

addLast()
getFirst()
getLast()
removeFirst()
```

### interface Queue:
```
offer()
peek()/element()
poll()/remove()

class LinkedList (Queue)
class PriorityQueue (Queue)
Comparator: compare(T one, T two) // -1, 0, 1
```

### interface Set:
``` 
interface Set:
add(item)
addAll(list)
contains(item)
containsAll(list)

class HashSet (Set):  
HashSet(list) 

interface SortedSet (Set)
```

### More
```
Collections.shuffle(arraylist);
```

## HashMap
```
interface Map: 
put(key, value)
get(key)
remove(key)
containsKey(key)
containsValue(value)

for (Map.Entry<String, String> entry : clients.entrySet()) {}
    entry.getKey();
    entry.getValue();
}

class HashMap (Map)
```
## Streams
- data source, internal operations, terminal operations
### Intermediate operations:
```
filter(predicate)
distinct()
limit(n)
map(operation)
sorted()
```

### Terminal operations:
```
forEach()
average()
count()
sum()
max()
min()
reduce()
forEach(System.out::println);
```

### Examples
```
// collect
IntStream.rangeClosed(1, 10).mapToObj(String::valueOf).collect(Collectors.joining(" "))

// mapToObj
IntStream.rangeClosed(1, 5).mapToObj(String::valueOf).forEach(System.out::println);

// Will create exception if empty without orElse
IntStream.of(array).getAsInt().orElse(0)

// reduce
IntStream.of(nums).reduce(0, (a,b) -> a*b)

// Examples:
IntStream.rangedClosed(begin, end).sum()

.map((int x) -> {return x+1;})
.map((x, y) -> (x+1))
.map(x -> x+1)

Integer[] values = {1,2,3};
Stream<Integer> stInteger = Arrays.stream(values);

List <Integer> list = Arrays.stream(values).filter(value -> value < 2).collect(Collectors.toList()); 
 
int[] numbers = IntStream.generate(() -> rand.nextInt(bound)).limit(n).toArray();

ArrayList<String> arraylist2 = (ArrayList<String>) Arrays
    .stream(arraylist.toArray(new MyClass[0]))
    .map(item -> item + "!")
    .collect(Collectors.toCollection(ArrayList::new)));

MyClass[] list = Arrays
        .stream(arraylist.toArray(new MyClass[0]))
        .map(item -> item + "!")
        .toArray(MyClass[]::new)

"[" + Arrays.stream(items.toArray()).map(String::valueOf).collect(Collectors.joining(", ")) + "]";

IntStream.range(begin, end).mapToObj(String::valueOf).toArray(String[]::new)
```

### Typer Wrapper
```
Integer num1 = 1;
int num2 = new Integer(2);
```
