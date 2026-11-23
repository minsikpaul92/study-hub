# Week 11. 스레드: 생성, 동기화, wait/notify

> **읽는 법**: 📑 표시는 교수님 슬라이드의 핵심 문장(영어 원문 그대로 짧게 발췌)이고, 바로 아래 **🇰🇷 한글 해설**이 이어져요. ⌨️ 표시가 있는 코드는 IntelliJ에서 `main`으로 직접 돌려 보세요. 스레드 출력은 **실행할 때마다 순서가 달라질 수 있어요**. 그게 정상이에요.
>
> 시간이 오래 걸리는 일(파일 저장, DB 조회)을 하는 동안 화면이 멈추지 않게 하려면 스레드가 필요해요. Week 8 JDBC, Week 9 IO, Week 13 소켓 서버(클라이언트마다 스레드 하나)와 이어져요.

## 0. 이번 주 한눈에 보기

| 개념 | 한 줄 정리 | 시험에 나오는 모양 |
| --- | --- | --- |
| Thread | 작업 하나의 실행 흐름. 자기 **호출 스택**, 메모리는 **공유** | 정의 |
| 만드는 법 2가지 | `extends Thread` / `implements Runnable` + `new Thread(r)` | 둘 다 `run()` 오버라이드 |
| start vs run | `start()`는 새 스레드, `run()` 직접 호출은 그냥 메서드 | 출력 순서 |
| 생명주기 | New → Runnable → Running → Blocked → Terminated | isAlive() |
| 두 번 start | `IllegalThreadStateException` | |
| sleep / join | 잠깐 멈춤 / 저 스레드 끝날 때까지 기다림 | InterruptedException(checked) |
| 스케줄러 | 어떤 스레드가 돌지 **보장 없음**. Preemptive, Time slicing | |
| Thread Pool | `Executors.newFixedThreadPool(n)`, `newCachedThreadPool()` | 스레드 1개면 순서대로 |
| Race condition | 공유 데이터를 동시에 바꿔 값이 깨짐 | 은행 출금 예 |
| synchronized 메서드 | **this 객체**의 락 | |
| synchronized 블록 | `synchronized(객체) { }`, 범위가 더 작음 | 락 객체 지정 |
| static synchronized | **클래스** 락. 다른 객체끼리도 막음 | |
| Deadlock | 서로 상대 락을 기다리며 영원히 멈춤 | 락 순서 |
| wait / notify / notifyAll | **Object**의 메서드. synchronized 안에서만 | IllegalMonitorStateException |

**함정 모음**

- `t.run()`을 부르면 새 스레드가 **안 생겨요**. main 스레드가 그냥 메서드를 실행해요.
- 끝난 스레드도 다시 `start()` 못 해요. 새 `Thread` 객체를 만들어야 해요.
- `sleep`, `join`, `wait`은 `InterruptedException`(checked)을 던져서 try-catch 필수.
- `synchronized` 메서드는 **같은 객체**를 쓰는 스레드끼리만 막아요. 객체가 다르면 락도 달라요.
- `wait()`은 락을 **놓고** 기다려요. `sleep()`은 락을 **쥔 채로** 자요. 시험 단골 비교.
- `wait()`은 `if`가 아니라 **`while`** 안에서. 깨어났을 때 조건을 다시 확인해야 해요.
- `wait/notify`는 Thread의 메서드가 아니라 **Object**의 메서드예요.


**⌨️ IntelliJ에서 직접 쳐 볼 것 (이 순서대로)**

어디 칸을 누르면 그 코드로 바로 가요. 코드 위에도 ⌨️ 표시가 있어요.

| # | 어디 | 무엇을 |
| --- | --- | --- |
| 1 | [Calling run() directly](#practice-1) | 1~4를 0.5초 간격으로 출력하는 Runnable을 만들고 run() 두 번 호출과 start() 두 번 호출의 출력 순서를 비교 |
| 2 | [join](#practice-2) | t1.start() 후 t1.join()을 하고 t2, t3를 시작해서 t1의 1~5가 먼저 다 나오는지 확인 |
| 3 | [Java Executor](#practice-3) | newFixedThreadPool(1)과 newCachedThreadPool()에 같은 작업 3개를 넣고 출력이 순서대로인지 섞이는지 비교 |
| 4 | [Synchronized Method](#practice-4) | Table.printTable을 synchronized 없이, 있이 각각 돌려서 5와 100의 배수가 섞이는지 비교 |
| 5 | [Deadlock](#practice-5) | 데드락 예제를 돌려 두 줄만 찍히고 멈추는 것 확인, 그다음 t2도 resource1을 먼저 잠그게 바꿔서 해결 |
| 6 | [Example: Using Monitor](#practice-6) | 잔액 10000에서 15000 출금 스레드를 먼저, 10000 입금 스레드를 나중에 시작해서 출금이 입금 뒤에 완료되는지 확인 |
| 7 | [Example: Runnable vs extends Thread](#practice-7) | task.run()과 new Thread(task).start()의 차이를 직접 출력으로 확인 |
| 8 | [Example: Racing threads (synchronized BankAccount)](#practice-8) | deposit, withdraw에서 synchronized를 지웠다 붙였다 하며 잔액이 0으로 끝나는지 비교 |
| 9 | [Example: Lock and Condition (withdraw waits for money)](#practice-9) | ReentrantLock, newCondition, await를 while 안에서, signalAll을 deposit에서 쓰는 모양 익히기 |

나머지 👀 표시는 읽고 이해만 하면 돼요. 같은 개념을 위 예제에서 이미 타이핑해요.



## 목차

- 1. 📑 강의 슬라이드: Week 11 · Segment 1. Threads
- 2. 📑 강의 슬라이드: Week 11 · Segment 2. Thread Synchronization
- 3. 📑 강의 슬라이드: Week 11 · Segment 3. Thread Communication
- 4. 💻 교수님 샘플 코드: Week 11 샘플 코드: WK11_Threads (Thread, Runnable, race condition, Lock, wait/notify)
- 5. 💻 교수님 샘플 코드: Week 11 샘플 코드: WK_11_JavaFxAndHibernate (로그인 + Hibernate + 백그라운드 Task)
- 🧩 이번 주 토이 프로젝트: CafeOrder Week 11
- ✅ 시험 대비 체크리스트 (Week 11)
- ✍️ 손으로 써 보기


---

## 1. 📑 강의 슬라이드: Week 11 · Segment 1. Threads

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

스레드가 무엇인지, Java에서 스레드를 만들고 시작하는 두 가지 방법, 생명주기, sleep과 join, 스레드 풀을 배워요.

**이 챕터 구성**

- 👀 **Motivation**: 스레드가 하나뿐이면 오래 걸리는 일이 끝날 때까지 다른 일을 아무것도 못 해요.
- 👀 **What is a Thread?**: 스레드 = 작업 하나가 처음부터 끝까지 실행되는 흐름.
- 👀 **Multi-thread**: 멀티스레딩 = 여러 스레드를 동시에 실행. 워드에서 타이핑하는 동안 맞춤법 검사가 뒤에서 도는 것처럼요.
- 👀 **Concept**: CPU 하나: 진짜 동시가 아니라 아주 짧게 번갈아 실행(time-sharing).
- 👀 **Thread in Java**: 스레드마다 자기 것: 메서드 호출 스택(지역 변수), 프로그램 카운터(지금 몇 번째 줄인지).
- 👀 **Life cycle of a thread**: start() → Runnable ⇄ Running (스케줄러가 고름)
- 👀 **Defining a Thread**: 보통은 Runnable을 추천해요. Runnable은 메서드가 `run()` 하나뿐인 함수형 인터페이스라서 람다로도 돼요(Week 10): `new Thread(() -> System.out.println("hi")).start();`
- 👀 **Runnable Interface**: `Runnable`은 `public void run()` 하나만 있는 인터페이스.
- 👀 **Creating and Starting a Thread**: 순서 4단계: Runnable 구현 클래스 만들기 → 객체 만들기 → `new Thread(r)`로 감싸기 → `start()`.
- 👀 **Thread Scheduler in Java**: 스케줄러는 JVM의 일부로, Runnable 상태 스레드 중 누구를 실행할지 골라요.
- 👀 **Can we start the same thread twice?**: 안 돼요. 두 번째 `start()`에서 `IllegalThreadStateException`.
- ⌨️ **[Calling run() directly](#practice-1)**:  (⌨️ 1~4를 0.5초 간격으로 출력하는 Runnable을 만들고 run() 두 번 호출과 start() 두 번 호출의 출력 순서를 비교)
- 👀 **sleep**: `Thread.sleep(500)`: 지금 실행 중인 스레드를 0.5초 멈춤.
- ⌨️ **[join](#practice-2)**:  (⌨️ t1.start() 후 t1.join()을 하고 t2, t3를 시작해서 t1의 1~5가 먼저 다 나오는지 확인)
- 👀 **Thread methods**: ⚠️ 슬라이드 원본의 `interupt()`, `isInterupt()`는 오타예요.
- 👀 **Thread Pools**: 작업마다 `new Thread()`를 만들면 만들고 없애는 비용이 커요.
- ⌨️ **[Java Executor](#practice-3)**:  (⌨️ newFixedThreadPool(1)과 newCachedThreadPool()에 같은 작업 3개를 넣고 출력이 순서대로인지 섞이는지 비교)

</div>

> 원문 출처: APD545 Week 11 · Segment 1 "Threads" 강의 슬라이드 (Mahboob Ali, Seneca) 핵심 문장 발췌

### 📑 Motivation

> Single-threaded applications can lead to **poor responsiveness** where lengthy activities must complete before others can begin. Poor utilization of CPU resources.

**🇰🇷 한글 해설**

스레드가 하나뿐이면 오래 걸리는 일이 끝날 때까지 **다른 일을 아무것도 못 해요**. JavaFX에서 버튼을 눌러 10초짜리 작업을 하면 그동안 창이 "응답 없음"이 돼요. 그리고 CPU 코어가 여러 개여도 하나만 써서 낭비예요.

### 📑 What is a Thread?

> A thread is the **flow of execution**, from beginning to end, of a task. Threads organize programs into logically separate paths. Threads can **share access to common resources**.

**🇰🇷 한글 해설**

스레드 = 작업 하나가 처음부터 끝까지 **실행되는 흐름**. 한 프로그램 안에 흐름을 여러 개 둘 수 있어요. 스레드끼리는 같은 객체(메모리)를 **공유**할 수 있어서 편하지만, 그래서 동기화 문제(Segment 2)가 생겨요.

### 📑 Multi-thread

> The process of executing multiple threads simultaneously is known as **multithreading**. Example: while you are writing a word document, your spell checker is also working.

**🇰🇷 한글 해설**

멀티스레딩 = 여러 스레드를 동시에 실행. 워드에서 타이핑하는 동안 맞춤법 검사가 뒤에서 도는 것처럼요. 다른 예: 음악 앱이 노래를 틀면서 다음 곡을 다운로드.

### 📑 Concept

> In a single-processor system the multiple threads share the CPU time, also known as **time-sharing**. The OS is responsible for scheduling and allocating resources to them. In a multi-processor system the threads can work on different processors.

**🇰🇷 한글 해설**

- **CPU 하나**: 진짜 동시가 아니라 아주 짧게 번갈아 실행(**time-sharing**). 너무 빨라서 동시처럼 보여요.
- **CPU 여러 개**: 스레드가 서로 다른 코어에서 진짜로 동시에 돌 수 있어요.

누가 언제 실행할지는 **OS(와 JVM)**가 정해요. 우리가 정할 수 없어요.

⚠️ 슬라이드 원본에는 "실제로는 여러 코어를 동시에 쓰지 않는다"는 문장이 있는데, 요즘 JVM은 멀티코어에서 스레드를 실제로 동시에 실행해요. 시험에서는 "단일 CPU는 time-sharing, 멀티 CPU는 병렬 실행 가능"으로 기억하세요.

### 📑 Thread in Java

> Each thread has its own **method-call stack** and a **program counter**. All threads in the application share the same resources like **memory** and file handles.

**🇰🇷 한글 해설**

스레드마다 **자기 것**: 메서드 호출 스택(지역 변수), 프로그램 카운터(지금 몇 번째 줄인지).
스레드끼리 **공유**: 힙 메모리(객체, 필드), 열린 파일.

그래서 **지역 변수는 안전**하고, **여러 스레드가 같이 쓰는 객체의 필드**가 위험해요.

### 📑 Life cycle of a thread

> - **New**: an instance of Thread is created, before `start()` is invoked.
> - **Runnable**: after `start()`, but the scheduler has not selected it yet.
> - **Running**: the thread scheduler has selected it.
> - **Non-Runnable (Blocked)**: still alive, but currently not eligible to run.
> - **Terminated**: its `run()` method exits.

**🇰🇷 한글 해설**

```
new Thread()  →  New
   start()    →  Runnable  ⇄  Running (스케줄러가 고름)
                   ↑   ↓ sleep, wait, join, 락 대기
                 Blocked (Non-Runnable)
   run() 끝   →  Terminated
```
`isAlive()`: New이면 false, start 후 끝나기 전까지 true, Terminated면 false. (직접 확인: 만든 직후 `NEW false`, 끝난 뒤 `TERMINATED false`.)

참고: Java의 실제 `Thread.State`에는 Running이 따로 없고 NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED가 있어요. 수업의 5단계는 개념 그림이에요.

### 📑 Defining a Thread

```java
// 1. Extend Thread
public class MyThread extends Thread {
    public void run() { /* task */ }
}

// 2. Implement Runnable
public class MyRunnable implements Runnable {
    public void run() { /* task */ }
}
```

**🇰🇷 한글 해설**

| | extends Thread | implements Runnable |
| --- | --- | --- |
| 시작 | `new MyThread().start()` | `new Thread(new MyRunnable()).start()` |
| 장점 | 짧음 | 다른 클래스를 **상속할 수 있음**(Java는 단일 상속) |

보통은 **Runnable**을 추천해요. Runnable은 메서드가 `run()` 하나뿐인 함수형 인터페이스라서 람다로도 돼요(Week 10): `new Thread(() -> System.out.println("hi")).start();`

### 📑 Runnable Interface

> Runnable has only one method named `run()`. Your class must override `run` and implement it.

**🇰🇷 한글 해설**

`Runnable`은 `public void run()` 하나만 있는 인터페이스. 스레드가 할 일을 `run()`에 써요. `run()`은 파라미터도 없고 반환값도 없어요(void). 결과를 돌려받고 싶으면 `Callable`(풀에서 `submit`)을 써요.

### 📑 Creating and Starting a Thread

```java
Runnable r = new MyRunnable();
Thread t = new Thread(r);
t.start();
```

**🇰🇷 한글 해설**

순서 4단계: Runnable 구현 클래스 만들기 → 객체 만들기 → `new Thread(r)`로 감싸기 → **`start()`**.

`start()`가 하는 일: 새 스레드를 만들고, 그 스레드에서 `run()`을 불러요. 우리가 `run()`을 직접 부르는 게 아니에요.

### 📑 Thread Scheduler in Java

> The thread scheduler is the part of the JVM that decides which thread should run. There is **no guarantee** which runnable thread will be chosen. **Preemptive**: the highest priority task executes until it enters the waiting or dead states. **Time slicing**: a task executes for a predefined slice of time and then reenters the pool of ready tasks.

**🇰🇷 한글 해설**

스케줄러는 JVM의 일부로, Runnable 상태 스레드 중 **누구를 실행할지** 골라요. 순서는 **보장 없음**. 그래서 같은 코드도 실행할 때마다 출력이 달라요.

- **Preemptive**(선점형): 우선순위 높은 스레드가 먼저, 기다리거나 끝날 때까지 실행.
- **Time slicing**: 정해진 시간만큼 돌고 다시 대기 줄로.

우선순위(`setPriority`)는 "힌트"일 뿐 순서를 보장하지 않아요.

### 📑 Can we start the same thread twice?

> No. If you do so, an **IllegalThreadStateException** is thrown.

```java
Thread t1 = new Thread(new TestThreadTwice1());
t1.start();
t1.start();   // running... then IllegalThreadStateException
```

**🇰🇷 한글 해설**

안 돼요. 두 번째 `start()`에서 `IllegalThreadStateException`. 직접 돌려 보면 예외 메시지가 "running..."보다 **먼저** 찍히기도 해요. 첫 스레드가 아직 출력하기 전에 main이 두 번째 start를 했기 때문이에요(순서 보장 없음의 좋은 예).

### 📑 Calling run() directly

> You can call `run()` directly, but then it acts as a **normal method** and no multithreading takes place.


<p class="typeit" id="practice-1">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: 1~4를 0.5초 간격으로 출력하는 Runnable을 만들고 run() 두 번 호출과 start() 두 번 호출의 출력 순서를 비교</p>

```java
myThreadone.run();   // 1 2 3 4
myThreadtwo.run();   // then 1 2 3 4 (one after the other)

myThreadone.start(); // 1 1 2 2 3 3 4 4 (interleaved)
myThreadtwo.start();
```

**🇰🇷 한글 해설**

- `run()` 두 번: main 스레드 하나가 첫 번째 run(1 2 3 4)을 끝내고 두 번째 run(1 2 3 4). 총 약 4초.
- `start()` 두 번: 두 스레드가 동시에 → `1 1 2 2 3 3 4 4`처럼 섞임. 총 약 2초.

시험 문제: "run()을 직접 부르면?" → 새 스레드 없음, 순서대로 실행.

### 📑 sleep

> `public static void sleep(long millis) throws InterruptedException`. Causes the current thread to suspend execution for a specified period; the scheduler picks up another thread. InterruptedException is a **checked** exception.

**🇰🇷 한글 해설**

`Thread.sleep(500)`: **지금 실행 중인 스레드**를 0.5초 멈춤. static 메서드라서 `t1.sleep()`이라고 써도 t1이 아니라 **현재 스레드**가 자요(함정).

자는 동안 스케줄러는 다른 스레드를 실행해요. sleep은 **락을 놓지 않아요**.

### 📑 join

> You can use the `join()` method to force one thread to **wait for another thread to finish**.


<p class="typeit" id="practice-2">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: t1.start() 후 t1.join()을 하고 t2, t3를 시작해서 t1의 1~5가 먼저 다 나오는지 확인</p>

```java
t1.start();
try { t1.join(); } catch (InterruptedException e) { }
t2.start();   // t2 and t3 start only after t1 has printed 1..5
t3.start();
```

**🇰🇷 한글 해설**

`t1.join()` = "main(지금 스레드)은 **t1이 끝날 때까지** 기다려". 그래서 t1이 1~5를 다 출력한 뒤에 t2, t3가 시작해서 둘이 섞여 나와요(1 1 2 2 ...).

`join()`도 InterruptedException을 던져요.

### 📑 Thread methods

> `getName()`, `setName(String)`, `getId()`, `currentThread()`, `isAlive()` (true if Ready, Blocked or Running; false if new or finished), `interrupt()`, `isInterrupted()`. Each thread has a default priority of `Thread.NORM_PRIORITY`; change it with `setPriority(int)` (`MIN_PRIORITY`, `MAX_PRIORITY`).

**🇰🇷 한글 해설**

| 메서드 | 뜻 |
| --- | --- |
| `getName()` / `setName()` | 이름(기본 `Thread-0`, `Thread-1` ...) |
| `getId()` | 번호 |
| `Thread.currentThread()` | **지금 이 코드를 실행 중인** 스레드 |
| `isAlive()` | 시작했고 아직 안 끝났으면 true |
| `interrupt()` | 깨우기 신호. 자고/기다리는 중이면 InterruptedException 발생 |
| `isInterrupted()` | 신호 받았는지 확인 |
| `setPriority(1~10)` | MIN 1, NORM 5(기본), MAX 10 |

⚠️ 슬라이드 원본의 `interupt()`, `isInterupt()`는 오타예요. 정확히는 `interrupt()`, `isInterrupted()`. 그리고 InterruptedException은 `java.io`가 아니라 **`java.lang`** 패키지예요.

### 📑 Thread Pools

> Creating each task and starting each one separately can cause limited throughput and poor performance. A **thread pool** is an ideal way to manage the number of tasks executing concurrently.

**🇰🇷 한글 해설**

작업마다 `new Thread()`를 만들면 만들고 없애는 비용이 커요. **스레드 풀** = 스레드 몇 개를 미리 만들어 두고 작업을 차례로 맡기는 것. 식당에 손님마다 요리사를 새로 뽑지 않고, 요리사 몇 명이 주문을 돌아가며 처리하는 것과 같아요.

### 📑 Java Executor

> `Executor` executes tasks in the pool; `ExecutorService` (a sub-interface) maintains and controls them.


<p class="typeit" id="practice-3">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: newFixedThreadPool(1)과 newCachedThreadPool()에 같은 작업 3개를 넣고 출력이 순서대로인지 섞이는지 비교</p>

```java
ExecutorService executor = Executors.newFixedThreadPool(1);   // number of threads
executor.execute(new PrintChar('a', 50));
executor.execute(new PrintNumber(50));
executor.execute(new PrintString("Hello", 50));
// one thread: the three tasks run sequentially

ExecutorService executor2 = Executors.newCachedThreadPool();
// new threads are created for waiting tasks: all run concurrently
```

**🇰🇷 한글 해설**

- `Executor`: `execute(Runnable)` 하나만 있는 인터페이스.
- `ExecutorService`: Executor의 자식. `shutdown()`, `submit()` 등 관리 기능.
- `Executors`: 풀을 만드는 **공장 클래스**(static 메서드).

| 풀 | 동작 |
| --- | --- |
| `newFixedThreadPool(1)` | 스레드 1개 → 작업 3개가 **하나씩 순서대로** |
| `newFixedThreadPool(3)` | 3개 동시 |
| `newCachedThreadPool()` | 필요하면 새 스레드 → 전부 동시 |

다 쓰면 `executor.shutdown()`을 불러야 프로그램이 끝나요(안 부르면 풀 스레드가 남아서 안 꺼짐).

⚠️ 슬라이드 원본의 `newCashedThreadPool`은 오타, 정확히는 **`newCachedThreadPool`**.


---

## 2. 📑 강의 슬라이드: Week 11 · Segment 2. Thread Synchronization

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

여러 스레드가 같은 데이터를 동시에 바꿀 때 생기는 문제(race condition)와, `synchronized`로 막는 방법, 그리고 데드락을 배워요.

**이 챕터 구성**

- 👀 **Thread Synchronization**: 공유 자원(같은 은행 계좌 객체)을 여러 스레드가 동시에 건드리면 값이 깨질 수 있어요.
- 👀 **Race Condition**: 잔액 100에서 John과 Anita가 동시에 75를 출금:
- 👀 **Synchronization Concept**: 모든 객체는 자물쇠(intrinsic lock, monitor lock)를 하나씩 갖고 있어요.
- 👀 **Types of Synchronization**: Mutual Exclusive(상호 배제): 한 번에 하나만.
- ⌨️ **[Synchronized Method](#practice-4)**:  (⌨️ Table.printTable을 synchronized 없이, 있이 각각 돌려서 5와 100의 배수가 섞이는지 비교)
- 👀 **Synchronized Block**: 메서드 전체가 아니라 꼭 필요한 부분만 잠가요.
- 👀 **Static Synchronization**: `static synchronized` 메서드는 객체가 아니라 클래스(Table.class)의 락을 써요.
- ⌨️ **[Deadlock](#practice-5)**:  (⌨️ 데드락 예제를 돌려 두 줄만 찍히고 멈추는 것 확인, 그다음 t2도 resource1을 먼저 잠그게 바꿔서 해결)

</div>

> 원문 출처: APD545 Week 11 · Segment 2 "Thread Synchronization" 강의 슬라이드 (Mahboob Ali, Seneca) 핵심 문장 발췌

### 📑 Thread Synchronization

> A shared resource may be **corrupted** if it is accessed simultaneously by multiple threads. For example, two unsynchronized threads accessing the same bank account may cause conflict.

**🇰🇷 한글 해설**

공유 자원(같은 은행 계좌 객체)을 여러 스레드가 동시에 건드리면 값이 **깨질 수** 있어요. 동기화 = 한 번에 한 스레드만 들어가게 줄 세우기.

### 📑 Race Condition

> John and Anita both want to withdraw $75 from a balance of $100. Both check `balance >= amount` before either subtracts, so both withdraw and the account is **overdrawn**.

```java
void makeWithdrawal(int amount) {
    if (balance >= amount) {     // both threads pass this check
        balance -= amount;       // 100 - 75 - 75 = -50
    }
}
```

**🇰🇷 한글 해설**

잔액 100에서 John과 Anita가 동시에 75를 출금:
1. Anita가 `balance >= 75` 확인 → 통과 → 여기서 스케줄러가 멈춤
2. John도 `balance >= 75` 확인 → 통과(아직 100) → 빼서 25
3. Anita가 다시 실행 → 이미 확인했으니 빼서 **-50**

"확인"과 "빼기" 사이에 다른 스레드가 끼어들어서 생긴 문제예요. 직접 해 보면 4개 스레드가 `count++`를 10만 번씩 해도 400000이 아니라 237609처럼 **매번 다른 작은 값**이 나와요. `count++`도 읽기, 더하기, 쓰기 3단계라서 끼어들 수 있거든요.

### 📑 Synchronization Concept

> Synchronization is built around the **intrinsic lock**. Every object has an intrinsic lock. A thread that needs access to an object's fields has to acquire the lock and release it when done. Any other thread will **block** when it attempts to acquire a lock owned by another thread.

**🇰🇷 한글 해설**

모든 객체는 **자물쇠(intrinsic lock, monitor lock)**를 하나씩 갖고 있어요.
- synchronized에 들어가려면 그 자물쇠를 **가져야** 해요.
- 다른 스레드가 갖고 있으면 **Blocked**로 기다려요.
- 끝나면 자물쇠를 놓고, 기다리던 스레드 중 하나가 가져가요.

화장실 열쇠가 하나뿐인 카페를 생각하면 돼요.

### 📑 Types of Synchronization

> Thread synchronization: 1. **Mutual Exclusive** (synchronized method, synchronized block, static synchronization), 2. **Cooperation** (inter-thread communication).

**🇰🇷 한글 해설**

1. **Mutual Exclusive**(상호 배제): 한 번에 하나만. synchronized 메서드, 블록, static.
2. **Cooperation**(협력): 스레드끼리 신호 주고받기. wait/notify (Segment 3).

### 📑 Synchronized Method

> When a thread invokes a synchronized method, it automatically acquires the intrinsic lock for **that method's object**, and releases it when the method returns.


<p class="typeit" id="practice-4">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: Table.printTable을 synchronized 없이, 있이 각각 돌려서 5와 100의 배수가 섞이는지 비교</p>

```java
class Table {
    synchronized void printTable(int n) {
        for (int i = 1; i <= 5; i++) {
            System.out.println(n * i);
            try { Thread.sleep(400); } catch (Exception e) { System.out.println(e); }
        }
    }
}

Table obj = new Table();
new Thread(() -> obj.printTable(5)).start();
new Thread(() -> obj.printTable(100)).start();
// without synchronized: 5 100 10 200 ... (inconsistent)
// with synchronized:    5 10 15 20 25 100 200 300 400 500
```

**🇰🇷 한글 해설**

`synchronized void printTable(...)`: 이 메서드에 들어가려면 **`this` 객체의 락**이 필요해요. 두 스레드가 **같은 `obj`**를 쓰니까 하나가 5단을 다 찍을 때까지 다른 하나는 기다려요.

결과(직접 확인): `5 10 15 20 25 100 200 300 400 500`. synchronized를 빼면 `5 100 10 200 ...`처럼 섞여요. (5단과 100단 중 어느 쪽이 먼저일지는 보장 없음.)

### 📑 Synchronized Block

> Synchronized statements must **specify the object** that provides the intrinsic lock. The scope of a synchronized block is **smaller** than the method.

```java
public void addName(String studentName) {
    synchronized (this) {
        lastName = studentName;
        nameCount++;
    }
    studentList.add(studentName);
}
```

**🇰🇷 한글 해설**

메서드 전체가 아니라 **꼭 필요한 부분만** 잠가요. `synchronized(this)`의 괄호 안에 **어떤 객체의 락**을 쓸지 적어요.

예제에서 `lastName`, `nameCount`를 바꾸는 부분만 잠그고 `studentList.add`는 밖에 둬서 다른 스레드가 덜 기다려요. 잠그는 범위가 작을수록 성능이 좋아요.

### 📑 Static Synchronization

> If you make a static method synchronized, the lock is on the **class**, not on the object. Threads using two different objects (object1, object2) can interfere with a normal synchronized method; static synchronization solves this.

**🇰🇷 한글 해설**

`static synchronized` 메서드는 객체가 아니라 **클래스(Table.class)의 락**을 써요.

| | t1, t2 → object1 / t3, t4 → object2 |
| --- | --- |
| synchronized 메서드 | t1과 t2는 서로 막힘, **t1과 t3는 안 막힘**(락이 다름) |
| static synchronized | 클래스 락이 하나라 **모두** 서로 막힘 |

블록으로는 `synchronized (Table.class) { }`와 같아요.

### 📑 Deadlock

> Threads t1 and t2 are **blocked forever, waiting for each other**.


<p class="typeit" id="practice-5">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: 데드락 예제를 돌려 두 줄만 찍히고 멈추는 것 확인, 그다음 t2도 resource1을 먼저 잠그게 바꿔서 해결</p>

```java
Thread t1 = new Thread(() -> {
    synchronized (resource1) {
        System.out.println("Thread 1: locked resource 1");
        try { Thread.sleep(100); } catch (Exception e) { }
        synchronized (resource2) { System.out.println("Thread 1: locked resource 2"); }
    }
});
Thread t2 = new Thread(() -> {
    synchronized (resource2) {
        System.out.println("Thread 2: locked resource 2");
        try { Thread.sleep(100); } catch (Exception e) { }
        synchronized (resource1) { System.out.println("Thread 2: locked resource 1"); }
    }
});
// Output stops after: Thread 1: locked resource 1 / Thread 2: locked resource 2
```

**🇰🇷 한글 해설**

t1: resource1 잠금 → 0.1초 잠 → resource2 기다림
t2: resource2 잠금 → 0.1초 잠 → resource1 기다림

서로 상대가 가진 걸 기다리니 **영원히** 멈춰요. 출력은 두 줄("locked resource 1", "locked resource 2")에서 끝. 예외도 안 나고 프로그램이 안 꺼져요.

해결의 기본: **모든 스레드가 같은 순서로 락을 잡기**(둘 다 resource1 → resource2). 그러면 한 스레드가 resource1을 잡는 동안 다른 스레드는 처음부터 기다려서 꼬이지 않아요.


---

## 3. 📑 강의 슬라이드: Week 11 · Segment 3. Thread Communication

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

스레드끼리 "기다려", "이제 해도 돼"라고 **신호를 주고받는** 방법(wait, notify, notifyAll)을 배워요.

**이 챕터 구성**

- 👀 **Java Monitors**: 모니터 = 락 + 대기실이 있는 객체. Java에서는 모든 객체가 모니터가 될 수 있어요.
- 👀 **Guarded Blocks**: "조건이 맞을 때까지 기다리는 블록"이 guarded block이에요.
- 👀 **Inter-thread communication process**: 1~2. 여러 스레드가 락을 원하고, 하나가 잡아요.
- ⌨️ **[Example: Using Monitor](#practice-6)**:  (⌨️ 잔액 10000에서 15000 출금 스레드를 먼저, 10000 입금 스레드를 나중에 시작해서 출금이 입금 뒤에 완료되는지 확인)
- 👀 **wait() Method Idiom**: 규칙: wait은 항상 while 안에서.
- 👀 **notifyAll() Method Idiom**: 조건을 바꾼 쪽(`examResult = true`)이 `notifyAll()`로 알려요.

</div>

> 원문 출처: APD545 Week 11 · Segment 3 "Thread Communication" 강의 슬라이드 (Mahboob Ali, Seneca) 핵심 문장 발췌

### 📑 Java Monitors

> A **monitor** is an object with mutual exclusion and synchronization capabilities. Only one thread can execute a method at a time in the monitor. Any object can be a monitor; it becomes one once a thread locks it. A thread can **wait** in a monitor if the condition is not right for it to continue.

**🇰🇷 한글 해설**

모니터 = **락 + 대기실**이 있는 객체. Java에서는 모든 객체가 모니터가 될 수 있어요. synchronized로 들어가면(락 획득) 모니터 안, 나오면(락 해제) 밖. 안에서 조건이 안 맞으면 대기실에서 `wait()`.

참고: Java 5부터는 `Lock`, `Condition`(await, signal, signalAll)도 있고 더 유연해요. 하는 일은 wait/notify/notifyAll과 대응돼요.

### 📑 Guarded Blocks

> The guarded block is the most common coordination idiom. It uses three methods from the **Object** class:
> - `wait()`: causes the current thread to wait until another thread invokes `notify()` or `notifyAll()` for this object.
> - `notify()`: wakes up a **single** thread waiting on this object's monitor.
> - `notifyAll()`: wakes up **all** threads waiting on this object's monitor.

**🇰🇷 한글 해설**

"조건이 맞을 때까지 기다리는 블록"이 guarded block이에요.

| 메서드 | 뜻 |
| --- | --- |
| `wait()` | 락을 **놓고** 대기실로. notify가 올 때까지 잠 |
| `notify()` | 대기실의 **하나**를 깨움(누구일지 모름) |
| `notifyAll()` | 대기실의 **전부**를 깨움 |

세 개 모두 **`Object` 클래스**의 메서드예요(Thread가 아님). 어느 객체에서 기다리는지가 중요하니까요.

### 📑 Inter-thread communication process

> 1. Threads enter to acquire the lock. 2. The lock is acquired by one thread. 3. The thread goes to waiting state if `wait()` is called (otherwise it releases the lock and exits). 4. After `notify()`/`notifyAll()`, it moves to the notified (runnable) state. 5. It can acquire the lock again. 6. After its task, it releases the lock and exits the monitor.

**🇰🇷 한글 해설**

1~2. 여러 스레드가 락을 원하고, 하나가 잡아요.
3. 조건이 안 맞으면 `wait()` → 락을 놓고 대기.
4. 다른 스레드가 `notify()` → 깨어나서 Runnable로.
5. 바로 실행이 아니라 **락을 다시 잡아야** 이어서 실행.
6. 일을 끝내고 락 해제.

포인트: 깨어나도 notify한 스레드가 synchronized를 나갈 때까지는 못 들어가요.

### 📑 Example: Using Monitor

> `wait()`, `notify()`, `notifyAll()` must be called in a **synchronized** method or block on the receiving object, otherwise an **IllegalMonitorStateException** occurs. When `wait()` is invoked, it pauses the thread and **releases the lock**. After being notified, the lock is automatically reacquired.


<p class="typeit" id="practice-6">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: 잔액 10000에서 15000 출금 스레드를 먼저, 10000 입금 스레드를 나중에 시작해서 출금이 입금 뒤에 완료되는지 확인</p>

```java
class ThreadCommunication {
    int amount = 10000;

    synchronized void withdraw(int amount) {
        System.out.println("going to withdraw...");
        while (this.amount < amount) {
            System.out.println("Less balance; waiting for deposit...");
            try { wait(); } catch (InterruptedException e) { }
        }
        this.amount -= amount;
        System.out.println("withdraw completed...");
    }

    synchronized void deposit(int amount) {
        System.out.println("going to deposit...");
        this.amount += amount;
        System.out.println("deposit completed...");
        notify();
    }
}

ThreadCommunication c = new ThreadCommunication();
new Thread(() -> c.withdraw(15000)).start();
new Thread(() -> c.deposit(10000)).start();
```

**🇰🇷 한글 해설**

흐름(직접 확인):
```
going to withdraw...                ← 10000 < 15000 이라 wait (락 놓음)
Less balance; waiting for deposit...
going to deposit...                 ← 락을 잡을 수 있음
deposit completed...                ← 20000, notify
withdraw completed...               ← 깨어나서 15000 빼고 5000
```
`wait()`이 락을 놓지 않았다면 deposit은 영원히 못 들어가서 데드락이었을 거예요.

synchronized 밖에서 `wait/notify`를 부르면 `IllegalMonitorStateException: current thread is not owner`(직접 확인).

⚠️ 슬라이드 원본은 `if (this.amount < amount) wait();`로 `if`를 써요. 아래 idiom처럼 **`while`**이 맞아서 위 발췌는 while로 고쳤어요. if면 깨어났을 때 잔액이 여전히 부족해도 그냥 빼 버려요.

### 📑 wait() Method Idiom

> **Always invoke wait inside a loop** that tests for the condition being waited for.

```java
public synchronized void guardedExamResult() {
    while (!examResult) {
        try { wait(); } catch (InterruptedException e) { }
    }
    System.out.println("Exam Result have been received!");
}
```

**🇰🇷 한글 해설**

규칙: **wait은 항상 while 안에서**.
```java
while (!조건) wait();
```
이유: 깨어났다고 조건이 맞는다는 보장이 없어요. notifyAll로 여러 명이 깨면 다른 스레드가 먼저 조건을 써 버렸을 수 있고, 이유 없이 깨는 경우(spurious wakeup)도 있어요. while이면 다시 확인하고 아니면 또 기다려요.

### 📑 notifyAll() Method Idiom

> When notifyAll is invoked, it informs **all** threads waiting on a lock that something important has happened. `notify` wakes up a single thread and doesn't let you choose which one.

```java
public synchronized void notifyExamResult() {
    examResult = true;
    notifyAll();
}
```

**🇰🇷 한글 해설**

조건을 바꾼 쪽(`examResult = true`)이 `notifyAll()`로 알려요. 이것도 synchronized 안에서.

`notify()` vs `notifyAll()`: notify는 하나만, **누구를 깨울지 고를 수 없어요**. 엉뚱한 스레드를 깨우면 진짜 기다리던 스레드는 계속 잠들 수 있어서, 확실하지 않으면 notifyAll이 안전해요.


---

## 4. 💻 교수님 샘플 코드: Week 11 샘플 코드: WK11_Threads (Thread, Runnable, race condition, Lock, wait/notify)

<div class="sum" data-kind="type">

**🧭 먼저 한국어로** · ⌨️ IntelliJ에서 직접 쳐 보기

Week 11 인클래스 스레드 예제 전체예요. 슬라이드 세 세그먼트(Threads, Synchronization, Communication)가 패키지 하나씩으로 나뉘어 있어요: `basics` → `multithreads` → `racingthreads` → `threadscommunication`. 모두 `main`만 있는 콘솔 프로그램이라 그대로 쳐서 돌려 보세요.

**이 챕터 구성**

- ⌨️ **[Example: Runnable vs extends Thread](#practice-7)**:  (⌨️ task.run()과 new Thread(task).start()의 차이를 직접 출력으로 확인)
- ⌨️ **Example: Greetings (two threads with sleep)**: 스레드 두 개가 1초(`DELAY = 1000`)마다 인사를 10번씩 찍어요.
- ⌨️ **Example: Three tasks at once**: `A` 100번, `Hello` 100번, `100` 100번을 세 스레드가 동시에 찍어서 출력이 뒤섞여요.
- ⌨️ **[Example: Racing threads (synchronized BankAccount)](#practice-8)**:  (⌨️ deposit, withdraw에서 synchronized를 지웠다 붙였다 하며 잔액이 0으로 끝나는지 비교)
- ⌨️ **[Example: Lock and Condition (withdraw waits for money)](#practice-9)**:  (⌨️ ReentrantLock, newCondition, await를 while 안에서, signalAll을 deposit에서 쓰는 모양 익히기)
- ⌨️ **Example: wait and notify**: `synchronized` + `Object`의 `wait()`/`notify()` 버전이에요.

</div>

> 원문 출처: APD545 Week 11 교수님 샘플 코드 WK11_Threads (Blackboard In-class examples), 전체 파일. import 문은 생략

### 💻 Example: Runnable vs extends Thread

`basics/ThreadLooseCoupling.java`


<p class="typeit" id="practice-7">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: task.run()과 new Thread(task).start()의 차이를 직접 출력으로 확인</p>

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


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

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


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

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

**🇰🇷 한글 해설**

- **Loose coupling**: `implements Runnable`. 할 일(Runnable)과 실행기(Thread)가 분리돼요. 다른 클래스를 상속할 수 있고, 같은 작업을 스레드 풀에도 넘길 수 있어서 **권장 방식**.
- **Tight coupling**: `extends Thread`. 클래스 자체가 스레드라 다른 상속을 못 해요.
- `task.run()`은 **그냥 메서드 호출**이라 main 스레드에서 실행돼요. 새 스레드는 **`start()`**를 불러야 생겨요. 시험 단골 함정!
- `ThreadTightCoupling.main`의 출력 순서: `This is More Function` → (`This is Main Function`과 `This is Go Function` 중 무엇이 먼저일지는 **정해져 있지 않음**). start()는 스레드를 "시작 가능" 상태로만 만들고 바로 돌아와요.

참고: `static void main()`(인자 없음)은 최신 Java(25)의 간단한 main 문법이에요. 옛 JDK에서는 `public static void main(String[] args)`로 고쳐야 실행돼요.

### 💻 Example: Greetings (two threads with sleep)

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

**🇰🇷 한글 해설**

스레드 두 개가 1초(`DELAY = 1000`)마다 인사를 10번씩 찍어요. 출력이 `Hello`, `, Frank` 순서로 번갈아 나오는 것처럼 보이지만 **순서는 보장되지 않아요**(가끔 같은 쪽이 두 번 연속). `Thread.sleep`은 checked 예외 `InterruptedException`을 던져서 try/catch가 필요해요.

### 💻 Example: Three tasks at once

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

**🇰🇷 한글 해설**

`A` 100번, `Hello` 100번, `100` 100번을 세 스레드가 동시에 찍어서 **출력이 뒤섞여요**. 스레드 스케줄러가 시간을 잘게 나눠 번갈아 실행하기 때문(time slicing). 실행할 때마다 결과가 달라요.

### 💻 Example: Racing threads (synchronized BankAccount)

`racingthreads/BankAccount.java`


<p class="typeit" id="practice-8">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: deposit, withdraw에서 synchronized를 지웠다 붙였다 하며 잔액이 0으로 끝나는지 비교</p>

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


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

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

**🇰🇷 한글 해설**

입금 스레드 10개, 출금 스레드 10개가 같은 계좌에서 100씩 50번. 이론상 마지막 잔액은 0이어야 해요.

- `synchronized`가 **없으면**: `newBalance = balance + amount` 계산과 `balance = newBalance` 저장 사이에 다른 스레드가 끼어들어 값이 덮어써져요(**race condition**). 잔액이 이상한 숫자로 끝나요.
- `synchronized`를 메서드에 붙이면: 한 번에 **한 스레드만** 이 객체의 synchronized 메서드에 들어갈 수 있어요(객체의 lock). 그래서 계산과 저장이 한 덩어리로 실행돼요.

⚠️ 이 버전은 잔액이 **마이너스**가 될 수 있어요(출금이 먼저 돌면). 그 문제를 다음 예제에서 Condition으로 풀어요.

### 💻 Example: Lock and Condition (withdraw waits for money)

`threadscommunication/BankAccount.java`


<p class="typeit" id="practice-9">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: ReentrantLock, newCondition, await를 while 안에서, signalAll을 deposit에서 쓰는 모양 익히기</p>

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


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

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

**🇰🇷 한글 해설**

`synchronized` 대신 명시적인 `ReentrantLock`을 써요.

- `lock()` 후 반드시 **`try { ... } finally { unlock(); }`**. 예외가 나도 잠금이 풀려야 해요.
- `Condition sufficientFunds = lock.newCondition()`: "돈이 충분해지면"이라는 **대기실**.
- 출금: `while (balance < amount) sufficientFunds.await();`. 돈이 모자라면 lock을 **잠시 내려놓고** 기다려요. `if`가 아니라 **`while`**인 이유: 깨어났을 때 다른 스레드가 먼저 돈을 가져갔을 수 있어서 다시 확인해야 해요.
- 입금: 잔액을 바꾼 뒤 `signalAll()`로 기다리는 출금 스레드를 모두 깨워요.

결과: 잔액이 절대 마이너스가 되지 않아요. (교수님 코드의 `suffiecientFunds`는 오타지만 변수 이름이라 동작에는 문제없어요.)

### 💻 Example: wait and notify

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

**🇰🇷 한글 해설**

`synchronized` + `Object`의 `wait()`/`notify()` 버전이에요. Lock/Condition과 짝지으면:

| Lock 방식 | synchronized 방식 |
| --- | --- |
| `lock.lock()` / `unlock()` | `synchronized (lock) { }` |
| `condition.await()` | `lock.wait()` |
| `condition.signal()` / `signalAll()` | `lock.notify()` / `notifyAll()` |

- `wait()`, `notify()`는 **그 객체로 synchronized된 블록 안에서만** 부를 수 있어요. 밖에서 부르면 `IllegalMonitorStateException`.
- 여기서도 `while (message == null) lock.wait();`. 슬라이드 일부 코드처럼 `if` 안에서 wait하면 spurious wakeup에 약해요.
- 주석 처리된 `// while(message==null){}`는 **busy waiting**(CPU를 계속 쓰면서 기다리기)의 나쁜 예예요. wait은 CPU를 쓰지 않고 잠들어요.


---

## 5. 💻 교수님 샘플 코드: Week 11 샘플 코드: WK_11_JavaFxAndHibernate (로그인 + Hibernate + 백그라운드 Task)

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

Week 11 두 번째 예제예요. Week 10 Hibernate 앱에 **로그인/회원가입(BCrypt)**을 붙이고, 로그인 검사를 **백그라운드 스레드(Task + ExecutorService)**에서 돌려요. 스레드 단원을 JavaFX에 적용한 모양이에요: "오래 걸리는 일은 다른 스레드에서, 화면 변경은 **FX Application Thread**에서".

**이 챕터 구성**

- ⌨️ **Example: GuiceModule (ExecutorService thread pool)**: 인터페이스 5개를 구현에 Singleton으로 bind하고, `@Provides`로 `SessionFactory`와 `ExecutorService`(`Executors.newFixedThreadPool(4)`: 스레드 4개를 미리 만들어 재사용하...
- ⌨️ **Example: User entity (Serializable + JPA)**: `@Table(..., uniqueConstraints = ...)`와 `@Column(unique = true)`로 username 중복 막기.
- ⌨️ **Example: UserRepositoryImpl (HQL with a parameter)**: `"FROM User u WHERE LOWER(u.username) = LOWER(:username)"` + `setParameter("username", username)`.
- ⌨️ **Example: UserServiceImpl (validation + BCrypt)**: Week 8 AuthService의 업그레이드판이에요.
- ⌨️ **Example: NavigationServiceImpl (Platform.runLater)**: Week 8 SceneManager처럼 화면 전환을 모은 서비스인데 두 가지가 추가됐어요.
- ⌨️ **Example: LoginController (Task on a background thread)**: 입력 확인 후 `setControlsDisabled(true)`: 처리 중에는 버튼을 막아 두 번 클릭 방지.
- ⌨️ **Example: HelloApplication (shut down the executor)**: `stop()`에서 스레드 풀을 정리하는 정석 순서예요: `shutdown()`(새 작업 안 받음) → `awaitTermination(5초)` → 그래도 안 끝나면 `shutdownNow()`(강제 중단).

</div>

> 원문 출처: APD545 Week 11 교수님 샘플 코드 WK_11_JavaFxAndHibernate (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략

### 💻 Example: GuiceModule (ExecutorService thread pool)

```java
public class GuiceModule extends AbstractModule {

    @Override
    protected void configure() {
        bind(IUserRepository.class).to(UserRepositoryImpl.class).in(Singleton.class);
        bind(IStudentRepository.class).to(StudentRepositoryImpl.class).in(Singleton.class);
        bind(IStudentService.class).to(StudentServiceImpl.class).in(Singleton.class);
        bind(IUserService.class).to(UserServiceImpl.class).in(Singleton.class);
        bind(INavigationService.class).to(NavigationServiceImpl.class).in(Singleton.class);
    }

    @Provides
    @Singleton
    public SessionFactory providesSessionFactory() {
        return HibernateUtil.buildSessionFactory();
    }

    // TODO: Add @Provides @Singleton method returning ExecutorService using Executors.newFixedThreadPool(4)
    @Provides
    @Singleton
    public ExecutorService providesExecutorService() {
        return Executors.newFixedThreadPool(4);
    }
}
```

**🇰🇷 한글 해설**

인터페이스 5개를 구현에 Singleton으로 bind하고, `@Provides`로 `SessionFactory`와 **`ExecutorService`**(`Executors.newFixedThreadPool(4)`: 스레드 4개를 미리 만들어 재사용하는 **스레드 풀**)를 줘요. 작업마다 `new Thread`를 만드는 것보다 가볍고, 동시에 돌아가는 개수를 제한할 수 있어요.

### 💻 Example: User entity (Serializable + JPA)

```java
@Entity
@Table(name = "users", uniqueConstraints = {@UniqueConstraint(columnNames = {"username"})})
public class User implements Serializable {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    private String username;

    @Column(length = 100, nullable = false)
    private String password;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public User() {}

    public User(String username, String password, LocalDateTime createdAt) {
        this.username = username;
        this.password = password;
        this.createdAt = createdAt;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public LocalDateTime getCreated_at() {
        return createdAt;
    }

    public void setCreated_at(LocalDateTime created_at) {
        this.createdAt = created_at;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        User user = (User) o;
        return id != null && Objects.equals(id, user.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return "User{id=" + id + ", username='" + username + "', createdAt=" + createdAt + "}";
    }
}
```

**🇰🇷 한글 해설**

- `@Table(..., uniqueConstraints = ...)`와 `@Column(unique = true)`로 username 중복 막기.
- `implements Serializable` + `serialVersionUID = 1L`: Week 9 직렬화에서 배운 버전 번호가 여기 나와요.
- `@Column(name = "created_at")`: 필드 이름(`createdAt`)과 컬럼 이름이 다를 때.
- `equals`는 id로 비교: 저장 전(id가 null)인 객체끼리는 같지 않게.

### 💻 Example: UserRepositoryImpl (HQL with a parameter)

```java
@Singleton
public class UserRepositoryImpl implements IUserRepository {

    private static final Logger logger = AppLogger.getLogger(UserRepositoryImpl.class);
    private final SessionFactory sessionFactory;

    @Inject
    public UserRepositoryImpl(SessionFactory sessionFactory) {
        this.sessionFactory = sessionFactory;
    }

    @Override
    public User save(User user) {
        Transaction tx = null;
        try (Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            session.saveOrUpdate(user);
            tx.commit();
            return user;
        } catch (Exception ex) {
            if (tx != null) tx.rollback();
            logger.log(Level.SEVERE, "Error saving user: " + user.getUsername(), ex);
            throw ex;
        }
    }

    @Override
    public Optional<User> findById(Long id) {
        try (Session session = sessionFactory.openSession()) {
            return Optional.ofNullable(session.get(User.class, id));
        }
    }

    @Override
    public Optional<User> findByUsername(String username) {
        try (Session session = sessionFactory.openSession()) {
            var q = session.createQuery("FROM User u WHERE LOWER(u.username) = LOWER(:username)", User.class);
            q.setParameter("username", username);
            return q.uniqueResultOptional();
        }
    }

    @Override
    public boolean existsByUsername(String username) {
        return findByUsername(username).isPresent();
    }

    @Override
    public void delete(User user) {
        Transaction tx = null;
        try (Session session = sessionFactory.openSession()) {
            tx = session.beginTransaction();
            session.delete(user);
            tx.commit();
        } catch (Exception ex) {
            if (tx != null) tx.rollback();
            throw ex;
        }
    }

    @Override
    public List<User> findAll() {
        try (Session session = sessionFactory.openSession()) {
            return session.createQuery("FROM User", User.class).list();
        }
    }
}
```

**🇰🇷 한글 해설**

`"FROM User u WHERE LOWER(u.username) = LOWER(:username)"` + `setParameter("username", username)`. `:username`은 **이름 있는 파라미터**예요. JDBC PreparedStatement의 `?`와 같은 역할로 **SQL injection**을 막아요. 문자열을 `+`로 이어 붙이지 마세요.

`uniqueResultOptional()`: 결과가 0개면 빈 Optional, 1개면 그 값.

`save`는 `saveOrUpdate`: id가 없으면 INSERT, 있으면 UPDATE.

### 💻 Example: UserServiceImpl (validation + BCrypt)

```java
@Singleton
public class UserServiceImpl implements IUserService {

    private static final Logger logger = AppLogger.getLogger(UserServiceImpl.class);
    private final IUserRepository userRepository;

    @Inject
    public UserServiceImpl(IUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public User register(String username, String rawPassword) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username cannot be null or blank");
        }
        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException("Password cannot be null or blank");
        }
        if (rawPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }

        String cleanUsername = username.trim();
        if (userRepository.existsByUsername(cleanUsername)) {
            throw new IllegalArgumentException("Username '" + cleanUsername + "' already exists");
        }

        String hashed = BCrypt.hashpw(rawPassword, BCrypt.gensalt());

        User user = new User();
        user.setUsername(cleanUsername);
        user.setPassword(hashed);
        user.setCreated_at(LocalDateTime.now());

        User saved = userRepository.save(user);
        logger.info("Registered new user: '" + cleanUsername + "'");
        return saved;
    }

    @Override
    public Optional<User> authenticate(String username, String rawPassword) {
        if (username == null || username.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            return Optional.empty();
        }

        String cleanUsername = username.trim();
        Optional<User> userOpt = userRepository.findByUsername(cleanUsername);
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }

        User u = userOpt.get();
        if (BCrypt.checkpw(rawPassword, u.getPassword())) {
            logger.info("Authenticated user: '" + cleanUsername + "'");
            return Optional.of(u);
        }
        return Optional.empty();
    }

    @Override
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }
}
```

**🇰🇷 한글 해설**

Week 8 AuthService의 업그레이드판이에요. 검증 규칙(빈칸, 6자 이상, 중복)을 어기면 `IllegalArgumentException`을 던지고, 저장은 `BCrypt.hashpw`, 로그인은 `BCrypt.checkpw`. 반환형이 `boolean`이나 null 대신 `User`/**`Optional<User>`**로 바뀌었어요.

### 💻 Example: NavigationServiceImpl (Platform.runLater)

```java
public class NavigationServiceImpl implements INavigationService {

    private static final Logger logger = AppLogger.getLogger(NavigationServiceImpl.class);
    private static final double SCREEN_USAGE_PERCENTAGE = 0.90;

    private final Injector injector;
    private Stage primaryStage;

    @Inject
    public NavigationServiceImpl(Injector injector) {
        this.injector = injector;
    }

    @Override
    public void setStage(Stage stage) {
        this.primaryStage = stage;
    }

    @Override
    public void navigateTo(String fxmlPath) {
        navigateTo(fxmlPath, controller -> {});
    }

    @Override
    public void navigateTo(String fxmlPath, Consumer<Object> controllerInitializer) {
        if (primaryStage == null) {
            throw new IllegalStateException("Primary Stage is null. Call setStage() first.");
        }

        Platform.runLater(() -> {
            try {
                logger.info("Navigating to FXML view: " + fxmlPath);
                URL url = getClass().getResource(fxmlPath);
                if (url == null) {
                    throw new IllegalArgumentException("FXML resource not found: " + fxmlPath);
                }

                FXMLLoader loader = new FXMLLoader(url);
                loader.setControllerFactory(injector::getInstance);

                Parent root = loader.load();
                Object controller = loader.getController();

                if (controllerInitializer != null) {
                    try {
                        controllerInitializer.accept(controller);
                    } catch (Exception e) {
                        logger.log(Level.WARNING, "Controller initializer failed", e);
                    }
                }

                if (controller instanceof StageAware) {
                    ((StageAware) controller).setStage(primaryStage);
                }

                if (primaryStage.getScene() == null) {
                    primaryStage.setScene(new Scene(root));
                } else {
                    primaryStage.getScene().setRoot(root);
                }

                applyNinetyPercentScreenBounds(primaryStage);
            } catch (Exception e) {
                logger.log(Level.SEVERE, "Failed to navigate to view: " + fxmlPath, e);
            }
        });
    }

    private void applyNinetyPercentScreenBounds(Stage stage) {
        Rectangle2D visualBounds = Screen.getPrimary().getVisualBounds();
        double targetWidth = visualBounds.getWidth() * SCREEN_USAGE_PERCENTAGE;
        double targetHeight = visualBounds.getHeight() * SCREEN_USAGE_PERCENTAGE;

        stage.setWidth(targetWidth);
        stage.setHeight(targetHeight);
        stage.setX(visualBounds.getMinX() + (visualBounds.getWidth() - targetWidth) / 2.0);
        stage.setY(visualBounds.getMinY() + (visualBounds.getHeight() - targetHeight) / 2.0);
    }
}
```

**🇰🇷 한글 해설**

Week 8 SceneManager처럼 화면 전환을 모은 서비스인데 두 가지가 추가됐어요.

- 모든 전환을 **`Platform.runLater(() -> {...})`** 안에서 해요. 백그라운드 스레드(로그인 Task)에서 navigateTo를 불러도 화면 변경은 **FX Application Thread**에서 실행되게 하는 장치예요. JavaFX 화면은 FX 스레드에서만 바꿀 수 있어요(아니면 `IllegalStateException: Not on FX application thread`).
- `controller instanceof StageAware`면 Stage를 넣어 줘요(인터페이스로 "Stage가 필요한 컨트롤러"를 표시).
- 이미 Scene이 있으면 새 Scene을 만들지 않고 `setRoot(root)`로 내용만 바꿔요.

### 💻 Example: LoginController (Task on a background thread)

```java
public class LoginController implements StageAware {

    private static final Logger logger = Logger.getLogger(LoginController.class.getName());
    @FXML private Button loginButton;
    @FXML private Label messageLabel;
    @FXML private PasswordField passwordField;
    @FXML private Button showRegisterButton;
    @FXML private TextField usernameField;

    private final IUserService userService;
    private final INavigationService navigationService;
    private final ExecutorService executorService;
    private Stage stage;

    @Inject
    public LoginController(IUserService userService,
                           INavigationService navigationService,
                           ExecutorService executorService) {
        this.userService = userService;
        this.navigationService = navigationService;
        this.executorService = executorService;
    }

    @FXML
    void onLogin(ActionEvent event) {
        clearMessage();

        String username = usernameField.getText();
        String password = passwordField.getText();

        if (username == null || username.isBlank()) {
            setMessage("Please enter your username");
            return;
        }
        if (password == null || password.isBlank()) {
            setMessage("Please enter your password");
            return;
        }
        // TODO:
        // 1. Disable controls via setControlsDisabled(true)
        // 2. Create Task<Optional<User>> calling userService.authenticate(username.trim(), password)
        // 3. On succeeded: navigate to student-view.fxml if present, else setMessage("Invalid Username or Password")
        // 4. On failed: display error message and re-enable controls
        // 5. Submit task to executorService

        setControlsDisabled(true);

        Task<Optional<User>> authTask = new Task<>() {
            @Override
            protected Optional<User> call() {
                return userService.authenticate(username.trim(), password);
            }
        };

        authTask.setOnSucceeded(e -> {
            Optional<User> userOpt = authTask.getValue();
            if (userOpt.isPresent()) {
                logger.info("Login successful for '" + username.trim() + "'.");
                if (stage != null) {
                    stage.setTitle("Student Management System - Logged in as " + userOpt.get().getUsername());
                }
                navigationService.navigateTo("/ca/senecacollege/application/wk_10_javafxandhibernate/student-view.fxml");
            } else {
                setMessage("Invalid Username or Password");
            }
            setControlsDisabled(false);
        });

        authTask.setOnFailed(e -> {
            Throwable ex = authTask.getException();
            logger.log(Level.SEVERE, "Login task failed", ex);
            setMessage("Login Failed: " + (ex != null ? ex.getMessage() : "unknown error"));
            setControlsDisabled(false);
        });

        executorService.submit(authTask);
    }

    @FXML
    void onShowRegister(ActionEvent event) {
        clearMessage();
        if (stage != null) {
            stage.setTitle("Create New User Account");
        }
        navigationService.navigateTo("/ca/senecacollege/application/wk_10_javafxandhibernate/register-view.fxml");
    }

    @Override
    public void setStage(Stage stage) {
        this.stage = stage;
    }

    private void setControlsDisabled(boolean disabled) {
        Platform.runLater(() -> {
            loginButton.setDisable(disabled);
            showRegisterButton.setDisable(disabled);
            usernameField.setDisable(disabled);
            passwordField.setDisable(disabled);
        });
    }

    private void setMessage(String text) {
        Platform.runLater(() -> messageLabel.setText(text));
    }

    private void clearMessage() {
        setMessage("");
    }
}
```

**🇰🇷 한글 해설**

이 예제에서 가장 중요한 부분이에요.

1. 입력 확인 후 `setControlsDisabled(true)`: 처리 중에는 버튼을 막아 두 번 클릭 방지.
2. `Task<Optional<User>>`의 `call()`에서 `userService.authenticate(...)`: BCrypt 비교와 DB 조회는 느려서 **백그라운드에서**.
3. `setOnSucceeded(e -> ...)`: 성공 결과는 `authTask.getValue()`. 이 핸들러는 **FX 스레드에서** 불려서 화면을 바꿔도 안전해요.
4. `setOnFailed(e -> ...)`: 예외는 `authTask.getException()`.
5. `executorService.submit(authTask)`: 스레드 풀에 맡기기. (`new Thread(task).start()`도 가능.)

`setMessage`, `setControlsDisabled`가 `Platform.runLater`를 쓰는 이유도 같아요: 어느 스레드에서 불려도 안전하게.

### 💻 Example: HelloApplication (shut down the executor)

```java
public class HelloApplication extends Application {

    private static final Logger logger = AppLogger.getLogger(HelloApplication.class);
    private Injector injector;
    private Stage primaryStage;
    private ExecutorService executor;

    @Override
    public void init() {
        AppLogger.init();
        injector = Guice.createInjector(new GuiceModule());
        // TODO: Retrieve ExecutorService from injector so stop() can shut it down gracefully
        executor = injector.getInstance(ExecutorService.class);
    }

    @Override
    public void start(Stage stage) {
        this.primaryStage = stage;

        Rectangle2D visualBounds = Screen.getPrimary().getVisualBounds();
        stage.setWidth(visualBounds.getWidth() * 0.90);
        stage.setHeight(visualBounds.getHeight() * 0.90);
        stage.centerOnScreen();

        INavigationService navigationService = injector.getInstance(INavigationService.class);
        navigationService.setStage(primaryStage);
        navigationService.navigateTo("/ca/senecacollege/application/wk_10_javafxandhibernate/login-view.fxml");

        stage.setTitle("Student Management System - Application Login");
        stage.show();
    }

    @Override
    public void stop() {
        logger.info("Application stopping...");
        try {
            if (executor != null) {
                executor.shutdown();
                if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                    executor.shutdownNow();
                }
            }
        } catch (InterruptedException e) {
            logger.log(Level.WARNING, "Interrupted during ExecutorService shutdown", e);
            if (executor != null) {
                executor.shutdownNow();
            }
            Thread.currentThread().interrupt();
        } finally {
            HibernateUtil.shutdown();
            AppLogger.shutdown();
            Platform.exit();
        }
    }

    public Injector getInjector() {
        return injector;
    }
}
```

**🇰🇷 한글 해설**

`stop()`에서 스레드 풀을 정리하는 정석 순서예요: `shutdown()`(새 작업 안 받음) → `awaitTermination(5초)` → 그래도 안 끝나면 `shutdownNow()`(강제 중단). 풀을 안 닫으면 창을 닫아도 **프로그램이 안 끝날 수** 있어요(스레드가 살아 있어서). 마지막에 Hibernate와 로거도 닫아요.


---

## 🧩 이번 주 토이 프로젝트: CafeOrder Week 11

주문 "결제" 버튼을 누르면 결제 처리(2초 `sleep`으로 흉내)를 **백그라운드 스레드**에서 하고, 그동안 화면은 멈추지 않게 해요. 끝나면 `Platform.runLater(() -> statusLabel.setText("Paid"))`로 화면을 바꿔요(JavaFX 화면은 FX 스레드에서만 바꿔야 해요). 주문 번호 카운터는 `synchronized` 메서드로 중복 번호가 안 나오게. (토이 가이드는 준비 중이에요.)

## ✅ 시험 대비 체크리스트 (Week 11)

- [ ] 스레드의 정의, 멀티스레딩의 장점, 스레드마다 가진 것(스택)과 공유하는 것(메모리)을 안다.
- [ ] extends Thread와 implements Runnable 두 방법으로 스레드를 만들고 시작할 수 있다.
- [ ] start()와 run() 직접 호출의 차이를 출력으로 설명할 수 있다.
- [ ] 생명주기 5단계와 isAlive() 값을 안다.
- [ ] 같은 스레드를 두 번 start하면 IllegalThreadStateException임을 안다.
- [ ] sleep과 join의 의미, InterruptedException 처리를 안다.
- [ ] newFixedThreadPool과 newCachedThreadPool의 차이, shutdown을 안다.
- [ ] race condition을 은행 예로 설명할 수 있다.
- [ ] synchronized 메서드, 블록, static synchronized가 각각 어떤 락을 쓰는지 안다.
- [ ] 데드락이 생기는 조건과 락 순서로 막는 법을 안다.
- [ ] wait, notify, notifyAll이 Object의 메서드이고 synchronized 안에서만 불러야 함을 안다.
- [ ] wait은 락을 놓고 sleep은 놓지 않음, wait은 while 안에서 써야 함을 안다.

## ✍️ 손으로 써 보기

1. 1부터 3까지 출력하는 작업을 Runnable 람다로 만들어 스레드 두 개로 실행하고, main은 두 스레드가 끝난 뒤 "done"을 출력하게 쓰세요.

<details><summary>1번 예시 답</summary>

```java
public static void main(String[] args) throws InterruptedException {
    Runnable task = () -> {
        for (int i = 1; i <= 3; i++)
            System.out.println(Thread.currentThread().getName() + ": " + i);
    };
    Thread a = new Thread(task);
    Thread b = new Thread(task);
    a.start();
    b.start();
    a.join();
    b.join();
    System.out.println("done");
}
```

</details>

2. 아래 `Counter`를 스레드 4개가 1000번씩 `increment()`했는데 4000이 안 나와요. 두 가지 고치는 방법을 쓰세요.

```java
class Counter {
    private int count = 0;
    void increment() { count++; }
    int get() { return count; }
}
```

<details><summary>2번 정답</summary>

(1) 메서드에 `synchronized void increment() { count++; }`
(2) 블록으로 `void increment() { synchronized (this) { count++; } }`
(참고로 `AtomicInteger`의 `incrementAndGet()`도 방법이에요.) 그리고 결과를 읽기 전에 네 스레드 모두 `join()` 해야 해요.

</details>

3. 다음 중 틀린 문장을 고르세요.
   - (a) `wait()`은 락을 놓고 기다린다.
   - (b) `sleep()`은 락을 쥔 채로 잔다.
   - (c) `notify()`는 synchronized 밖에서도 부를 수 있다.
   - (d) `wait()`은 Object 클래스의 메서드다.

<details><summary>3번 정답</summary>

(c). synchronized 밖에서 부르면 `IllegalMonitorStateException`.

</details>
