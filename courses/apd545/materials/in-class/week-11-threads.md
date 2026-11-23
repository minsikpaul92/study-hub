Source: <APD545 Week 11 교수님 샘플 코드 WK11_Threads (Blackboard In-class examples), 전체 파일. import 문은 생략>
# Week 11 샘플 코드: WK11_Threads (Thread, Runnable, race condition, Lock, wait/notify)

## Example: Runnable vs extends Thread

`basics/ThreadLooseCoupling.java`

```java

public class ThreadLooseCoupling implements Runnable {
    private void go(){
        System.out.println("This is Go Function");
        more();
    }

    private void more(){
        System.out.println("This is More Function");
    }
    @Override
    public void run() {
        go();
    }
}
```

`basics/TestLooseCoupling.java`

```java

public class TestLooseCoupling {
    static void main() {
        ThreadLooseCoupling task = new ThreadLooseCoupling();
        task.run();//this is not going to start the thread

        Thread t1 = new Thread(task);
        t1.start();//this is going to start the separate thread
    }
}
```

`basics/ThreadTightCoupling.java`

```java

public class ThreadTightCoupling extends Thread {
    private void go(){
        System.out.println("This is Go Function");
    }

    private static void more(){
        System.out.println("This is More Function");
    }

    @Override
    public void run() {
        go();
    }
    static void main() {
        more();
        Thread myThread = new Thread(new ThreadTightCoupling());
        myThread.start();

        System.out.println("This is Main Function");
    }
}
```

## Example: Greetings (two threads with sleep)

`multithreads/Greetings.java`

```java


public class Greetings implements Runnable {

    private String greetings;
    private static final int REPETITION = 10;
    private static final int DELAY = 1000;
    public Greetings(String greetings) {
        this.greetings = greetings;
    }

    @Override
    public void run() {
      try {
          for (int i = 0; i < REPETITION; i++) {
              Date date = new Date();
              System.out.printf("%s: %s\n", date, greetings);
              Thread.sleep(DELAY);
          }
      }catch (InterruptedException e){e.printStackTrace();}
    }
}
```

`multithreads/GreetingsTest.java`

```java

public class GreetingsTest {
    static void main() {
        Greetings task1 = new Greetings("Hello");
        Greetings task2 = new Greetings(", Frank");

        Thread thread1 = new Thread(task1);
        Thread thread2 = new Thread(task2);
        thread1.start();
        thread2.start();
    }
}
```

## Example: Three tasks at once

`multithreads/Task1.java`

```java

public class Task1 implements Runnable {
    private char charToPrint;
    private int times;

    public Task1(char c, int i) {
        this.charToPrint = c;
        this.times = i;
    }

    @Override
    public void run() {
        for (int i = 0; i < times; i++)
            System.out.print(" " + charToPrint + " ");
        System.out.println();
    }
}
```

`multithreads/Task2.java`

```java

public class Task2 implements Runnable{
    private int numbers;

    public Task2(int i) {
        this.numbers = i;
    }

    @Override
    public void run(){
        for(int i=0; i<numbers;i++)
            System.out.print(" " + numbers + " ");
        System.out.println();
    }
}
```

`multithreads/Task3.java`

```java

public class Task3 implements Runnable{
    private String stringToPrint;
    private int times;

    public Task3(String s, int i) {
        this.stringToPrint = s;
        this.times = i;
    }


    @Override
    public void run(){
        for(int i=0; i<times;i++)
            System.out.print(" " + stringToPrint + " ");
        System.out.println();
    }
}

```

`multithreads/TestTasks.java`

```java

public class TestTasks {
    static void main() {
        Runnable r1 = new Task1('A',100);
        Runnable r2 = new Task3("Hello",100);
        Runnable r3 = new Task2(100);

        new Thread(r1).start();
        Thread thread2 = new Thread(r2);
        Thread thread3 = new Thread(r3);
        thread2.start();
        thread3.start();
    }
}
```

## Example: Racing threads (synchronized BankAccount)

`racingthreads/BankAccount.java`

```java

/**
 * A bank account has a balance that can be changed by deposits and withdrawals.
 */
public class BankAccount {
    private double balance;

    /**
     * Constructs a bank account with a zero balance.
     */
    public BankAccount() {
        balance = 0;
    }

    /**
     * Deposits money into the bank account.
     *
     * @param amount the amount to deposit
     */
    public synchronized void deposit(double amount) {
        System.out.print("Depositing " + amount);
        double newBalance = balance + amount;
        System.out.println(", new balance is " + newBalance);
        balance = newBalance;
    }

    /**
     * Withdraws money from the bank account.
     *
     * @param amount the amount to withdraw
     */
    public synchronized void withdraw(double amount) {
        System.out.print("Withdrawing " + amount);
        double newBalance = balance - amount;
        System.out.println(", new balance is " + newBalance);
        balance = newBalance;
    }

    /**
     * Gets the current balance of the bank account.
     *
     * @return the current balance
     */
    public double getBalance() {
        return balance;
    }
}
```

`racingthreads/DepositMethod.java`

```java

public class DepositMethod implements Runnable {
    private static final int DELAY = 100;
    private BankAccount account;
    private double amount;
    private int count;

    public DepositMethod(BankAccount account, double amount, int count) {
        this.account = account;
        this.amount = amount;
        this.count = count;
    }

    @Override
    public void run() {
        try{
            for(int i = 0; i < count; i++){
                account.deposit(amount);
                Thread.sleep(DELAY);
            }
        }catch(InterruptedException e){}
    }

}
```

`racingthreads/TestRace.java`

```java

public class TestRace {
    static void main() {

        BankAccount account = new BankAccount();
        final double AMOUNT=100;
        final int REPEAT=50;
        final int THREADS=10;
        for(int i=0;i<THREADS;i++) {
            DepositMethod t1 = new DepositMethod(account, AMOUNT, REPEAT);
            WithdrawMethod t2 = new WithdrawMethod(account, AMOUNT, REPEAT);

            new Thread(t1).start();
            new Thread(t2).start();
        }
    }
}
```

## Example: Lock and Condition (withdraw waits for money)

`threadscommunication/BankAccount.java`

```java


/**
 * A bank account has a balance that can be changed by deposits and withdrawals.
 */
public class BankAccount {
    private double balance;

    private final Lock balanceChangeLock;
    private final Condition suffiecientFunds;
    /**
     * Constructs a bank account with a zero balance.
     */
    public BankAccount() {
        balance = 0;
        balanceChangeLock = new ReentrantLock();
        suffiecientFunds = balanceChangeLock.newCondition();
    }

    /**
     * Deposits money into the bank account.
     *
     * @param amount the amount to deposit
     */
    public void deposit(double amount) {
        balanceChangeLock.lock();
        try {
            System.out.print("Depositing " + amount);
            double newBalance = balance + amount;
            System.out.println(", new balance is " + newBalance);
            balance = newBalance;
            suffiecientFunds.signalAll();
        }finally {
            balanceChangeLock.unlock();
        }
    }

    /**
     * Withdraws money from the bank account.
     *
     * @param amount the amount to withdraw
     */
    public void withdraw(double amount) throws InterruptedException {
        balanceChangeLock.lock();
        try {
            while (balance < amount) {
                suffiecientFunds.await();
            }

            System.out.print("Withdrawing " + amount);
            double newBalance = balance - amount;
            System.out.println(", new balance is " + newBalance);
            balance = newBalance;
        }finally {
            balanceChangeLock.unlock();
        }
    }

    /**
     * Gets the current balance of the bank account.
     *
     * @return the current balance
     */
    public double getBalance() {
        return balance;
    }
}
```

`threadscommunication/WithdrawMethod.java`

```java

public class WithdrawMethod implements Runnable{
    private static final int DELAY = 1;
    private BankAccount account;
    private double amount;
    private int count;

    public WithdrawMethod(BankAccount account, double amount, int count){
        this.account=account;
        this.amount = amount;
        this.count = count;
    }

    public void run(){
        try{
            for(int i=1; i<=count; i++){
                account.withdraw(amount);
                Thread.sleep(DELAY);
            }
        }catch (InterruptedException ex){}
    }
}

```

`threadscommunication/TestCommunication.java`

```java

public class TestCommunication {
    static void main() {
        BankAccount account = new BankAccount();
        final double AMOUNT=100;
        final int REPEAT=50;
        final int THREADS=10;
        for(int i=0;i<THREADS;i++) {
            DepositMethod t1 = new DepositMethod(account, AMOUNT, REPEAT);
            WithdrawMethod t2 = new WithdrawMethod(account, AMOUNT, REPEAT);

            new Thread(t1).start();
            new Thread(t2).start();
        }
    }
}
```

## Example: wait and notify

`threadscommunication/CommunicationThreads.java`

```java

public class CommunicationThreads {
    private static String message;

    static void main() {

        Object lock = new Object();

        Thread t1 = new Thread(()->{
          // while(message==null){}
            synchronized (lock) {
                while(message==null){
                    try{
                        lock.wait();
                    }catch (InterruptedException e){}
                }
                System.out.println(message);
            }

        });
        Thread t2 = new Thread(()->{
            synchronized (lock) {
                message = "I have contents";
                lock.notify();
            }
        });

        t1.start();
        t2.start();

    }
}
```
