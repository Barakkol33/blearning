---
source: blearning/openu-cs/advanced-java/04-concurrency/_index.md
---
```
public class MyThread extends Thread {
    public void run() {
 }
}

(new MyThread()).start()

class MyRunner implements Runnable {
    public void run();
}

(new Thread(new MyRunner())).start();

ExecutorService executor = Executors.newFixedThreadPool(n);
ExecutorService executor = Executors.newCachedThreadPool();
executor.execute(MyRunner);
executor.shutdown();

try {
    executor.awaitTermination(seconds, TimeUnit.SECONDS);
} catch (InterruptedException e) {
    return;
}

try {
    Thread.sleep(milliseconds);
} catch (InterruptedException e) {
    break;
}

try {
    syncThread.join();
} catch (InterruptedException e) {
}

public synchronized void subtract(int amount) {
    while (total <= amount) {
        try {
            wait();
        } catch (InterruptedException e) {
            return;
        }
    }
    total -= amount;
    notifyAll();
}

Lock lock = new ReentrantLock();
lock.lock()
lock.unlock()

Lock lock = new ReentrantLock();
Condition cond = lock.newCondition();
cond.await() // throws InterruptedException
cond.signal()
cond.signalAll()
```
More:
- notify(), notifyAll() - will wake one/all waiting threads on either method, one after the other
- wait(milliseconds)
- useful class - SafeQueue - private member linkedlist, synchronized insert and pop
- useful class - Event - private member bool, synchronized get and set
