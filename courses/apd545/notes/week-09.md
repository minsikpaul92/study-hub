# Week 9. 파일 입출력: Stream, Text, Object, RandomAccessFile

> **읽는 법**: 📑 표시는 교수님 슬라이드의 핵심 문장(영어 원문 그대로 짧게 발췌)이고, 바로 아래 **🇰🇷 한글 해설**이 이어져요. ⌨️ 표시가 있는 코드는 IntelliJ에서 직접 쳐 보세요(JavaFX 없이 `main`만으로 돼요).
>
> 프로그램을 꺼도 데이터가 남게 하는 방법이에요. Week 6 FileChooser로 고른 파일에 실제로 쓰고 읽는 부분, Week 8 JDBC의 try-with-resources, Week 13 소켓 스트림과 이어져요.

## 0. 이번 주 한눈에 보기

| 개념 | 한 줄 정리 | 시험에 나오는 모양 |
| --- | --- | --- |
| Stream 4대 뿌리 | InputStream, OutputStream(바이트) / Reader, Writer(문자) | 공통 부모 Stream 클래스는 **없음** |
| 표준 스트림 | `System.in`, `System.out`, `System.err` | in은 BufferedInputStream, out은 PrintStream |
| FileOutputStream | 바이트 쓰기. `(name, true)`면 **이어쓰기** | 기본은 덮어쓰기 |
| DataOutput/InputStream | 기본형, `writeUTF` 통째로. **쓴 순서대로 읽기** | 바이너리 |
| PrintWriter / BufferedReader | 텍스트 줄 쓰기 / `readLine()` | 객체는 `toString()`으로 저장 |
| Buffered 스트림 | 블록 단위(기본 8192바이트), **다른 스트림에 감싸서**(chain) | `flush()` |
| try-with-resources | `AutoCloseable`이면 자동 `close()` | 여러 개 `;`로 |
| Byte vs Character | 8비트 raw vs 16비트 char, Unicode 처리 | 바이너리가 더 효율적 |
| Serialization | `implements Serializable`(marker), `writeObject`/`readObject` | 캐스팅, ClassNotFoundException |
| 저장 안 됨 | **static**, **transient** 필드 | 역직렬화 때 생성자 **안 불림** |
| RandomAccessFile | `"r"`/`"rw"`, `seek(pos)`, `getFilePointer()` | readInt 후 포인터 +4 |

**함정 모음**

- `new FileOutputStream("a.dat")`는 기존 내용을 **지운다**. 이어 쓰려면 두 번째 인자 `true`.
- `close()`(또는 `flush()`)를 안 하면 버퍼에 남은 데이터가 **파일에 안 써질 수** 있다.
- 파일 열기는 `FileNotFoundException`, 읽기/쓰기는 `IOException`. 앞의 것이 뒤의 것의 **자식**이라 catch 순서는 FileNotFound가 먼저.
- `readObject()`는 `Object`를 반환 → **캐스팅** 필요, 그리고 `ClassNotFoundException`도 처리.
- 객체 안의 다른 객체 필드도 **전부 Serializable**이어야 한다. 아니면 `NotSerializableException`.
- 슬라이드에 "역직렬화하려면 인자 없는 생성자가 있어야 한다"는 문장이 있는데, 아래 해설처럼 **Serializable 클래스 자신은 필요 없다**(직접 돌려서 확인).


**⌨️ IntelliJ에서 직접 쳐 볼 것 (이 순서대로)**

어디 칸을 누르면 그 코드로 바로 가요. 코드 위에도 ⌨️ 표시가 있어요.

| # | 어디 | 무엇을 |
| --- | --- | --- |
| 1 | [Writing binary data: FileOutputStream](#practice-1) | myFile.dat에 HELLO!를 바이트로 쓰고, FileInputStream으로 읽어 숫자 72 69 76 76 79 33이 나오는지 확인 |
| 2 | [Writing text: PrintWriter](#practice-2) | PrintWriter로 이름, 계좌번호, 잔액을 세 줄로 저장하고 BufferedReader로 다시 읽어 출력 |
| 3 | [try-with-resources (Java 7)](#practice-3) | 파일 복사 프로그램을 try-with-resources로 쓰기 (입력, 출력 스트림 두 개) |
| 4 | [De-Serialization](#practice-4) | BankAccount를 Serializable로 만들어 writeObject로 저장하고 readObject로 다시 읽기 (transient 필드가 null로 돌아오는지도 확인) |
| 5 | [RandomAccessFile](#practice-5) | int 5개를 쓰고 seek(8)로 세 번째 int를 읽어 20, 포인터 12, 길이 20인지 확인 |
| 6 | [Example: FileStudentRepository (CSV with BufferedReader and BufferedWriter)](#practice-6) | loadStudents와 saveStudents를 직접 쳐서 readLine 반복문, split, newLine, try-with-resources 익히기 |
| 7 | [Example: JsonStudentRepository (Jackson ObjectMapper)](#practice-7) | ObjectMapper로 writeValue, readValue + TypeReference 쳐 보기 (pom에 jackson-databind 추가) |
| 8 | [Example: AppModule (@Named bindings)](#practice-8) | 같은 인터페이스를 csv, json 두 이름으로 bind하고 StudentService 생성자에서 @Named로 받기 |

나머지 👀 표시는 읽고 이해만 하면 돼요. 같은 개념을 위 예제에서 이미 타이핑해요.



## 목차

- 1. 📑 강의 슬라이드: Week 9 · Segment 1. IO Basics: Files and Streams
- 2. 📑 강의 슬라이드: Week 9 · Segment 2. Reading and Writing Whole Objects
- 3. 💻 교수님 샘플 코드: Week 9 샘플 코드: WK_9_ReadAndWriteJSON (CSV + JSON 저장, Guice @Named)
- 4. 💻 교수님 샘플 코드: Week 9 샘플 코드: WK_9_readwrite_DI_repo_XML (CSV + XML 저장, JAXB)
- 🧩 이번 주 토이 프로젝트: CafeOrder Week 9
- ✅ 시험 대비 체크리스트 (Week 9)
- ✍️ 손으로 써 보기


---

## 1. 📑 강의 슬라이드: Week 9 · Segment 1. IO Basics: Files and Streams

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

파일에 **바이트**로, **글자**로 쓰고 읽는 법과, 스트림을 감싸서(chain) 기능을 더하는 Java IO의 구조를 봐요.

**이 챕터 구성**

- 👀 **Outcomes**: 목표: IO 클래스 구조 보기, 스트림 만들고 쓰기, Byte / Character / Buffered 스트림 차이, 파일 IO 프로그램 작성.
- 👀 **Files and Streams**: 파일은 전원이 꺼져도 남는 저장소예요. 규칙: 열고 → 읽기/쓰기 → 반드시 닫기.
- 👀 **Streams**: 스트림은 파일만이 아니라 네트워크, 다른 프로그램, 키보드/콘솔에도 똑같이 써요.
- 👀 **Buffers**: 디스크 접근은 메모리 작업보다 엄청 느려요. 그래서 버퍼(임시 바구니)에 모았다가 한 번에 보내요.
- ⌨️ **[Writing binary data: FileOutputStream](#practice-1)**:  (⌨️ myFile.dat에 HELLO!를 바이트로 쓰고, FileInputStream으로 읽어 숫자 72 69 76 76 79 33이 나오는지 확인)
- 👀 **DataOutputStream**: int 7293901을 바이트 하나씩 쪼개 쓰는 건 고생이죠.
- 👀 **Reading binary data: FileInputStream**: `read()`는 한 바이트를 int로 돌려주고, 파일 끝이면 -1.
- ⌨️ **[Writing text: PrintWriter](#practice-2)**:  (⌨️ PrintWriter로 이름, 계좌번호, 잔액을 세 줄로 저장하고 BufferedReader로 다시 읽어 출력)
- 👀 **Reading text: BufferedReader and Scanner**: 텍스트로 저장한 건 문자열로만 돌아와요. 숫자는 `Integer.parseInt`, `Float.parseFloat`로 다시 바꾸고, 객체는 생성자로 다시 조립해야 해요.
- 👀 **Buffering and Chained Streams**: `read()` 한 번 = OS 호출 한 번이라 느려요.
- 👀 **Stream IO Operations**: 모든 IO의 3단계: 열기 → 읽기/쓰기 → 닫기.
- 👀 **Standard Template**: Java 7 이전 방식: `finally`에서 닫기.
- ⌨️ **[try-with-resources (Java 7)](#practice-3)**:  (⌨️ 파일 복사 프로그램을 try-with-resources로 쓰기 (입력, 출력 스트림 두 개))
- 👀 **Byte Stream vs Character Stream**: Byte: 1바이트씩, 그림, 소리, `.dat` 같은 raw 데이터.

</div>

> 원문 출처: APD545 Week 9 · Segment 1 "Java Files and Streams" 강의 슬라이드 (Mahboob Ali, Seneca) 핵심 문장 발췌

### 📑 Outcomes

> Examine Input/Output classes in java. Create and use I/O streams. Differences between **Byte, Character and Buffered** Streams. Designing and developing File I/O programs.

**🇰🇷 한글 해설**

목표: IO 클래스 구조 보기, 스트림 만들고 쓰기, **Byte / Character / Buffered** 스트림 차이, 파일 IO 프로그램 작성.

### 📑 Files and Streams

> To use a file, it must be first **opened**. When done with a file, it **MUST be closed**. The contents of a file is ultimately reduced to a set of numbers from 0 to 255 called bytes. In JAVA, files are represented as **Stream** objects. The information that is put into a stream comes out **in the same order**.

**🇰🇷 한글 해설**

파일은 전원이 꺼져도 남는 저장소예요. 규칙: **열고 → 읽기/쓰기 → 반드시 닫기**. 파일의 내용은 결국 0~255 숫자(바이트)의 나열이고, Java에서는 이걸 **Stream**(흐름) 객체로 다뤄요. 넣은 순서 그대로 나와요(수도관처럼).

### 📑 Streams

> Streams provide a way to send or receive information to and from files, networks, different programs, and any I/O devices. When a JAVA program starts, 3 streams are automatically created: `System.in`, `System.out`, `System.err`.
>
> JAVA contains **four** main stream-related hierarchies: **InputStream, OutputStream** (binary bytes) and **Reader, Writer** (text). There is no common Stream class; these 4 abstract classes are the roots.

**🇰🇷 한글 해설**

스트림은 파일만이 아니라 **네트워크, 다른 프로그램, 키보드/콘솔**에도 똑같이 써요. 그래서 Week 13 소켓도 `getInputStream()`으로 같은 방식이에요.

4대 뿌리(추상 클래스):

| | 읽기 | 쓰기 |
| --- | --- | --- |
| 바이트(binary) | `InputStream` | `OutputStream` |
| 문자(text) | `Reader` | `Writer` |

이름 끝을 보면 종류를 알 수 있어요: `...Stream`은 바이트, `...Reader/Writer`는 문자.

### 📑 Buffers

> I/O is a bottleneck. Buffered output allows data to be collected before it is actually sent; only when the buffer gets full does the data actually get sent. `flush()` empties the buffer immediately.
>
> `System.in` is a `java.io.BufferedInputStream`, `System.out` is a `java.io.PrintStream`.

**🇰🇷 한글 해설**

디스크 접근은 메모리 작업보다 **엄청 느려요**. 그래서 버퍼(임시 바구니)에 모았다가 한 번에 보내요. 택배를 하나씩 보내지 않고 상자에 모아 보내는 것. `flush()` = 상자가 안 찼어도 지금 보내기.

`System.out`이 `PrintStream`이라는 것도 기억: 우리가 매일 쓰는 `println`이 사실 스트림이에요.

### 📑 Writing binary data: FileOutputStream

> `new FileOutputStream(String fileName)` overwrites an existing file. `new FileOutputStream(String fileName, boolean append)`: if append = true the new data is appended to the end.


<p class="typeit" id="practice-1">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: myFile.dat에 HELLO!를 바이트로 쓰고, FileInputStream으로 읽어 숫자 72 69 76 76 79 33이 나오는지 확인</p>

```java
try {
    FileOutputStream out = new FileOutputStream("myFile.dat");
    out.write('H');
    out.write(69);
    out.write(76);
    out.write('L');
    out.write('O');
    out.write('!');
    out.close();
} catch (FileNotFoundException e) {
    System.out.println("Error: Cannot open file for writing");
} catch (IOException e) {
    System.out.println("Error: Cannot write to file");
}
```

> Two exceptions may occur: opening a file may generate **FileNotFoundException**; reading or writing may generate **IOException**. In a path string use two backslashes: `"F:\\My Documents\\myFile.dat"`.

**🇰🇷 한글 해설**

`write(int)`는 **한 바이트**(0~255)를 써요. `'H'`(문자)도 숫자 72라서 들어가요. 그래서 파일에는 `HELLO!`가 들어가요(69=E, 76=L).

예외 두 개: 파일을 못 열면 `FileNotFoundException`, 쓰다가 문제면 `IOException`. FileNotFound가 IOException의 **자식**이라 catch는 **자식 먼저** 써야 해요(반대면 컴파일 에러: unreachable).

윈도우 경로의 `\`는 문자열에서 특수문자라 `\\` 두 번. 맥/리눅스는 `/`.

### 📑 DataOutputStream

> A "wrapper" around the FileOutputStream that writes whole primitives and Strings: `writeInt, writeDouble, writeBoolean, writeChar, writeUTF(String)`, ... The output is in binary format.

**🇰🇷 한글 해설**

int 7293901을 바이트 하나씩 쪼개 쓰는 건 고생이죠. `DataOutputStream`이 FileOutputStream을 **감싸서** `writeInt`, `writeDouble`, `writeUTF`를 제공해요. 이게 **데코레이터**(wrapper) 패턴이에요(Week 12와 연결).

읽을 때는 `DataInputStream`으로 **쓴 순서 그대로** `readInt`, `readUTF`, `readDouble`. 순서가 틀리면 엉뚱한 값이 나와요. 예: `writeInt(7)`, `writeUTF("Hi")`, `writeDouble(1.5)` → 파일 크기 16바이트(int 4 + UTF 길이 2 + 글자 2 + double 8). (직접 돌려 확인했어요.)

### 📑 Reading binary data: FileInputStream

```java
FileInputStream in = new FileInputStream("myFile.dat");
while (in.available() > 0)
    System.out.print(in.read() + " ");
in.close();
```

> `read()` reads a single byte. `available()` returns the number of bytes available to be read.

**🇰🇷 한글 해설**

`read()`는 한 바이트를 int로 돌려주고, 파일 끝이면 **-1**. `available()`은 남은 바이트 수. 출력: `72 69 76 76 79 33`.

보통은 `while ((b = in.read()) != -1)` 패턴도 많이 써요.

### 📑 Writing text: PrintWriter

> When objects are written to the text file, the **toString()** method is called. PrintWriter behaves just like the System.out console.


<p class="typeit" id="practice-2">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: PrintWriter로 이름, 계좌번호, 잔액을 세 줄로 저장하고 BufferedReader로 다시 읽어 출력</p>

```java
PrintWriter out = new PrintWriter(new FileWriter("myAccount2.dat"));
out.println(aBankAccount.getOwner());
out.println(aBankAccount.getAccountNumber());
out.println(aBankAccount.getBalance());
out.close();
```

**🇰🇷 한글 해설**

`PrintWriter`는 파일용 `System.out`이에요. `println(객체)`를 하면 그 객체의 **`toString()`** 결과가 저장돼요.

`new PrintWriter(new FileWriter("x.dat"))`: FileWriter(문자 단위 파일 쓰기)를 PrintWriter(println 기능)로 감쌈. 텍스트 파일이라 메모장으로 열면 사람이 읽을 수 있어요(바이너리와 차이).

### 📑 Reading text: BufferedReader and Scanner

> We can only read in characters and lines of text from a text file, but NOT general objects.

```java
BufferedReader in = new BufferedReader(new FileReader("myAccount2.dat"));
String name = in.readLine();
int acc = Integer.parseInt(in.readLine());
float bal = Float.parseFloat(in.readLine());
in.close();

Scanner sc = new Scanner(new FileReader("myAccount2.dat"));
String name2 = sc.nextLine();
int acc2 = sc.nextInt();
float bal2 = sc.nextFloat();
sc.close();
```

**🇰🇷 한글 해설**

텍스트로 저장한 건 **문자열**로만 돌아와요. 숫자는 `Integer.parseInt`, `Float.parseFloat`로 다시 바꾸고, 객체는 생성자로 **다시 조립**해야 해요.

`Scanner`를 쓰면 `nextInt()`, `nextFloat()`로 바로 숫자. 주의: `nextInt()` 뒤에 `nextLine()`을 부르면 남은 줄바꿈만 읽어서 빈 문자열이 나오는 유명한 함정이 있어요.

### 📑 Buffering and Chained Streams

> read()/write() of a single byte is inefficient; each call is handled by the OS. Buffering reads/writes a **block** of bytes into a memory buffer (byte array, default **8192** bytes). A buffered stream only provides buffering; it works **chained** with another stream.

```java
BufferedInputStream in = new BufferedInputStream(new FileInputStream("big.dat"));
```

**🇰🇷 한글 해설**

`read()` 한 번 = OS 호출 한 번이라 느려요. Buffered 스트림은 **8192바이트**씩 미리 읽어 두고 메모리에서 꺼내 줘요.

**Chained streams**: Buffered는 버퍼링만 하고 파일은 몰라요. 그래서 파일 스트림을 **감싸서** 써요.

```
new DataInputStream( new BufferedInputStream( new FileInputStream("a.dat") ) )
   기본형 읽기             버퍼링                 실제 파일
```

### 📑 Stream IO Operations

> 1. Open stream 2. Read/Write 3. Close stream

**🇰🇷 한글 해설**

모든 IO의 3단계: **열기 → 읽기/쓰기 → 닫기**. 닫기를 잊으면 파일이 잠기거나(OS 파일 핸들), 쓰기 내용이 버퍼에 남아 사라질 수 있어요.

### 📑 Standard Template

```java
FileInputStream in = null;
try {
    in = new FileInputStream(filename);
    // read data
} catch (FileNotFoundException e) {
    // ...
} finally {
    try { if (in != null) in.close(); } catch (IOException e) { }
}
```

**🇰🇷 한글 해설**

Java 7 이전 방식: `finally`에서 닫기. 중간에 예외가 나도 `finally`는 항상 실행되니까요. `in`이 null일 수 있어서(열기부터 실패) `if (in != null)` 검사, `close()`도 예외를 던질 수 있어서 try-catch가 또 필요해요. 복잡하죠. 그래서 다음 문법이 나왔어요.

참고: 원래 슬라이드는 `if(n != null)`로 오타가 있어요. `in`이 맞아요.

### 📑 try-with-resources (Java 7)

> Works with `java.lang.AutoCloseable`. The stream is closed automatically.


<p class="typeit" id="practice-3">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: 파일 복사 프로그램을 try-with-resources로 쓰기 (입력, 출력 스트림 두 개)</p>

```java
try (FileInputStream in = new FileInputStream(src);
     FileOutputStream out = new FileOutputStream(dst)) {
    // read and write
} catch (FileNotFoundException e) {
    // ...
} catch (IOException e) {
    // ...
}
```

**🇰🇷 한글 해설**

`try ( 자원 선언 ) { ... }`: 블록이 끝나면(예외가 나도) **자동으로 `close()`**. 조건: 자원이 **`AutoCloseable`**을 구현해야 해요(Week 2의 "Common Interfaces"). 여러 개는 `;`로 구분하고, **선언 반대 순서**로 닫혀요.

Week 8 JDBC의 `Connection`, `PreparedStatement`, `ResultSet`도 이렇게 닫았죠.

### 📑 Byte Stream vs Character Stream

> | Byte Stream | Character Stream |
> | --- | --- |
> | "Raw Data", byte by byte (8 bits) | "Character Data", char by char (16 bits) |
> | coder converts bytes to characters | no worries for the coder |
> | does not always handle Unicode correctly | handles Unicode appropriately |
>
> Binary I/O does not involve encoding or decoding and is **more efficient** than text I/O.

**🇰🇷 한글 해설**

- Byte: 1바이트씩, 그림, 소리, `.dat` 같은 **raw 데이터**. 글자로 바꾸는 건 내 책임.
- Character: Java `char`(2바이트)씩, **Unicode(한글 등)**를 알아서 인코딩.

어느 게 더 효율적? **바이너리**(인코딩, 디코딩 과정이 없어서). 시험 단골 질문이에요.


---

## 2. 📑 강의 슬라이드: Week 9 · Segment 2. Reading and Writing Whole Objects

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

객체를 필드별로 쪼개지 않고 **통째로** 저장하는 **직렬화(Serialization)**와, 파일 중간을 바로 읽고 쓰는 **RandomAccessFile**이에요.

**이 챕터 구성**

- 👀 **ObjectOutputStream**: `writeObject(obj)` 한 줄로 객체 저장.
- 👀 **Serialization**: 직렬화 = 객체를 바이트 줄로 펼치기. 조건: `implements Serializable`.
- ⌨️ **[De-Serialization](#practice-4)**:  (⌨️ BankAccount를 Serializable로 만들어 writeObject로 저장하고 readObject로 다시 읽기 (transient 필드가 null로 돌아오는지도 확인))
- 👀 **Danger: class changes**: 저장된 바이트에는 클래스 이름, 필드 이름과 타입이 들어 있어요.
- 👀 **transient and custom serialization**: `transient` = "이 필드는 저장하지 마".
- 👀 **Serialization rules**: 부모가 Serializable이면 자식도 자동으로 Serializable.
- ⌨️ **[RandomAccessFile](#practice-5)**:  (⌨️ int 5개를 쓰고 seek(8)로 세 번째 int를 읽어 20, 포인터 12, 길이 20인지 확인)

</div>

> 원문 출처: APD545 Week 9 · Segment 2 "Java Files and Streams: Object Writing" 강의 슬라이드 (Mahboob Ali, Seneca) 핵심 문장 발췌

### 📑 ObjectOutputStream

> Save or load entire JAVA objects with one method call, instead of breaking apart the object into its attributes. ObjectOutputStream is a **wrapper** around the FileOutputStream.

```java
BankAccount aBankAccount = new BankAccount("Rob Banks");
aBankAccount.deposit(100);
ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream("myAcc.dat"));
out.writeObject(aBankAccount);
out.close();
```

**🇰🇷 한글 해설**

`writeObject(obj)` 한 줄로 객체 저장. 역시 FileOutputStream을 **감싸는** 구조예요(객체 → 바이트는 ObjectOutputStream, 바이트 → 파일은 FileOutputStream).

### 📑 Serialization

> **Serialization** is the process of breaking down an object into bytes. The object must implement **java.io.Serializable**. This interface does not have any methods; it acts as a **"flag"** that indicates your permission for this object to be serialized.

```java
public class BankAccount implements java.io.Serializable { ... }
```

> All of the "pieces" of the object must also be serializable. If BankAccount has a `Customer owner`, then Customer must be Serializable too. Think of a meat grinder: marbles in the meat cannot come out through the grinder.

**🇰🇷 한글 해설**

**직렬화** = 객체를 바이트 줄로 펼치기. 조건: `implements Serializable`.

`Serializable`은 메서드가 **하나도 없는 marker interface**예요(Week 4 EventListener와 같은 종류). "직렬화해도 된다"는 **허락 표시**예요. 보안상 아무 객체나 파일이나 네트워크로 나가지 못하게 막는 거죠.

**고기 분쇄기 비유**: 객체 안에 Serializable이 아닌 필드 객체(구슬)가 있으면 갈 수 없어요 → `NotSerializableException`. 그래서 `Customer owner`가 있으면 Customer도 Serializable이어야 해요. `String`, `ArrayList` 같은 표준 클래스는 대부분 이미 Serializable.

### 📑 De-Serialization


<p class="typeit" id="practice-4">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: BankAccount를 Serializable로 만들어 writeObject로 저장하고 readObject로 다시 읽기 (transient 필드가 null로 돌아오는지도 확인)</p>

```java
try {
    ObjectInputStream in = new ObjectInputStream(new FileInputStream("myAcc.dat"));
    BankAccount aBankAccount = (BankAccount) in.readObject();
    System.out.println(aBankAccount);
    in.close();
} catch (ClassNotFoundException e) {
    System.out.println("Error: Object's class does not match");
} catch (FileNotFoundException e) {
    System.out.println("Error: Cannot open file");
} catch (IOException e) {
    System.out.println("Error: Cannot read from file");
}
```

> Once read in, the object must be **type-casted**. A **ClassNotFoundException** may be generated.

**🇰🇷 한글 해설**

읽기: `(BankAccount) in.readObject()`. 반환형이 `Object`라 **캐스팅**, 그리고 저장된 클래스를 찾지 못하면 **`ClassNotFoundException`**(checked라 꼭 처리).

슬라이드에는 "역직렬화하려면 객체에 **인자 없는 생성자**가 있어야 하고 없으면 IOException"이라는 문장이 있어요. 하지만 같은 강의 뒤쪽 규칙 4번("Constructor of object is never called")과 맞지 않고, 실제로 인자 없는 생성자가 **없는** Serializable 클래스도 잘 읽혀요(직접 돌려서 확인, 생성자 출력도 저장할 때 한 번만 찍혀요). 정확한 규칙은: **Serializable이 아닌 첫 번째 부모 클래스**에 인자 없는 생성자가 있어야 한다(보통 `Object`라서 신경 쓸 일이 없음). 시험에서 이 문장이 나오면 슬라이드 표현과 실제 규칙이 다르다는 것만 기억해 두세요.

### 📑 Danger: class changes

> The saved binary format depends on the class name, attribute types and names. If you change the class definition after it has been saved, it may not be able to be read back in again.

**🇰🇷 한글 해설**

저장된 바이트에는 클래스 이름, 필드 이름과 타입이 들어 있어요. 저장 후 클래스를 고치면(필드 타입 변경, 삭제 등) 옛 파일을 못 읽을 수 있어요(`InvalidClassException`). 그래서 실무에서는 `private static final long serialVersionUID = 1L;`을 직접 적어 버전을 관리해요.

### 📑 transient and custom serialization

> Declare any attribute as **transient** (it will not be serialized): `private transient String password;`. You can write `writeObject(ObjectOutputStream)` and `readObject(ObjectInputStream)` to override the default; `defaultWriteObject()` / `defaultReadObject()` do the default behavior.

```java
private void writeObject(ObjectOutputStream out) throws IOException {
    out.defaultWriteObject();
    out.writeObject(encrypt(password));
}

private void readObject(ObjectInputStream in) throws IOException, ClassNotFoundException {
    in.defaultReadObject();
    password = decrypt((String) in.readObject());
}
```

**🇰🇷 한글 해설**

`transient` = "이 필드는 저장하지 마". 비밀번호, 캐시, 소켓처럼 저장하면 안 되거나 못 하는 것. 읽어 오면 **기본값**(객체는 null, 숫자는 0)이에요.

직접 제어하고 싶으면 클래스 안에 `private void writeObject(ObjectOutputStream)`, `private void readObject(ObjectInputStream)`를 만들어요. Java가 **알아서 불러 줘요**(우리가 부르지 않음, Week 7 IoC의 callback). 안에서 `defaultWriteObject()`로 기본 저장을 먼저 하고, 암호화한 값을 추가로 써요. 슬라이드는 `public`으로 썼지만 Java 규칙상 **private**이어야 이렇게 자동 호출돼요.

### 📑 Serialization rules

> 1. If a parent class has implemented Serializable then child class doesn't need to implement it, but vice-versa is not true.
> 2. Only non-static data members are saved.
> 3. **Static** data members and **transient** data members are **not saved**.
> 4. **Constructor of object is never called** when an object is de-serialized.
> 5. Associated objects must be implementing Serializable.

**🇰🇷 한글 해설**

다섯 개 규칙(시험용):

1. 부모가 Serializable이면 자식도 자동으로 Serializable. 반대는 아님.
2~3. **static**(클래스 공용 값)과 **transient**는 저장 안 됨. 예: 저장 후 static 값을 9로 바꾸고 읽으면 9가 보여요(파일에서 온 게 아니니까).
4. 역직렬화 때 생성자 **안 불림**. 필드는 파일에서 바로 채워져요.
5. 안에 들어 있는 객체도 Serializable이어야 함.

내가 돌린 예: `owner="Rob"`, `balance=100`, `transient pw="secret"`, `static count` → 읽은 결과 `Rob 100.0 null 9`.

### 📑 RandomAccessFile

> All streams so far are read-only or write-only, sequential. **RandomAccessFile** allows a file to be read from and written to at random locations. The **file pointer** is where the next read or write occurs; `readInt()` moves it 4 bytes ahead.


<p class="typeit" id="practice-5">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: int 5개를 쓰고 seek(8)로 세 번째 int를 읽어 20, 포인터 12, 길이 20인지 확인</p>

```java
RandomAccessFile raf = new RandomAccessFile("test.dat", "rw");   // "r" = read only
for (int k = 0; k < 5; k++) raf.writeInt(k * 10);
raf.seek(8);                         // jump to byte 8 (the 3rd int)
int v = raf.readInt();               // 20
long pos = raf.getFilePointer();     // 12
long len = raf.length();             // 20
raf.close();
```

**🇰🇷 한글 해설**

지금까지 스트림은 **처음부터 순서대로**(sequential)만. 중간 하나를 고치려면 파일을 새로 써야 했어요. RandomAccessFile은 **파일 포인터**를 원하는 위치로 옮겨(`seek`) 바로 읽고 써요. 동영상 탐색 바처럼요.

- 모드: `"r"` 읽기 전용, `"rw"` 읽기+쓰기
- `writeInt` 5번 → 20바이트. `seek(8)` → 세 번째 int(0, 10, **20**) 위치. `readInt()` 후 포인터는 **12**.
- 고정 크기 레코드(예: int 하나 = 4바이트)라면 n번째 레코드 위치 = `n * 레코드크기`. 그래서 바로 점프할 수 있어요.


---

## 3. 💻 교수님 샘플 코드: Week 9 샘플 코드: WK_9_ReadAndWriteJSON (CSV + JSON 저장, Guice @Named)

<div class="sum" data-kind="type">

**🧭 먼저 한국어로** · ⌨️ IntelliJ에서 직접 쳐 보기

교수님이 수업 시간에 만든 **Week 9 메인 예제**예요. 학생 목록(TableView)을 **CSV**(BufferedReader/BufferedWriter, 슬라이드의 텍스트 스트림)와 **JSON**(Jackson 라이브러리) 두 형식으로 저장하고 불러와요. 저장 방식이 두 개라서 Guice의 **`@Named`**로 같은 인터페이스의 구현 두 개를 구분해요. Quiz(Week 9)에서 슬라이드 + 이 코드가 같이 나올 수 있으니 꼭 쳐 보세요.

**이 챕터 구성**

- 👀 **Project Structure**: Week 7 Player 예제와 같은 계층 구조예요: `models`(Student) → `repositories`(파일 읽고 쓰기) → `services`(검증 + 저장소 고르기) → `controllers`(화면).
- ⌨️ **Example: Student model**: 평범한 POJO예요(필드 3개 + getter/setter).
- ⌨️ **Example: IStudentRepository**: "저장소는 이 두 가지를 할 수 있어야 한다"는 계약이에요.
- ⌨️ **[Example: FileStudentRepository (CSV with BufferedReader and BufferedWriter)](#practice-6)**:  (⌨️ loadStudents와 saveStudents를 직접 쳐서 readLine 반복문, split, newLine, try-with-resources 익히기)
- ⌨️ **[Example: JsonStudentRepository (Jackson ObjectMapper)](#practice-7)**:  (⌨️ ObjectMapper로 writeValue, readValue + TypeReference 쳐 보기 (pom에 jackson-databind 추가))
- ⌨️ **[Example: AppModule (@Named bindings)](#practice-8)**:  (⌨️ 같은 인터페이스를 csv, json 두 이름으로 bind하고 StudentService 생성자에서 @Named로 받기)
- ⌨️ **Example: StudentService (validation + two repositories)**: 생성자에 `@Named("csv")`, `@Named("json")` 저장소 두 개를 주입받아요.
- ⌨️ **Example: StudentController**: 화면 쪽이에요. 시험에 나올 만한 부분만 골라 볼게요.
- ⌨️ **Example: HelloApplication**: Week 7과 같은 시작 코드예요: `Guice.createInjector(new AppModule())` → FXMLLoader에 `setControllerFactory(injector::getInstance)` → Scene → show.
- ⌨️ **Example: module-info.java**: `requires com.fasterxml.jackson.databind;`: Jackson 사용.
- ⌨️ **Example: student-view.fxml (buttons)**: ⚠️ 교수님 코드의 작은 실수: JSON 프로젝트인데 버튼 글자가 "Save XML", "Load XML"이에요(`onAction`은 `#saveStudentJSON`, `#loadStudentJSON`).

</div>

> 원문 출처: APD545 Week 9 교수님 샘플 코드 WK_9_ReadAndWriteJSON (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략

### 💻 Project Structure

```text
src/main/java/ca/senecacollege/application/
  wk_9_readandwritejson/  HelloApplication.java, Launcher.java
  di/                     AppModule.java
  models/                 Student.java
  repositories/           IStudentRepository, FileStudentRepository (CSV), JsonStudentRepository (Jackson)
  services/               StudentService.java
  controllers/            StudentController.java
src/main/resources/.../student-view.fxml  (TableView + TextField 3개 + 버튼 7개)
pom.xml: javafx-controls, javafx-fxml 21.0.6, guice 7.0.0, jackson-databind 2.19.2
```

**🇰🇷 한글 해설**

Week 7 Player 예제와 같은 계층 구조예요: `models`(Student) → `repositories`(파일 읽고 쓰기) → `services`(검증 + 저장소 고르기) → `controllers`(화면). 이번 주 새로 들어온 건 **repositories 안의 파일 입출력**이에요.

pom.xml에 `jackson-databind`가 추가됐어요. JSON을 직접 문자열로 만들지 않고 라이브러리에 맡기는 거예요.

### 💻 Example: Student model

```java

public class Student {
    private String id;
    private String name;
    private int age;

    public Student() {
    }

    public Student(String id, String name, int age) {
        this.id = id;
        this.name = name;
        this.age = age;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }
}
```

**🇰🇷 한글 해설**

평범한 POJO예요(필드 3개 + getter/setter). 중요한 점 두 가지:

- **인자 없는 생성자 `Student()`**가 있어요. Jackson이 JSON을 읽을 때 빈 객체를 먼저 `new Student()`로 만들고 `setId`, `setName`, `setAge`로 값을 채우거든요. 없으면 읽기에서 에러가 나요.
- `Serializable`이 **아니에요**. JSON, CSV는 사람이 읽는 **텍스트** 저장이라 Java 직렬화(ObjectOutputStream)와 상관없어요. 슬라이드 Segment 2와 비교 포인트예요.

### 💻 Example: IStudentRepository

```java



public interface IStudentRepository {

    List<Student> loadStudents(File file) throws Exception;
    void saveStudents(File file, List<Student> students) throws Exception;
}
```

**🇰🇷 한글 해설**

"저장소는 이 두 가지를 할 수 있어야 한다"는 **계약**이에요. 파라미터가 `File`이라서 어떤 파일에 저장할지는 바깥(컨트롤러의 FileChooser)이 정해요.

`throws Exception`: 구현마다 던지는 예외가 달라서(CSV는 IOException, JSON은 Jackson 예외) 가장 넓게 적었어요. 그래서 부르는 쪽은 `try/catch (Exception e)`로 받아요.

### 💻 Example: FileStudentRepository (CSV with BufferedReader and BufferedWriter)


<p class="typeit" id="practice-6">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: loadStudents와 saveStudents를 직접 쳐서 readLine 반복문, split, newLine, try-with-resources 익히기</p>

```java



public class FileStudentRepository implements IStudentRepository {

    @Override
    public List<Student> loadStudents(File file) {
        List<Student> students = new ArrayList<>();
        if(file == null) {return students;}

        try(BufferedReader br = new BufferedReader(new FileReader(file))) {
            String line;
            while((line = br.readLine())!= null){
                //Split the comma-separated values
                String[] split = line.split(",");
                if(split.length == 3){
                    students.add(new Student(split[0],split[1],Integer.parseInt(split[2])));
                }
            }
        }catch(IOException ex){ex.printStackTrace();}

        return students;
    }

    @Override
    public void saveStudents(File file, List<Student> students) {
        if(file == null) {return;}

        try(BufferedWriter bw = new BufferedWriter(new FileWriter(file))){

            for(Student s : students){
                //Manually construct the csv like format
                bw.write(s.getId()+","+s.getName()+","+s.getAge());
                bw.newLine();
            }
        }catch(IOException ex){ex.printStackTrace();}
    }
}
```

**🇰🇷 한글 해설**

슬라이드 Segment 1의 텍스트 스트림이 그대로 나와요.

**읽기 (`loadStudents`)**
- `new BufferedReader(new FileReader(file))`: FileReader(문자 스트림)를 BufferedReader로 **감싸기(chain)**. 슬라이드의 "Buffering and Chained Streams".
- `while ((line = br.readLine()) != null)`: 한 줄씩. 파일 끝이면 `readLine()`이 **null**. 시험 단골 반복문 모양이에요.
- `line.split(",")` → `"S1,Ann,20"`이 `["S1", "Ann", "20"]`. 나이는 문자열이라 `Integer.parseInt`.
- `if (split.length == 3)`: 칸 수가 안 맞는 줄은 건너뛰어 앱이 죽지 않게.

**쓰기 (`saveStudents`)**
- `new BufferedWriter(new FileWriter(file))`: 기본은 **덮어쓰기**. 이어쓰려면 `new FileWriter(file, true)`.
- `bw.write(...)` 후 `bw.newLine()`: 줄바꿈은 자동이 아니에요. (PrintWriter였다면 `println` 한 번.)

**둘 다 try-with-resources**라서 블록이 끝나면 자동으로 `close()` → 버퍼에 남은 내용도 파일로 나가요(flush). close를 안 하면 마지막 내용이 파일에 안 써질 수 있다는 슬라이드 함정과 연결돼요.

⚠️ 이 CSV는 이름에 쉼표가 들어가면(`"Kim, Ann"`) 칸이 4개로 쪼개져서 그 줄이 사라져요. 간단한 CSV의 한계예요.

### 💻 Example: JsonStudentRepository (Jackson ObjectMapper)


<p class="typeit" id="practice-7">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: ObjectMapper로 writeValue, readValue + TypeReference 쳐 보기 (pom에 jackson-databind 추가)</p>

```java



public class JsonStudentRepository implements IStudentRepository {
    //the core class in Jackson for reading/writting JSON
    private ObjectMapper mapper;
    public JsonStudentRepository() {
        mapper = new ObjectMapper();
        //Enable pretty printing so the JSON is readable in a text editor
        mapper.enable(SerializationFeature.INDENT_OUTPUT);
    }

    @Override
    public List<Student> loadStudents(File file) throws Exception{
        if(file == null || !file.exists()) {return new ArrayList<>();}

        return mapper.readValue(file, new TypeReference<List<Student>>() {});


    }

    @Override
    public void saveStudents(File file, List<Student> students) throws Exception {
        if(file== null) return;

        mapper.writeValue(file,students);
    }
}
```

**🇰🇷 한글 해설**

**Jackson**의 `ObjectMapper`가 객체 ↔ JSON 변환을 다 해 줘요. 한 줄씩 쓰는 CSV와 달리 **리스트 통째로** 저장하고 읽어요(직렬화와 비슷한 느낌, 하지만 결과는 사람이 읽을 수 있는 텍스트).

- `mapper.enable(SerializationFeature.INDENT_OUTPUT)`: 줄바꿈과 들여쓰기로 예쁘게(pretty print) 저장.
- `mapper.writeValue(file, students)`: 리스트 → `[ { "id": "S1", "name": "Ann", "age": 20 }, ... ]`. getter 이름(`getName` → `"name"`)으로 키를 정해요.
- `mapper.readValue(file, new TypeReference<List<Student>>() {})`: JSON → `List<Student>`.

**왜 `TypeReference`?** Java 제네릭은 실행할 때 타입 정보가 지워져요(type erasure). `List.class`만 주면 Jackson은 "무슨 List인지" 몰라서 `Student` 대신 `LinkedHashMap`으로 채워요. 끝의 `{}`는 **익명 클래스**를 만들어 `List<Student>`라는 타입 정보를 남기는 트릭이에요.

`file == null || !file.exists()`면 빈 리스트: 파일이 없어도 앱이 죽지 않게.

### 💻 Example: AppModule (@Named bindings)


<p class="typeit" id="practice-8">⌨️ <b>이 코드는 IntelliJ에서 직접 쳐 보세요</b>: 같은 인터페이스를 csv, json 두 이름으로 bind하고 StudentService 생성자에서 @Named로 받기</p>

```java


public class AppModule extends AbstractModule {
    @Override
    protected void configure() {

        bind(IStudentRepository.class)
                .annotatedWith(Names.named("csv"))
                .to(FileStudentRepository.class);

        bind(IStudentRepository.class)
                .annotatedWith(Names.named("json"))
                .to(JsonStudentRepository.class);
    }
}
```

**🇰🇷 한글 해설**

문제: 인터페이스 `IStudentRepository` 하나에 구현이 **두 개**(CSV, JSON). `bind(IStudentRepository.class).to(...)`를 두 번 쓰면 Guice가 어느 걸 줘야 할지 몰라 에러가 나요.

해결: **이름표 붙이기**. `.annotatedWith(Names.named("csv"))`, `.annotatedWith(Names.named("json"))`. 받는 쪽은 `@Named("csv")`로 어떤 이름표를 원하는지 말해요. 문자열이 정확히 같아야 해요(오타 나면 실행할 때 Guice 에러).

### 💻 Example: StudentService (validation + two repositories)

```java



public class StudentService {

    private IStudentRepository csvRepo;
    private IStudentRepository jsonRepo;

    @Inject
    public StudentService(@Named("csv")IStudentRepository csvRepo,
                          @Named("json")IStudentRepository jsonRepo) {
        this.csvRepo = csvRepo;
        this.jsonRepo = jsonRepo;
    }

    public void validateStudent(Student student) {
        if(student.getName() == null || student.getName().trim().isEmpty()){
            throw new IllegalArgumentException("Student name cannot be empty");
        }
        if(student.getAge() <16 || student.getAge() > 100){
            throw new IllegalArgumentException("Student age must be between 16 and 100");
        }
    }

    public void saveToCSV(File file, List<Student> students) throws Exception {
         csvRepo.saveStudents(file, students);
    }

    public List<Student> loadFromCSV(File file) throws Exception {
        return csvRepo.loadStudents(file);
    }

    public List<Student> loadFromJSON(File file) throws Exception {
        return jsonRepo.loadStudents(file);
    }

    public void saveToJSON(File file, List<Student> students) throws Exception {
        jsonRepo.saveStudents(file, students);
    }
}
```

**🇰🇷 한글 해설**

- 생성자에 `@Named("csv")`, `@Named("json")` 저장소 두 개를 주입받아요. 컨트롤러는 Service만 알고, 어떤 클래스가 파일을 쓰는지는 몰라요(Week 3, 5의 Service Layer).
- `validateStudent`: 이름이 비었거나 나이가 16~100 밖이면 **`IllegalArgumentException`**을 던져요. 검증 규칙을 컨트롤러가 아니라 서비스에 둔 이유: 화면이 바뀌어도 규칙은 그대로 재사용.
- 나머지 4개 메서드는 알맞은 저장소에 그대로 넘기기(위임).

### 💻 Example: StudentController

```java



public class StudentController {

    @FXML
    private TableColumn<Student, Integer> colAge;

    @FXML
    private TableColumn<Student, String> colId;

    @FXML
    private TableColumn<Student, String> colName;

    @FXML
    private TableView<Student> tableView;

    @FXML
    private TextField txtAge;

    @FXML
    private TextField txtId;

    @FXML
    private TextField txtName;

    private ObservableList<Student> studentList;
    private File currentFile;
    private final StudentService studentService;

    @Inject
    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @FXML
    public void initialize() {
        studentList =  FXCollections.observableArrayList();
        tableView.setItems(studentList);

        colId.setCellValueFactory(
                data->new javafx.beans.property.SimpleStringProperty
                        (data.getValue().getId()));
        colName.setCellValueFactory(
                data->new javafx.beans.property.SimpleStringProperty
                        (data.getValue().getName()));

        colAge.setCellValueFactory(
                data -> new javafx.beans.property.SimpleIntegerProperty(
                        data.getValue().getAge()).asObject());

        tableView.getSelectionModel().selectedItemProperty().addListener((obs, oldVal, newVal) -> {

            if(newVal != null) {
                txtId.setText(newVal.getId());
                txtName.setText(newVal.getName());
                txtAge.setText(String.valueOf(newVal.getAge()));
            }else {
                clearFields();
            }
        });
    }

    @FXML
    void addStudent(ActionEvent event) {
        try{
            Student s = new  Student(txtId.getText(),
                                        txtName.getText(),
                                        Integer.parseInt(txtAge.getText()));

            studentService.validateStudent(s);
            studentList.add(s);
            clearFields();
            tableView.refresh();
        }catch (NumberFormatException e){showError("Age must be a valid Number");}
        catch (IllegalArgumentException e) {showError(e.getMessage());}

    }

    @FXML
    void deleteStudent(ActionEvent event) {

        Student selected = tableView.getSelectionModel().getSelectedItem();
        if(selected!=null){
            studentList.remove(selected);
        }
    }

    @FXML
    void loadStudentJSON(ActionEvent event) {
        try{
            File file = chooseFile("Open Student File (JSON)","*.json");
            if(file!=null){

                studentList.setAll(studentService.loadFromJSON(file));
                clearFields();
            }
        }catch (Exception e){showError("Error Loading JSON: " + e.getMessage());}
    }

    @FXML
    void loadStudents(ActionEvent event) {
        try{
            File file = chooseFile("Open Student File (CSV)","*.csv");
            if(file!=null){
                currentFile = file;
                studentList.setAll(studentService.loadFromCSV(file));
                clearFields();
            }
        }catch (Exception e){showError("Error Loading CSV: " + e.getMessage());}
    }

    @FXML
    void saveStudentJSON(ActionEvent event) {
        try{
            File file = chooseSaveFile("Save Student JSON File (Json)","*.json","student.json");
            if(file!=null){
                studentService.saveToJSON(file,studentList);

            }
        }catch (Exception e){showError("Error Saving JSON: " + e.getMessage());}
    }

    @FXML
    void saveStudents(ActionEvent event) {
        try{
            if(currentFile == null) {
                currentFile = chooseSaveFile("Save Student CSV File (CSV)", "*.csv", "student.csv");
            }
            if(currentFile!=null){
                studentService.saveToCSV(currentFile,studentList);

            }
        }catch (Exception e){showError("Error Saving CSV: " + e.getMessage());}
    }

    @FXML
    void updateStudent(ActionEvent event) {

        Student selected =  tableView.getSelectionModel().getSelectedItem();
        if(selected != null) {
            try{
                //create a temporary student to valideate the rules
                Student temp = new Student(txtId.getText(),txtName.getText(),Integer.parseInt(txtAge.getText()));
                studentService.validateStudent(temp);

                selected.setId(temp.getId());
                selected.setName(temp.getName());
                selected.setAge(temp.getAge());

                tableView.refresh();
                clearFields();
            }catch (NumberFormatException e){showError("Age must be a valid Number");}
            catch (IllegalArgumentException e) {showError(e.getMessage());}
        }
    }

    //Helper Functions

    private void clearFields(){
        txtId.clear();
        txtName.clear();
        txtAge.clear();
    }

    private void showError(String message){
        Alert alert = new Alert(Alert.AlertType.ERROR);
        alert.setTitle("Input Error");
        alert.setContentText(message);
        alert.showAndWait();
    }

    private File chooseFile(String title, String extension){
        FileChooser fileChooser = new FileChooser();
        fileChooser.setTitle(title);
        fileChooser.getExtensionFilters().add(new FileChooser.ExtensionFilter(extension+" Files", extension));
        return fileChooser.showOpenDialog(tableView.getScene().getWindow());
    }

    private File chooseSaveFile(String title, String extension, String defaultName){
        FileChooser fileChooser = new FileChooser();
        fileChooser.setTitle(title);
        fileChooser.getExtensionFilters().add(new FileChooser.ExtensionFilter(extension+" Files", extension));
        fileChooser.setInitialFileName(defaultName);
        return fileChooser.showSaveDialog(tableView.getScene().getWindow());
    }
}
```

**🇰🇷 한글 해설**

화면 쪽이에요. 시험에 나올 만한 부분만 골라 볼게요.

- `@Inject` 생성자로 `StudentService`를 받아요. FXML이 컨트롤러를 만들 때 `setControllerFactory(injector::getInstance)` 덕분에 Guice가 만들어 줘요.
- `initialize()`: `setCellValueFactory(data -> new SimpleStringProperty(data.getValue().getId()))`. Student 필드가 Property가 아니라 그냥 String이라서 **그때그때 Property로 감싸서** 보여줘요. 나이는 `SimpleIntegerProperty(...).asObject()`: `TableColumn<Student, Integer>`는 `ObservableValue<Integer>`가 필요한데 IntegerProperty는 `ObservableValue<Number>`라서 `asObject()`로 맞춰요.
- `addStudent`: `Integer.parseInt`가 실패하면 **`NumberFormatException`**, 검증 실패면 **`IllegalArgumentException`**. catch를 두 개 썼어요. 참고: NumberFormatException은 IllegalArgumentException의 **자식**이라 순서를 바꾸면 컴파일 에러(unreachable catch)예요. 슬라이드의 FileNotFoundException/IOException 순서 문제와 같은 원리!
- `chooseFile`, `chooseSaveFile`: Week 6 FileChooser. `ExtensionFilter`로 `*.csv`/`*.json`만 보이게, `setInitialFileName`으로 기본 이름. 창 주인은 `tableView.getScene().getWindow()`.
- `saveStudents`(CSV): `currentFile`이 있으면 묻지 않고 **같은 파일에 덮어쓰기**("저장"), 없을 때만 저장 대화상자("다른 이름으로 저장" 느낌).
- `updateStudent`: 임시 Student로 먼저 검증하고 통과하면 선택된 객체를 바꾼 뒤 `tableView.refresh()`. 필드가 Property가 아니라 자동 갱신이 안 되니까 직접 새로고침해요.

### 💻 Example: HelloApplication

```java
public class HelloApplication extends Application {
    @Override
    public void start(Stage stage) throws IOException {
        Injector injector = Guice.createInjector(new AppModule());

        FXMLLoader fxmlLoader = new FXMLLoader(HelloApplication.class.getResource("student-view.fxml"));
        fxmlLoader.setControllerFactory(injector::getInstance);

        Scene scene = new Scene(fxmlLoader.load());
        stage.setTitle("JavaDx CRUD with File Chooser, JSON, CSV and DI");
        stage.setScene(scene);
        stage.show();
    }
}
```

**🇰🇷 한글 해설**

Week 7과 같은 시작 코드예요: `Guice.createInjector(new AppModule())` → FXMLLoader에 `setControllerFactory(injector::getInstance)` → Scene → show.

### 💻 Example: module-info.java

```java
module ca.senecacollege.application.wk_9_readandwritejson {
    requires javafx.controls;
    requires javafx.fxml;
    requires com.google.common;
    requires com.fasterxml.jackson.databind;
    requires com.google.guice;

    opens ca.senecacollege.application.wk_9_readandwritejson to javafx.fxml;
    exports ca.senecacollege.application.wk_9_readandwritejson;

    exports ca.senecacollege.application.controllers;
    opens ca.senecacollege.application.controllers to javafx.fxml;

    exports ca.senecacollege.application.repositories to com.google.guice;
    exports ca.senecacollege.application.services to com.google.guice;

    opens ca.senecacollege.application.models to com.fasterxml.jackson.databind;
}
```

**🇰🇷 한글 해설**

새로 들어온 두 줄을 보세요.

- `requires com.fasterxml.jackson.databind;`: Jackson 사용.
- `opens ca.senecacollege.application.models to com.fasterxml.jackson.databind;`: Jackson이 **리플렉션**으로 Student의 생성자와 getter/setter를 불러야 해서 models 패키지를 열어 줘요. 빠지면 `InaccessibleObjectException`류 에러가 나요. (FXML이 controllers를 `opens`로 여는 것과 같은 이유.)

### 💻 Example: student-view.fxml (buttons)

```xml
<Button onAction="#addStudent" prefHeight="30.0" prefWidth="120.0" text="Add" />
<Button onAction="#updateStudent" prefHeight="30.0" prefWidth="120.0" text="Update" />
<Button onAction="#deleteStudent" prefHeight="30.0" prefWidth="120.0" text="Delete" />
<Button onAction="#loadStudents" prefHeight="30.0" prefWidth="120.0" text="Load CSV" />
<Button onAction="#saveStudents" prefHeight="30.0" prefWidth="120.0" text="Save CSV" />
<Button mnemonicParsing="false" onAction="#saveStudentJSON" prefHeight="30.0" prefWidth="120.0" text="Save XML" />
<Button mnemonicParsing="false" onAction="#loadStudentJSON" prefHeight="30.0" prefWidth="120.0" text="Load XML" />
```

**🇰🇷 한글 해설**

⚠️ 교수님 코드의 작은 실수: JSON 프로젝트인데 버튼 글자가 **"Save XML", "Load XML"**이에요(`onAction`은 `#saveStudentJSON`, `#loadStudentJSON`). XML 프로젝트에서 복사해 와서 글자만 안 바꾼 거예요. 동작은 JSON이 맞아요. `onAction="#메서드이름"`이 컨트롤러의 `@FXML` 메서드와 연결된다는 것만 확인하세요.


---

## 4. 💻 교수님 샘플 코드: Week 9 샘플 코드: WK_9_readwrite_DI_repo_XML (CSV + XML 저장, JAXB)

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

같은 학생 앱의 **XML 버전**이에요. JSON 대신 **JAXB**(Jakarta XML Binding)로 `<students><student>...</student></students>` 형태로 저장해요. 구조는 JSON 버전과 거의 같아서 **다른 점만** 보면 돼요. 컨트롤러에 DI를 망가뜨리는 코드가 있어서 "버그 찾기"용으로도 좋아요.

**이 챕터 구성**

- 👀 **Project Structure**: JSON 버전과 같은 계층이에요. 다른 점은 `models`에 `StudentListWrapper`가 하나 더 있고, 저장 라이브러리가 Jackson 대신 JAXB(`jakarta.xml.bind-api` + `jaxb-runtime`)라는 것.
- ⌨️ **Example: Student model with JAXB annotations**: `@XmlRootElement(name = "student")`: 이 클래스가 XML 요소 `<student>`가 될 수 있다.
- ⌨️ **Example: StudentListWrapper (XML root)**: XML 문서는 루트 요소가 딱 하나여야 해요. `List<Student>`를 그냥 저장하면 루트가 없으니까, 리스트를 감싸는 클래스를 만들어 `<students>`를 루트로 삼아요.
- ⌨️ **Example: XmlStudentRepository (Marshaller and Unmarshaller)**: Marshal = 객체 → XML (저장). `context.createMarshaller()` → `marshal(new StudentListWrapper(students), file)`.
- ⌨️ **Example: AppModule (csv and xml)**: JSON 버전과 같은 `@Named` 방식으로 `"csv"`, `"xml"` 두 구현을 bind해요.
- ⌨️ **Example: StudentController (@Named constructor)**: 이 버전은 Service 없이 컨트롤러가 저장소 두 개를 `@Named("csv")`, `@Named("xml")`로 직접 받아요.
- ⌨️ **Example: module-info.java**: `requires jakarta.xml.bind;`와 `opens ...models to jakarta.xml.bind;`.

</div>

> 원문 출처: APD545 Week 9 교수님 샘플 코드 WK_9_readwrite_DI_repo_XML (Blackboard In-class examples), 주요 파일 발췌. import 문은 생략

### 💻 Project Structure

```text
src/main/java/ca/senecacollege/application/
  wk_9_readwrite_di_repo/  HelloApplication.java, Launcher.java
  di/                      AppModule.java
  models/                  Student.java, StudentListWrapper.java
  repository/              IStudentRepository, FileStudentRepository (CSV), XmlStudentRepository (JAXB)
  services/                StudentService.java (이 버전에서는 안 씀)
  controllers/             StudentController.java
pom.xml: javafx 21.0.6, guice 7.0.0, jakarta.xml.bind-api 4.0.0, jaxb-runtime 4.0.4
```

**🇰🇷 한글 해설**

JSON 버전과 같은 계층이에요. 다른 점은 `models`에 **`StudentListWrapper`**가 하나 더 있고, 저장 라이브러리가 Jackson 대신 **JAXB**(`jakarta.xml.bind-api` + `jaxb-runtime`)라는 것.

### 💻 Example: Student model with JAXB annotations

```java

/*
* @XmlAccessorType(XmlAccessType.FIELD)
- Purpose: Controls how JAXB accesses your class’s data.
- Effect: Tells JAXB to use fields directly (instead of getters/setters) when reading/writing XML.
- Why it matters:
- With XmlAccessType.FIELD, JAXB looks at the actual member variables (private String id;) and maps them to XML.
- If you used XmlAccessType.PROPERTY, JAXB would instead look at public getters/setters.
- If you used XmlAccessType.NONE, nothing is automatically mapped unless you explicitly annotate each field.
* */
@XmlRootElement(name = "student")
@XmlAccessorType(XmlAccessType.FIELD)
public class Student {
    private String id;
    private String name;
    private int age;

    public Student(){}
    public Student(String id, String name, int age) {
        this.id = id;
        this.name = name;
        this.age = age;
    }

    // Getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }


}
```

**🇰🇷 한글 해설**

- `@XmlRootElement(name = "student")`: 이 클래스가 XML 요소 `<student>`가 될 수 있다.
- `@XmlAccessorType(XmlAccessType.FIELD)`: getter/setter 말고 **필드를 직접** 읽고 써라. (`PROPERTY`면 public getter/setter, `NONE`이면 직접 표시한 것만.) 교수님 주석에 세 가지 비교가 있어요.
- **인자 없는 생성자 필수**: JAXB도 Jackson처럼 빈 객체를 먼저 만들고 값을 채워요.

### 💻 Example: StudentListWrapper (XML root)

```java


@XmlRootElement(name = "students")
@XmlAccessorType(XmlAccessType.FIELD)
public class StudentListWrapper {
    @XmlElement(name = "student")
    private java.util.List<Student> students = new java.util.ArrayList<>();

    public StudentListWrapper() {}
    public StudentListWrapper(java.util.List<Student> students) {
        this.students = students;
    }

    public java.util.List<Student> getStudents() { return students; }
}
```

**🇰🇷 한글 해설**

XML 문서는 **루트 요소가 딱 하나**여야 해요. `List<Student>`를 그냥 저장하면 루트가 없으니까, 리스트를 감싸는 클래스를 만들어 `<students>`를 루트로 삼아요. `@XmlElement(name = "student")`로 각 항목 태그 이름을 정해요.

결과 파일 모양:

```xml
<students>
    <student>
        <id>S1</id>
        <name>Ann</name>
        <age>20</age>
    </student>
</students>
```

### 💻 Example: XmlStudentRepository (Marshaller and Unmarshaller)

```java



public class XmlStudentRepository implements IStudentRepository{
    @Override
    public List<Student> loadStudents(File file) throws Exception {
        JAXBContext context = JAXBContext.newInstance(StudentListWrapper.class, Student.class);
        Unmarshaller unmarshaller = context.createUnmarshaller();
        StudentListWrapper list = (StudentListWrapper) unmarshaller.unmarshal(file);
        return list.getStudents();
    }

    @Override
    public void saveStudents(File file, List<Student> students) throws Exception {
        JAXBContext context = JAXBContext.newInstance(StudentListWrapper.class, Student.class);
        Marshaller marshaller = context.createMarshaller();
        marshaller.setProperty(Marshaller.JAXB_FORMATTED_OUTPUT, true);
        marshaller.marshal(new StudentListWrapper(students), file);
    }


}
```

**🇰🇷 한글 해설**

용어 두 개만 외우면 돼요.

- **Marshal** = 객체 → XML (저장). `context.createMarshaller()` → `marshal(new StudentListWrapper(students), file)`. `JAXB_FORMATTED_OUTPUT`은 Jackson의 INDENT_OUTPUT과 같은 "예쁘게 저장".
- **Unmarshal** = XML → 객체 (읽기). `(StudentListWrapper) unmarshaller.unmarshal(file)` → 반환형이 Object라 **캐스팅**(ObjectInputStream의 readObject와 같은 모양) → `getStudents()`.
- `JAXBContext.newInstance(StudentListWrapper.class, Student.class)`: JAXB에게 다룰 클래스를 알려 주는 시작점.

| | Java 직렬화 (슬라이드) | JSON (Jackson) | XML (JAXB) |
| --- | --- | --- | --- |
| 저장 | `writeObject` | `writeValue` | `marshal` |
| 읽기 | `readObject` + 캐스팅 | `readValue` + TypeReference | `unmarshal` + 캐스팅 |
| 파일 | 바이너리(사람이 못 읽음) | 텍스트 | 텍스트 |
| 조건 | `Serializable` | 기본 생성자 + getter/setter | 기본 생성자 + `@XmlRootElement` |

### 💻 Example: AppModule (csv and xml)

```java


public class AppModule extends AbstractModule {
    /*@Override
    protected void configure() {
        bind(IStudentRepository.class).to(FileStudentRepository.class);
        bind(StudentService.class);
    }*/

    //update configure so i can bind both repositories one with xml and one for csv
    @Override
    protected void configure() {
        bind(IStudentRepository.class)
                .annotatedWith(Names.named("csv"))
                .to(FileStudentRepository.class);

        bind(IStudentRepository.class)
                .annotatedWith(Names.named("xml"))
                .to(XmlStudentRepository.class);
    }




}
```

**🇰🇷 한글 해설**

JSON 버전과 같은 `@Named` 방식으로 `"csv"`, `"xml"` 두 구현을 bind해요. 위쪽에 주석 처리된 `configure()`는 저장소가 하나였던 **이전 버전**(이름 없이 bind)이에요. 구현이 두 개가 되면서 이름표가 필요해진 과정을 보여 주는 거예요.

### 💻 Example: StudentController (@Named constructor)

```java
public class StudentController {

    @FXML
    private TableColumn<Student, Integer> colAge;

    @FXML
    private TableColumn<Student, String> colId;

    @FXML
    private TableColumn<Student, String > colName;

    @FXML
    private TableView<Student> tableView;

    @FXML
    private TextField txtAge;

    @FXML
    private TextField txtId;

    @FXML
    private TextField txtName;

    private ObservableList<Student> studentList;
    //private final StudentService service;
    private File currentFile;
    private final IStudentRepository csvRepo;
    private final IStudentRepository xmlRepo;

    @Inject
    public StudentController(@Named("csv") IStudentRepository csvRepo,
                             @Named("xml") IStudentRepository xmlRepo) {
        this.csvRepo = csvRepo;
        this.xmlRepo = xmlRepo;
    }

    @FXML
    public void initialize() {
        studentList = FXCollections.observableArrayList();
        tableView.setItems(studentList);

        colId.setCellValueFactory(data -> new javafx.beans.property.SimpleStringProperty(data.getValue().getId()));
        colName.setCellValueFactory(data -> new javafx.beans.property.SimpleStringProperty(data.getValue().getName()));
        colAge.setCellValueFactory(data -> new javafx.beans.property.SimpleIntegerProperty(data.getValue().getAge()).asObject());
        // Selection listener -> populate text fields
        tableView.getSelectionModel().selectedItemProperty().addListener((obs, oldSel, newSel) -> {
            if (newSel != null) {
                txtId.setText(newSel.getId());
                txtName.setText(newSel.getName());
                txtAge.setText(String.valueOf(newSel.getAge()));
            } else {
                clearFields();
            }
        });


    }

    @FXML
    private void addStudent() {
        Student s = new Student(txtId.getText(), txtName.getText(), Integer.parseInt(txtAge.getText()));
        studentList.add(s);
        clearFields();
    }

    @FXML
    private void updateStudent() {
        Student selected = tableView.getSelectionModel().getSelectedItem();
        if (selected != null) {
            selected.setId(txtId.getText());
            selected.setName(txtName.getText());
            String ageText = txtAge.getText();
            if (ageText != null && !ageText.isEmpty()) {
                selected.setAge(Integer.parseInt(ageText));
            }
            tableView.refresh();
            clearFields();
        }
    }

    @FXML
    private void deleteStudent() {
        Student selected = tableView.getSelectionModel().getSelectedItem();
        if (selected != null) {
            studentList.remove(selected);
        }
    }



    @FXML
    void loadStudents(ActionEvent event) throws Exception {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Open Student File");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("CSV Files (*.csv)", "*.csv")
        );
        currentFile = chooser.showOpenDialog(getStage());
        if (currentFile != null) {
            studentList.setAll(csvRepo.loadStudents(currentFile));
        }
    }

    @FXML
    void saveStudents(ActionEvent event) throws Exception {
        if (currentFile == null) {
            FileChooser chooser = new FileChooser();
            chooser.setTitle("Save Student File");
            chooser.getExtensionFilters().add(
                    new FileChooser.ExtensionFilter("CSV Files (*.csv)", "*.csv")
            );
            currentFile = chooser.showSaveDialog(getStage());
        }
        if (currentFile != null) {
            csvRepo.saveStudents(currentFile, studentList);
        }
    }

    @FXML
    void loadStudentXML(ActionEvent event) {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Open Students XML File");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("XML Files (*.xml)", "*.xml")
        );

        File xmlFile = chooser.showOpenDialog(getStage());
        if (xmlFile != null) {
            try {
                IStudentRepository xmlRepo = new XmlStudentRepository();
                studentList.setAll(xmlRepo.loadStudents(xmlFile));
                clearFields();
            } catch (Exception e) {
                System.out.println("Error loading XML: " + e.getMessage());
            }
        }


    }

    @FXML
    void saveStudentXML(ActionEvent event) {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("Save Students as XML");
        chooser.getExtensionFilters().add(
                new FileChooser.ExtensionFilter("XML Files (*.xml)", "*.xml")
        );
        chooser.setInitialFileName("students.xml");

        File xmlFile = chooser.showSaveDialog(getStage());
        if (xmlFile != null) {
            try {
                // Use the XML repository directly
                IStudentRepository xmlRepo = new XmlStudentRepository();
                xmlRepo.saveStudents(xmlFile, studentList);
            } catch (Exception e) {
                System.out.println("Error saving XML: " + e.getMessage());
            }
        }


    }
    private void clearFields() {
        txtId.clear();
        txtName.clear();
        txtAge.clear();
    }

    private Stage getStage() {
        return (Stage) tableView.getScene().getWindow();
    }
}
```

**🇰🇷 한글 해설**

이 버전은 Service 없이 컨트롤러가 저장소 두 개를 `@Named("csv")`, `@Named("xml")`로 직접 받아요.

⚠️ **버그 찾기 포인트**: `loadStudentXML`, `saveStudentXML` 안에서 주입받은 `xmlRepo` 필드를 안 쓰고 `IStudentRepository xmlRepo = new XmlStudentRepository();`로 **직접 new**해요. 같은 이름의 지역 변수가 필드를 가려요(shadowing). 동작은 하지만 DI를 쓰는 의미가 사라져요(나중에 AppModule에서 xml 구현을 바꿔도 이 화면은 안 바뀜). 고치려면 그 줄을 지우고 필드 `xmlRepo`를 쓰면 돼요.

또 `addStudent`는 나이에 숫자가 아닌 값을 넣으면 `NumberFormatException`을 잡지 않아서 예외가 그대로 터져요. JSON 버전은 try/catch + Alert로 고쳐 놓았어요. 두 버전을 비교해 보세요.

`services/StudentService`는 이름 없는 `IStudentRepository`를 주입받는데, AppModule에는 이름 없는 bind가 없어요. 이 클래스를 아무도 안 쓰니까 에러가 안 날 뿐, 누가 `StudentService`를 요청하면 Guice가 실패해요.

### 💻 Example: module-info.java

```java
module ca.senecacollege.application.wk_9_readwrite_di_repo {
    requires javafx.controls;
    requires javafx.fxml;
    requires com.google.guice;
    requires jakarta.xml.bind;


    opens ca.senecacollege.application.wk_9_readwrite_di_repo to javafx.fxml;
    exports ca.senecacollege.application.wk_9_readwrite_di_repo;
    exports ca.senecacollege.application.controllers;
    opens ca.senecacollege.application.controllers to javafx.fxml;
    exports ca.senecacollege.application.repository to com.google.guice;
    exports ca.senecacollege.application.services to com.google.guice;

    // JAXB needs reflective access to model classes
    opens ca.senecacollege.application.models to jakarta.xml.bind;


}
```

**🇰🇷 한글 해설**

`requires jakarta.xml.bind;`와 `opens ...models to jakarta.xml.bind;`. JAXB도 리플렉션으로 필드에 접근해서 models 패키지를 열어 줘야 해요. Jackson 버전과 열어 주는 대상만 달라요.


---

## 🧩 이번 주 토이 프로젝트: CafeOrder Week 9

완료된 주문을 저장해요. `Order`와 `OrderLine`을 `Serializable`로 만들고, File > Save Orders(FileChooser `showSaveDialog`)로 `ObjectOutputStream`에 `List<Order>`를 통째로 저장, Open으로 다시 불러와 목록에 표시. 영수증은 `PrintWriter`로 사람이 읽을 수 있는 `.txt`로 내보내기. 모든 스트림은 try-with-resources. (토이 가이드는 준비 중이에요.)

교수님 인클래스 예제처럼 Order 목록을 **CSV(텍스트)**와 **JSON**으로도 저장해 보면 좋아요. `IOrderRepository`에 구현을 두 개 만들고 AppModule에서 `@Named("csv")`, `@Named("json")`으로 bind하면 Week 7 DI 연습까지 한 번에 돼요.

## ✅ 시험 대비 체크리스트 (Week 9)

- [ ] 4대 스트림 뿌리(InputStream, OutputStream, Reader, Writer)와 바이트/문자 구분을 안다.
- [ ] `System.in/out/err`의 역할과 클래스(BufferedInputStream, PrintStream)를 안다.
- [ ] FileOutputStream의 덮어쓰기와 append 생성자를 구분한다.
- [ ] FileNotFoundException, IOException의 발생 시점과 catch 순서를 안다.
- [ ] DataOutputStream/DataInputStream으로 기본형을 쓰고 같은 순서로 읽을 수 있다.
- [ ] PrintWriter로 쓰고 BufferedReader(readLine)나 Scanner로 읽을 수 있다.
- [ ] 버퍼링의 이유(8192바이트), flush, chained stream 구조를 설명할 수 있다.
- [ ] finally로 닫는 옛 방식과 try-with-resources(AutoCloseable)를 쓸 수 있다.
- [ ] Byte vs Character 스트림 차이와 어느 쪽이 더 효율적인지 안다.
- [ ] Serializable(marker), writeObject, readObject + 캐스팅, ClassNotFoundException을 쓸 수 있다.
- [ ] static과 transient가 저장되지 않고, 역직렬화 때 생성자가 불리지 않음을 안다.
- [ ] RandomAccessFile의 모드, seek, getFilePointer, length를 쓸 수 있다.

## ✍️ 손으로 써 보기

1. `scores.txt`에 이름과 점수를 한 줄에 하나씩(`Mike,90`) 쓰는 메서드와, 다시 읽어 평균을 출력하는 메서드를 try-with-resources로 쓰세요.

<details><summary>1번 예시 답</summary>

```java
static void save(Map<String, Integer> scores) throws IOException {
    try (PrintWriter out = new PrintWriter(new FileWriter("scores.txt"))) {
        for (Map.Entry<String, Integer> e : scores.entrySet())
            out.println(e.getKey() + "," + e.getValue());
    }
}

static void printAverage() throws IOException {
    try (BufferedReader in = new BufferedReader(new FileReader("scores.txt"))) {
        String line;
        int sum = 0, count = 0;
        while ((line = in.readLine()) != null) {
            String[] parts = line.split(",");
            sum += Integer.parseInt(parts[1].trim());
            count++;
        }
        System.out.println(count == 0 ? 0 : (double) sum / count);
    }
}
```

</details>

2. 다음 클래스를 저장하고 읽었을 때 출력은?

```java
class User implements Serializable {
    String name = "Ann";
    transient int age = 20;
    static String school = "Seneca";
}
// User 저장 → User.school = "York"; → 읽어서
System.out.println(u.name + " " + u.age + " " + User.school);
```

<details><summary>2번 정답</summary>

`Ann 0 York`. transient는 저장 안 돼서 int 기본값 0, static은 파일과 상관없이 지금 클래스의 값.

</details>

3. 아래 코드는 컴파일 에러가 나요. 이유는?

```java
try {
    FileInputStream in = new FileInputStream("a.dat");
} catch (IOException e) {
    System.out.println("IO");
} catch (FileNotFoundException e) {
    System.out.println("not found");
}
```

<details><summary>3번 정답</summary>

`FileNotFoundException`은 `IOException`의 자식이라 첫 번째 catch가 이미 다 잡아요. 두 번째 catch에 도달할 수 없어서(unreachable) 컴파일 에러예요. 자식 예외(FileNotFoundException)를 먼저 써야 해요.

</details>
