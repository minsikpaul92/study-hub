# Week 10. Firebase: 내 앱에 진짜 데이터베이스 붙이기 (Firestore REST + 로그인)

> 이 노트 읽는 법: **📘 원문**(영어 그대로) 바로 밑에 **🇰🇷 한글 해설**이 있어요. 이번 주는 **코스노트 I-Firebase 4개 챕터**(개념 → REST/CRUD → Product Shop에 붙이기 → 로그인)와 교수님의 **Week 10.1 강의 노트**(새 프로젝트 Reading List를 처음부터)를 다뤄요. 코스노트는 "왜", 강의는 "어떻게 치는지"예요. 시간이 없으면 **0번 표 + 강의 노트**부터 보세요. Firebase는 Snack에서도 `fetch`로 되지만 Expo Router가 필요해서 코드는 **내 컴퓨터의 Expo 프로젝트**에서 쳐요.

> 🧭 **챕터 읽는 순서**: 챕터마다 맨 앞의 **🧭 먼저 한국어로** 상자(구성과 할 일) → 원문 출처 → 영어 원문 → 🇰🇷 한글 해설이에요. 코드 위에 **⌨️**가 있으면 직접 쳐 볼 코드예요.

## 0. 이번 주 한눈에 보기

**CRUD ↔ HTTP 메서드 ↔ URL (시험 1순위)**

| CRUD | 메서드 | 보내는 곳 | body | 예 |
| --- | --- | --- | --- | --- |
| Create | `POST` | **컬렉션** `.../documents/books` | `{ fields: {...} }` | 책 추가 (id는 Firestore가 정함) |
| Read | `GET` | 컬렉션 또는 문서 `.../books/abc123` | 없음 | 목록, 상세 |
| Update | `PATCH` | **문서** | `{ fields: {...} }` | 쪽수 바꾸기 |
| Delete | `DELETE` | **문서** | 없음 | 책 삭제 |

**URL 모양**: `https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/(default)/documents/{컬렉션}/{문서id}`

**Firestore가 보내는 문서 vs 화면이 쓰는 객체**

| Firestore JSON | 앱의 Book |
| --- | --- |
| `name: ".../documents/books/EDt3m..."` | `id: "EDt3m..."` (`name.split("/").pop()`) |
| `fields.title.stringValue: "Dune"` | `title: "Dune"` |
| `fields.pages.integerValue: "412"` (**문자열!**) | `pages: 412` (`Number(...)`) |
| `fields.price.doubleValue: 299.99` | `price: 299.99` |
| 빈 컬렉션 → `{}` (`documents` 없음) | `data.documents ?? []` |

**로그인(Firebase Authentication)**
- 가입: `POST {AUTH_URL}:signUp?key=API_KEY`, 로그인: `POST {AUTH_URL}:signInWithPassword?key=API_KEY`. body는 둘 다 `{ email, password, returnSecureToken: true }`.
- 응답의 **`idToken`** = "이 사람이 누구인지" 증명, **1시간** 유효.
- 쓰기 요청 헤더: `Authorization: Bearer ${idToken}`.
- 보안 규칙: `allow read: if true; allow write: if request.auth != null;` 토큰 없으면 **403**.
- 화면 보호: `<Stack.Protected guard={user !== null}>`.

**함정 모음**
- **API key는 비밀번호가 아니에요.** 앱 안에 그대로 들어가요. 데이터를 지키는 건 **보안 규칙**.
- `integerValue`는 **문자열**로 와요. 보낼 때도 `String(book.pages)`.
- 없는 컬렉션 이름(`/bookz`)은 에러가 아니라 **빈 목록**. 없는 프로젝트 ID는 에러(403).
- 없는 문서 id로 `GET` → **404**. `getBook`은 이때 `null`을 돌려줘요.
- Test mode = 30일 동안 **아무나** 읽고 쓰기 가능. 진짜 개인정보 금지.
- 에러는 `Alert` 대신 `Text`로 (`Alert.alert`는 브라우저에서 아무것도 안 함).
- 새로고침하면 로그아웃돼요(user가 메모리의 atom에만 있어서).


**⌨️ 직접 쳐 볼 것 (이 순서대로)**

어디 칸을 누르면 그 코드로 바로 가요. 코드 위에도 ⌨️ 표시가 있어요.

| # | 어디 | 무엇을 |
| --- | --- | --- |
| 1 | [Firebase Project Setup](#practice-1) | Firebase 콘솔에서 프로젝트를 만들고, Web 앱을 등록하고, Firestore를 test mode로 만들기 |
| 2 | [Firebase Project Setup › Create the Project](#practice-2) | Get started by setting up a Firebase project, 이름 reading-list, Analytics 끄기 |
| 3 | [Firebase Project Setup › Register a Web App](#practice-3) | Settings > General > Your apps > Web, projectId와 apiKey 복사 |
| 4 | [Firebase Project Setup › Create the Database](#practice-4) | Databases & Storage > Firestore > Create database > Standard > (default) + 미국 > test mode > 백업 끄기 |
| 5 | [Expo Project Setup](#practice-5) | npx create-expo-app@latest books --template default@sdk-58, reset-project(n), npm install jotai, output single |
| 6 | [Example: Reading Books › Starter Code](#practice-6) | src/firebase/config.ts에 PROJECT_ID, API_KEY, FIRESTORE_URL, AUTH_URL 만들기 (내 값으로 바꾸기) |
| 7 | [Example: Reading Books › Step 1 - Add Books and See Them](#practice-7) | 콘솔에서 books 컬렉션에 책 3권 추가 후 컬렉션 URL을 브라우저로 열어 JSON 보기 |
| 8 | [Example: Reading Books › Step 2 - Fetch and Unwrap the Books](#practice-8) | src/firebase/books.ts에 Book, FirestoreDocument, toBook, getBooks, getBook |
| 9 | [Example: Reading Books › Step 3 - Show the List](#practice-9) | src/store/books.ts의 booksAtom과 loadBooksAtom, index.tsx 목록(로딩/에러/재시도), _layout 제목 |
| 10 | [Example: Reading Books › Step 4 - One Book](#practice-10) | src/app/books/[id].tsx에서 getBook(id)로 한 권 불러오기 |
| 11 | [Example: Signing In › Turn On Email Sign-In](#practice-11) | Security > Authentication > Get started > Email/Password 켜기 |
| 12 | [Example: Signing In › Step 1 - Sign Up and Sign In Requests](#practice-12) | src/firebase/auth.ts의 sendCredentials, signUp, signIn과 src/store/user.ts의 userAtom |
| 13 | [Example: Signing In › Step 2 - The Sign-In Screen](#practice-13) | src/app/sign-in.tsx, submit(signIn)과 submit(signUp) 버튼 두 개 |
| 14 | [Example: Signing In › Step 3 - Protect the Screens](#practice-14) | _layout.tsx를 Stack.Protected 두 개(guard user !== null / user === null)로 |
| 15 | [Example: Signing In › Step 4 - Sign Out](#practice-15) | index.tsx에 useAtom(userAtom)과 ListFooterComponent의 Sign Out 버튼 |
| 16 | [Example: Adding and Deleting › Step 1 - Add a Book](#practice-16) | NewBook, toFields, addBook(POST + Bearer), src/app/add.tsx, 헤더 Add 버튼 |
| 17 | [Example: Adding and Deleting › Step 2 - Delete a Book](#practice-17) | deleteBook(DELETE), [id].tsx에 remove와 Delete 버튼 |
| 18 | [Example: Adding and Deleting › Step 3 - Only Signed-In Users Can Write](#practice-18) | Firestore Rules 탭에 read true / write request.auth != null 규칙 Publish |

나머지 👀 표시는 읽고 이해만 하면 돼요. 같은 개념을 위 예제에서 이미 타이핑해요.



## 목차

- 1. 📘 코스노트: Firebase Introduction
- 2. 📘 코스노트: REST & CRUD
- 3. 📘 코스노트: Getting Started with Firebase
- 4. 📘 코스노트: Firebase Authentication
- 5. 💻 인클래스 예제: Week 10.1 - Notes and Examples
- ✅ Week 10 시험 대비 체크리스트
- ✍️ 손으로 써 보기


---

## 1. 📘 코스노트: Firebase Introduction

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

Firebase가 무엇이고 왜 SDK 대신 REST(fetch)로 쓰는지 설명하는 개념 챕터예요. 객관식 개념 문제가 여기서 나와요.

**이 챕터 구성**

- 👀 **What is Firebase?**: BaaS (Backend-as-a-Service): 데이터베이스, 사용자 계정, 파일 저장, 호스팅을 Google이 대신 운영해 주는 서비스.
- 👀 **What is Cloud Firestore?**: Firebase의 NoSQL 문서형 데이터베이스.
- 👀 **Architectural Choice: Official SDK vs. Native REST API**: 이 수업은 `firebase` npm 패키지(SDK)를 안 쓰고 `fetch`로 REST API를 직접 불러요.
- 👀 **Essential Firebase Core Features**: 이 수업에서 쓰는 Firebase 기능은 두 개: Authentication(로그인)과 Firestore CRUD.
- 👀 **Essential Firebase Core Features › User Authentication (Firebase Auth)**: 비밀번호 해싱, 세션 토큰, 비밀번호 재설정을 Google 서버가 처리.
- 👀 **Essential Firebase Core Features › Network CRUD Architecture**: Create=`POST`, Read=`GET`, Update=`PATCH`, Delete=`DELETE`.
- 👀 **Essential Firebase Core Features › How it Works in Our Mobile Stack**: 흐름: 앱 → `fetch`(HTTPS) → Firestore → JSON → 우리 코드가 풀어서(unwrap) → Jotai atom → 화면이 다시 그려짐.

</div>

> 원문 출처: https://seneca-ictoer.github.io/WEB530/I-Firebase/fb-intro

**🇰🇷 한글 해설**

코스노트 I-Firebase의 첫 장이에요. 코드는 없고 **용어와 선택 이유**를 정리해요.

### 📘 What is Firebase?

Firebase is a comprehensive Backend-as-a-Service (BaaS) platform provided by Google. In traditional software development, creating a mobile or web application requires building two separate systems: the frontend client application (what the user sees) and a custom backend server (to handle databases, user authentication, security, and file storage).

Firebase completely eliminates the need to build, deploy, or maintain custom server infrastructure. Instead, it provides instantly provisioned cloud infrastructure that you can connect to your application out of the box.

**🇰🇷 한글 해설**

- **BaaS (Backend-as-a-Service)**: 데이터베이스, 사용자 계정, 파일 저장, 호스팅을 Google이 대신 운영해 주는 서비스.
- 보통 앱은 프론트엔드(화면) + 백엔드 서버(DB, 로그인, 보안) **두 개**를 만들어야 하는데, Firebase를 쓰면 **서버를 만들거나 배포할 필요가 없어요**.

### 📘 What is Cloud Firestore?

For modern applications, our primary storage engine is **Cloud Firestore**, Google's flagship NoSQL cloud database. Unlike rigid relational databases (like MySQL) that require structured tables, rows, and strict schemas, Firestore is flexible and document-oriented.

Firestore structures its data layer using an intuitive hierarchical system:

* **Collections:** Think of these as folders. They store groups of related records (e.g., a `products` folder or a `users` folder). Collections cannot contain raw data; they only contain documents.
* **Documents:** Think of these as individual files inside a folder. Every document is a JSON-like object containing explicit key-value pairs (e.g., `name: "Wireless Mouse", price: 79.99`). Documents can also point to sub-collections, allowing you to nest data cleanly.

**🇰🇷 한글 해설**

Firebase의 **NoSQL 문서형** 데이터베이스. MySQL처럼 테이블, 행, 고정 스키마가 없어요.
- **Collection** = 폴더 (`products`, `users`). 데이터를 직접 담지 못하고 **문서만** 담아요.
- **Document** = 폴더 안 파일 하나. 키-값 쌍(`name: "Wireless Mouse", price: 79.99`). 하위 컬렉션을 가질 수도 있어요.
- 시험 포인트: "컬렉션 안에는 문서만, 문서 안에는 필드(+하위 컬렉션)".

### 📘 Architectural Choice: Official SDK vs. Native REST API

When connecting a mobile app to Firebase, developers generally have two paths: installing the heavy, official Firebase JavaScript SDK, or making raw HTTPS requests directly to Google's endpoints.

In this course, **we are using the REST API approach.** Here is why this distinction matters to your development workflow:

| Feature | Official Firebase JS SDK | Native HTTPS REST API (Our Approach) |
| --- | --- | --- |
| **Dependencies** | Requires installing large npm packages (`firebase`) and native mobile polyfills. | **Zero dependencies.** Relies entirely on the native web browser/Expo `fetch()` API. |
| **Learning Outcome** | Hides the network layer behind abstract proprietary functions like `getDocs()`. | **Teaches universal skills.** Forces hands-on experience with real HTTP headers, verbs, and JSON payloads. |
| **State Conflict** | Tries to maintain its own background data-cache, which can conflict with local state managers. | Bypasses local caching. Acts as a clean data pipeline that streams straight into your state manager. |
| **Bundle Footprint** | Adds weight to the compiled mobile application bundle. | Extremely lightweight, keeping app execution fast and clean. |

**🇰🇷 한글 해설**

이 수업은 `firebase` npm 패키지(SDK)를 **안 쓰고** `fetch`로 REST API를 직접 불러요. 이유 4가지:
1. **의존성 0개**: `fetch`는 이미 있음.
2. **배우는 것**: `getDocs()` 같은 함수 뒤에 숨지 않고 진짜 HTTP 메서드, 헤더, JSON을 봄. 다른 API에도 그대로 쓰는 기술.
3. **상태 충돌 없음**: SDK는 자기만의 캐시를 갖고 있어서 Jotai와 겹칠 수 있음. REST는 데이터를 그냥 Jotai로 흘려보냄.
4. **번들 크기**: 앱이 가벼움.

### 📘 Essential Firebase Core Features

While Cloud Firestore handles our data, Firebase provides a massive ecosystem of plug-and-play services. Two of the most critical services for any production app are **Authentication** and **CRUD Operations**.

**🇰🇷 한글 해설**

이 수업에서 쓰는 Firebase 기능은 두 개: **Authentication**(로그인)과 Firestore **CRUD**.

#### 📘 User Authentication (Firebase Auth)

Building a secure login system from scratch is notoriously difficult and risky. Firebase Authentication provides an end-to-end user identity solution with just a few lines of code.

It handles everything securely on Google's servers, including password hashing, session tokens, and password reset workflows. It supports:

* Traditional Email & Password registration.
* Single Sign-On (SSO) social providers (Google, Apple, GitHub, etc.).
* Passwordless phone/SMS authentication.

**🇰🇷 한글 해설**

- 비밀번호 해싱, 세션 토큰, 비밀번호 재설정을 **Google 서버**가 처리. 직접 만들면 위험해요(APD545의 BCrypt를 직접 하는 것과 비교해 보세요).
- 지원: 이메일/비밀번호, Google, Apple, GitHub 같은 소셜 로그인(SSO), 전화번호(SMS). 이 수업은 **이메일/비밀번호**만.

#### 📘 Network CRUD Architecture

To interact with our Cloud Firestore database, our application performs CRUD operations. Because Firestore exposes a native HTTPS REST API, we can execute these data operations using standard JavaScript `fetch()` network requests to Google's endpoints using specific HTTP Verbs:

| Operation | Description | HTTP Verb Used |
| --- | --- | --- |
| **Create** | Appends a brand-new document into a Firestore collection. | `POST` |
| **Read** | Fetches an entire collection list or pulls a specific document's fields. | `GET` |
| **Update** | Modifies existing fields inside a document without replacing the whole file. | `PATCH` |
| **Delete** | Destroys a targeted document resource path entirely. | `DELETE` |

**🇰🇷 한글 해설**

Create=`POST`, Read=`GET`, Update=`PATCH`, Delete=`DELETE`. 위 0번 표 참고. **Update가 `PUT`이 아니라 `PATCH`**인 점이 단골 함정이에요(PATCH = 일부 필드만 수정).

#### 📘 How it Works in Our Mobile Stack

To keep our Expo application lightweight and lightning-fast, we completely bypass heavy, platform-specific native Firebase packages.

Instead, we treat Cloud Firestore exactly like a standard Web API. Our app sends clean, lightweight HTTPS requests straight to our Firestore endpoint, pulls down the data, and pipes it directly into our local **Jotai global state** to update the user interface seamlessly.

**🇰🇷 한글 해설**

흐름: 앱 → `fetch`(HTTPS) → Firestore → JSON → 우리 코드가 풀어서(unwrap) → **Jotai atom** → 화면이 다시 그려짐. Week 5의 jsonplaceholder와 똑같고 **URL만** 바뀌어요.


---

## 2. 📘 코스노트: REST & CRUD

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

REST의 4가지 원칙과 Firestore 문서 JSON 모양을 설명해요. 특히 fields 안의 stringValue/doubleValue 구조는 코드 문제로 나와요.

**이 챕터 구성**

- 👀 **Core Principles of a RESTful API**: 자원 식별(URI): 데이터 하나하나가 고유한 URL을 가짐.
- 👀 **Mapping CRUD Operations to HTTP Verbs**: CRUD = Create, Read, Update, Delete.
- 👀 **Mapping CRUD Operations to HTTP Verbs › The Network Operations Matrix**: 보내는 대상까지 외우세요: `POST`는 컬렉션(부모 폴더)에, `PATCH`와 `DELETE`는 특정 문서 id에, `GET`은 둘 다 가능.
- 👀 **Understanding Cloud Firestore NoSQL Data Structures**: Firestore는 데이터를 컬렉션 → 문서 계층으로 정리하고, URL이 그 계층을 그대로 보여 줘요.
- 👀 **Understanding Cloud Firestore NoSQL Data Structures › Official REST Architecture URL Mapping**: `https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/(default)/documents/{collection}`
- 👀 **Understanding Cloud Firestore NoSQL Data Structures › Document Architecture vs. Raw JSON**: Firestore는 값을 그냥 주지 않고 타입 이름으로 감싸서 줘요: `"price": { "doubleValue": 299.99 }`.
- 👀 **Understanding Cloud Firestore NoSQL Data Structures › Deconstructing the Document Rules:**: `name`: 문서의 전체 경로. id는 별도 필드가 아니라 `name`의 마지막 부분.
- 👀 **Further Reference & Official Resources**: 공식 문서 링크예요. 시험 범위는 아니에요.

</div>

> 원문 출처: https://seneca-ictoer.github.io/WEB530/I-Firebase/fb-rest-crud

💡 CRUD and REST are the universal architectural building blocks of the modern web. Mastering them empowers you to connect any frontend interface to any backend database service in existence.

To interact with Cloud Firestore without installing restrictive external software packages, we communicate with Google's servers using an architectural style called **REST** (Representational State Transfer).

**🇰🇷 한글 해설**

REST와 CRUD는 Firebase만의 개념이 아니라 **웹 전체의 공통 언어**예요.

### 📘 Core Principles of a RESTful API

An API (Application Programming Interface) that follows the formal rules of REST is referred to as a **RESTful API**. It relies on four fundamental pillars:

* **Resource Identification (URIs):** In a REST API, every piece of server data is treated as an isolated "resource" mapped to a completely unique URL path. The layout of the URL represents the actual physical hierarchy of your database collections.
* **Standard HTTP Methods:** Instead of inventing custom proprietary command strings, you manipulate remote cloud items using universal web-browser actions: `GET`, `POST`, `PATCH`, and `DELETE`.
* **Stateless Communication:** The server does not store memory of past network requests. Every single outbound request from your mobile app must contain 100% of the context, parameters, and credentials required for the server to process it.
* **Structured Data Representation:** Information flowing back and forth over the wire is packed cleanly into standard **JSON** (JavaScript Object Notation) strings.

**🇰🇷 한글 해설**

REST API의 4기둥:
1. **자원 식별(URI)**: 데이터 하나하나가 고유한 URL을 가짐. URL 구조 = DB의 컬렉션/문서 구조.
2. **표준 HTTP 메서드**: 새 명령어를 만들지 않고 `GET/POST/PATCH/DELETE`.
3. **무상태(Stateless)**: 서버는 이전 요청을 기억하지 않아요. 그래서 **요청마다** 필요한 모든 정보(토큰 포함)를 보내야 해요. 쓰기마다 `Authorization` 헤더를 붙이는 이유.
4. **JSON**으로 데이터 주고받기.

### 📘 Mapping CRUD Operations to HTTP Verbs

In database management, **CRUD** stands for **C**reate, **R**ead, **U**pdate, and **D**elete. When mapping these local database tasks over an active internet connection to Cloud Firestore, we use specific **HTTP Verbs**:

**🇰🇷 한글 해설**

CRUD = Create, Read, Update, Delete. 아래 표가 핵심이에요.

#### 📘 The Network Operations Matrix

| CRUD Action | Meaning | HTTP Verb | Firestore Endpoint Path Context |
| --- | --- | --- | --- |
| **Create** | Generates a brand-new database entry. | **`POST`** | Targets the parent collection folder. |
| **Read** | Retrieves current records from the cloud. | **`GET`** | Targets either a whole collection or a single file ID. |
| **Update** | Modifies selective fields without wiping the record. | **`PATCH`** | Targets a specific document ID. |
| **Delete** | Destroys a resource record permanently. | **`DELETE`** | Targets a specific document ID. |

**🇰🇷 한글 해설**

보내는 **대상**까지 외우세요: `POST`는 **컬렉션**(부모 폴더)에, `PATCH`와 `DELETE`는 **특정 문서 id**에, `GET`은 둘 다 가능.

### 📘 Understanding Cloud Firestore NoSQL Data Structures

Unlike older database models that store information as a flat, single string-tree, **Cloud Firestore** organizes data hierarchically into explicit **Collections** and **Documents**.

**🇰🇷 한글 해설**

Firestore는 데이터를 **컬렉션 → 문서** 계층으로 정리하고, URL이 그 계층을 그대로 보여 줘요.

#### 📘 Official REST Architecture URL Mapping

When targeting your database via network requests, your base URL string reflects this structured directory path exactly:

https://firestore.googleapis.com/v1/projects/{YOUR\_PROJECT\_ID}/databases/(default)/documents/{collection\_name}https://firestore.googleapis.com/v1/projects/\{YOUR\\_PROJECT\\_ID\}/databases/(default)/documents/\{collection\\_name\}https://firestore.googleapis.com/v1/projects/{YOUR\_PROJECT\_ID}/databases/(default)/documents/{collection\_name}

**🇰🇷 한글 해설**

`https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/(default)/documents/{collection}`
- `(default)`는 데이터베이스 ID. Firestore 만들 때 **바꾸지 말라**는 이유가 이거예요.
- 원문에 URL이 세 번 반복돼 보이는 건 웹페이지 복사 때 생긴 것이니 무시하세요.

#### 📘 Document Architecture vs. Raw JSON

When you read a document from Firestore using the native REST API, Google wraps your custom properties inside an explicit internal metadata structure called `fields`. This structure preserves explicit data types (like numbers vs. strings) across the web.

Here is an example of a raw document payload returned over HTTP from a `products` collection:

```jsx
{
  "name": "projects/my-hardware-shop/databases/(default)/documents/products/1",
  "fields": {
    "name": {
      "stringValue": "Wireless Noise-Canceling Headphones"
    },
    "price": {
      "doubleValue": 299.99
    },
    "description": {
      "stringValue": "Immersive sound with premium comfort and long battery life."
    }
  },
  "createTime": "2026-05-26T14:22:10.123456Z",
  "updateTime": "2026-05-26T16:05:45.987654Z"
}
```

**🇰🇷 한글 해설**

Firestore는 값을 그냥 주지 않고 **타입 이름으로 감싸서** 줘요: `"price": { "doubleValue": 299.99 }`. 숫자인지 문자인지를 웹 너머로 정확히 전달하려고요. 그래서 앱에서 **풀어 주는(unwrap)** 코드가 필요해요(강의의 `toBook`).

#### 📘 Deconstructing the Document Rules:

* The Resource Identifier `name`: This is the absolute, unique systemic cloud route pinpointing this single product entry within the Google ecosystem.
* The Collections Scope `products/`: The parent grouping container. It functions exactly like a root folder holding files.
* The Document ID `1`: The explicit file target containing individual data attributes.
* Typed Values Layer `fields`: Notice that Firestore explicitly tags `stringValue` for text and `doubleValue` for numeric floats. When we fetch this into our application state layer, our code will parse this metadata block to map it back out into clean, usable client data types.

**🇰🇷 한글 해설**

- `name`: 문서의 전체 경로. **id는 별도 필드가 아니라 `name`의 마지막 부분**.
- `products/`: 컬렉션.
- `1`: 문서 id.
- `fields`: 타입이 붙은 값들. `stringValue`(문자), `doubleValue`(소수), `integerValue`(정수, 문자열로 옴), `booleanValue`.
- `createTime`, `updateTime`: Firestore가 자동으로 붙임.

### 📘 Further Reference & Official Resources

To understand the core design choices behind Google's enterprise REST schemas and how parameters are structured, read through the official Google Cloud infrastructure developer documentation:

* Firestore REST API Reference Guides: [Google Cloud Firestore REST Documentation](https://firebase.google.com/docs/firestore/reference/rest)
* Structuring Documents over Web API Vectors: [Google Firestore REST API Datatypes and Methods](https://firebase.google.com/docs/firestore/reference/rest/v1/projects.databases.documents)

**🇰🇷 한글 해설**

공식 문서 링크예요. 시험 범위는 아니에요.


---

## 3. 📘 코스노트: Getting Started with Firebase

<div class="sum" data-kind="type">

**🧭 먼저 한국어로** · ⌨️ Snack에서 직접 쳐 보기

코스노트판 실습이에요. Lab 7의 Product Shop에 Firestore와 로그인을 붙여요. 강의(Reading List)와 같은 개념을 다른 앱으로 한 번 더 보는 거라, 랩 하기 전에 읽어 두면 좋아요.

**이 챕터 구성**

- 👀 **1. Create a Firebase Account and Project**: Firebase 콘솔에서 프로젝트 만들기. Get started by setting up a Firebase project(이미 있으면 Create a new Firebase project) → 이름 → AI assistance는 아무거나 → G...
- 👀 **1. Create a Firebase Account and Project › Register your App**: Settings > General > Your apps > Web(`</>`).
- 👀 **2. Set Up Cloud Firestore**: 순서 외우기: Databases & Storage > Firestore > Create database > Standard edition > database ID `(default)` 그대로 + 위치(캐나다 없음, 미국) > Start in te...
- 👀 **2. Set Up Cloud Firestore › Add a Products Collection**: Start collection `products` → Auto-ID → 필드 `name`(string), `price`(double, 소수), `description`(string).
- 👀 **3. Integrate Firebase into your Expo Router App**: SDK 설정 파일 대신 URL과 키를 한 파일에 모아 둬요.
- 👀 **3. Integrate Firebase into your Expo Router App › Configuration Setup**: `config/firebaseConfig.js`에 `firebaseConfig = { projectId, apiKey }`와 `firestoreEndpoint`.
- 👀 **4. Modify the Product Shop to Read from Firestore**: `productsAtom`을 하드코딩 배열 대신 빈 배열로 시작하고, 쓰기 전용(action) atom이 `fetch`로 받아 와서 `set`해요.
- 👀 **5. Add User Authentication**: 콘솔: Security > Authentication > Get Started > Email/Password 켜기(Email link는 끄기).

</div>

> 원문 출처: https://seneca-ictoer.github.io/WEB530/I-Firebase/fb-getting-started

This guide will walk you through setting up a Firebase account, creating a Firestore database to power your product shop application, and adding user authentication to secure your Expo Router app.

**🇰🇷 한글 해설**

Lab 7 Product Shop 프로젝트(`app/`, `store/productsAtom.ts`)를 그대로 이어서 해요. 강의는 새 프로젝트(`src/app/`)라서 **파일 경로가 다른 것**에 주의하세요.

### 📘 1. Create a Firebase Account and Project

Before writing code, you need to set up a backend project in the Firebase Console.

1. Go to the [Firebase Console](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **Get started by setting up a Firebase project** (if you already have a project, the button says **Create a new Firebase project**), enter a name (e.g., `Product-Shop-App`), accept the Firebase terms, and click **Continue**.
3. Choose whether to enable AI assistance (recommended) and click **Continue**.
4. Choose whether to enable Google Analytics (you can experiment with this later, for now turn it off) and click **Continue**.
5. Once your project is ready, click **Continue** to open your project dashboard.

**🇰🇷 한글 해설**

Firebase 콘솔에서 프로젝트 만들기. **Get started by setting up a Firebase project**(이미 있으면 Create a new Firebase project) → 이름 → AI assistance는 아무거나 → **Google Analytics 끄기** → Continue.

#### 📘 Register your App

To connect your Expo app, you need to register a Web App within your Firebase project:

1. Click on **Settings** > **General**.
2. Under **Your apps**, click **Web (`</>`)**.
3. Enter an app nickname (e.g., `Expo Shop App`) and click **Register app**. You do not need to set up Firebase Hosting.
4. Firebase will provide a `firebaseConfig` object containing API keys. **Copy this information or keep it open; you will need it shortly.**
5. Click **Continue to console**.

**🇰🇷 한글 해설**

**Settings > General > Your apps > Web(`</>`)**. 휴대폰 앱인데 "Web"인 이유: 우리 앱은 웹 방식(HTTPS fetch)으로 Firebase와 대화하니까. Hosting은 설정 안 해요. 나오는 `firebaseConfig`에서 **projectId, apiKey** 두 개만 필요해요.

### 📘 2. Set Up Cloud Firestore

Cloud Firestore is a flexible, scalable NoSQL cloud database. Let's initialize it and add some product data.

1. In the left-hand menu of the Firebase Console, navigate to **Databases & Storage** > **Firestore**.
2. Click **Create database**.
3. Select **Standard edition** and click **Next**.
4. Leave the database ID as `(default)`, because the REST URLs below use that name. Select a location closest to your users and click **Next**. *There are no Canadian locations available, so choose United States.*
5. Choose **Start in test mode** so you can easily read/write data during development. Click **Next**.
6. Leave **Scheduled backups** off. Backups need the paid Blaze plan, so ignore the **Upgrade project** link. Click **Create**.

**🇰🇷 한글 해설**

순서 외우기: **Databases & Storage > Firestore > Create database > Standard edition > database ID `(default)` 그대로 + 위치(캐나다 없음, 미국) > Start in test mode > Scheduled backups 끄기(Blaze 유료 플랜 필요) > Create**.

#### 📘 Add a Products Collection

1. Click **Start collection** and name it `products`. Click **Next**.
2. Add a document with an **Auto-ID** and add the fields for a product:
   * `name` (string): e.g., "Wireless Noise-Canceling Headphones"
   * `price` (double, a number with decimals): e.g., `299.99`
   * `description` (string): e.g., "Immersive sound with premium comfort and long battery life."
3. Click **Save**, then click **Add document** to add a few more products the same way, with the same three fields. Your products from last week's lab are a good start.

**🇰🇷 한글 해설**

Start collection `products` → Auto-ID → 필드 `name`(string), `price`(**double**, 소수), `description`(string). 필드 이름은 문서마다 **철자까지 똑같이**. Lab 7 상품을 그대로 넣으면 돼요.

### 📘 3. Integrate Firebase into your Expo Router App

This tutorial assumes you have already completed the [Expo Router example](https://seneca-ictoer.github.io/WEB530/H-Expo/expo-router). You will build upon this example.

To interact with Cloud Firestore and manage user registration without introducing bulky external software packages, we communicate with Google's servers using an architectural style called **REST**. Instead of an SDK config file, we manage our connections using standard HTTPS network requests.

**🇰🇷 한글 해설**

SDK 설정 파일 대신 **URL과 키를 한 파일**에 모아 둬요.

#### 📘 Configuration Setup

Create a file named `firebaseConfig.js` inside a `/config` folder to centrally store your project identifiers and credentials retrieved from Step 1:

```jsx
// Store project metadata for endpoint interpolation
export const firebaseConfig = {
  projectId: 'YOUR_PROJECT_ID',
  apiKey: 'YOUR_WEB_API_KEY', // Found in Settings > General
};

// Base REST path targeting document root resources
export const firestoreEndpoint = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
```

**🇰🇷 한글 해설**

`config/firebaseConfig.js`에 `firebaseConfig = { projectId, apiKey }`와 `firestoreEndpoint`. 강의의 `src/firebase/config.ts`(PROJECT_ID, API_KEY, FIRESTORE_URL, AUTH_URL)와 **역할이 같아요**. 이름만 다를 뿐.

### 📘 4. Modify the Product Shop to Read from Firestore

Update your Jotai Atom `/store/productsAtom.ts`. Instead of initializing with hardcoded items, add a Jotai action atom to handle the asynchronous REST stream and update the state.

```jsx
import { atom } from 'jotai';
import { firestoreEndpoint } from '@/config/firebaseConfig';

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

// 1. Core atom holding the current array of products
export const productsAtom = atom<Product[]>([]);

// 2. Writable action atom to fetch data from Firestore REST API and update the store
export const fetchProductsAtom = atom(null, async (get, set) => {
  try {
    const response = await fetch(`${firestoreEndpoint}/products`);
    const data = await response.json();

    if (data.documents) {
      const formattedData: Product[] = data.documents.map((doc: any) => {
        const docId = doc.name.split('/').pop();
        return {
          id: docId,
          name: doc.fields.name?.stringValue || 'Unknown Product',
          // Handles both integer and float formats from Firestore REST endpoints
          price: parseFloat(doc.fields.price?.doubleValue || doc.fields.price?.integerValue || '0'),
          description: doc.fields.description?.stringValue || '',
        };
      });

      // Write parsed data directly into the core atom
      set(productsAtom, formattedData);
    }
  } catch (error) {
    console.error('Failed to sync Firestore products to Jotai:', error);
  }
});
```

Update your product shop screen layout `app/(tabs)/products/index.tsx`.

* Your screen should check if the store is empty when mounting.
* If it is, run the atom setter action using useSetAtom.
* We can also add a clean loading state using native components.

```jsx
import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAtomValue, useSetAtom } from 'jotai';
import { productsAtom, fetchProductsAtom } from '@/store/productsAtom';

export default function ShopScreen() {
  // Read the product list directly from your global Jotai store
  const products = useAtomValue(productsAtom);
  // Get the modifier function to dispatch our REST fetch sequence
  const fetchProducts = useSetAtom(fetchProductsAtom);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadInitialData() {
      // Only show spinner and fetch if the store hasn't been filled yet
      if (products.length === 0) {
        setLoading(true);
        await fetchProducts();
        setLoading(false);
      }
    }
    loadInitialData();
  }, [products, fetchProducts]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <Text style={styles.heading}>Available Hardware</Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          // Link navigates completely outside the tab directory to the product stack folder
          <Link href={`/products/${item.id}`} asChild>
            <TouchableOpacity style={styles.card}>
              <View style={styles.infoContainer}>
                <Text style={styles.prodName}>{item.name}</Text>
                {/* Dynamically formatting the numeric price from the atom */}
                <Text style={styles.prodPrice}>${item.price.toFixed(2)}</Text>
              </View>
              <Text style={styles.arrow}>View →</Text>
            </TouchableOpacity>
          </Link>
        )}
        ListEmptyComponent={
          !loading && <Text style={styles.emptyText}>No hardware options available.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, backgroundColor: '#f5f5f7' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f7' },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 16,
    color: '#1c1c1e',
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  infoContainer: {
    flex: 1,
    paddingRight: 8,
  },
  prodName: { fontSize: 16, fontWeight: '600', color: '#1c1c1e' },
  prodPrice: { fontSize: 14, color: '#007AFF', marginTop: 4 },
  arrow: { color: '#8e8e93', fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#8e8e93', fontSize: 16 },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

**🇰🇷 한글 해설**

`productsAtom`을 하드코딩 배열 대신 빈 배열로 시작하고, **쓰기 전용(action) atom**이 `fetch`로 받아 와서 `set`해요. 목록, 상세, Settings 화면은 **atom만 읽으니까 하나도 안 바꿔도** 따라와요. Lab 7에서 "상품은 atom 한 곳에만"을 강조한 이유가 여기서 나와요. `doubleValue`를 `Number`로 풀고, id는 `name`의 끝에서.

### 📘 5. Add User Authentication

To secure the application and track who is interacting with your app, we use Google's secure HTTP REST Identity Toolkit.

**Enable Email/Password in Console**

1. In the Firebase Console, navigate to **Security** > **Authentication**.
2. Click **Get Started**.
3. Under **Sign-in providers**, select **Email/Password**.
4. Enable the feature and click **Save**.

* *Do not enable **Email Link (passwordless sign-in)**.*

**Create `store/authAtom.ts`**

```jsx
import { atom } from 'jotai';

/**
 * Global state atom that stores the active user's session token.
 * * State Breakdown:
 * - string: The active JSON Web Token (JWT) returned from the Firebase REST API.
 * - null: Means the user is unauthenticated (signed out / no session).
 */
export const authAtom = atom<string | null>(null);
```

**Create a Registration & Login Actions using `fetch`**

Create a user interface screen file at `app/auth.tsx`. This file contains both our asynchronous network `fetch` requests to Google's Identity Toolkit and the standard text inputs and buttons needed for the form.

When a user authenticates successfully, Google replies with a secure JSON Web Token `idToken`, which we save directly into our global Jotai state to unlock the application.

```jsx
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { useSetAtom } from 'jotai';
import { authAtom } from '../store/authAtom'; // Adjust path as needed
import { firebaseConfig } from '../config/firebaseConfig'; // Adjust path as needed

interface AuthResponseData {
  idToken: string;
  email: string;
  refreshToken: string;
  expiresIn: string;
  localId: string;
  registered?: boolean;
}

interface AuthErrorResponse {
  error: { message: string };
}

// Expo Router REQUIRES a default export component for files in the app/ directory
export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const setAuthToken = useSetAtom(authAtom);

  const handleRegister = async () => {
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${firebaseConfig.apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      });
      const data: AuthResponseData | AuthErrorResponse = await response.json();

      if (response.ok) {
        setAuthToken((data as AuthResponseData).idToken);
      } else {
        Alert.alert('Registration Error', (data as AuthErrorResponse).error.message);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogin = async () => {
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseConfig.apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      });
      const data: AuthResponseData | AuthErrorResponse = await response.json();

      if (response.ok) {
        setAuthToken((data as AuthResponseData).idToken);
      } else {
        Alert.alert('Login Error', (data as AuthErrorResponse).error.message);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Account Access</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={handleRegister}>
        <Text style={styles.secondaryButtonText}>Create Account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondaryButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#007AFF' },
  secondaryButtonText: { color: '#007AFF', fontSize: 16, fontWeight: '600' },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

💡 `Alert.alert` does nothing in the browser preview. If you test on the web and a sign-in fails (wrong password, a password under 6 characters, an email that already has an account), the screen just stays as it is. Test sign-in errors on your phone, or add a `console.log` next to each `Alert.alert` and watch the browser console.

**Listening to Auth State with Jotai in Expo Router**

When working over the native REST API, there is no automatic continuous background connection tracking session changes. Instead, we use a shared global Jotai atom state container to watch our token.

Update your root layout context file `app/_layout.tsx` to intercept changes to the global atom state dynamically. Replace the whole file with the code below. It is the template's root layout with three additions: the Jotai and router imports, the redirect logic in `RootLayoutNav`, and the `auth` screen in the `<Stack>`.

```jsx
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import { useAtomValue } from 'jotai';
import { authAtom } from '@/store/authAtom'; // Adjust this import alias path if necessary

import { useColorScheme } from '@/components/useColorScheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  // 1. Monitor the global authentication token string from Jotai
  const authToken = useAtomValue(authAtom);
  const segments = useSegments();
  const router = useRouter();

  // 2. Navigation mounting safety state gate
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // 3. Track state changes and conditionally reroute the user context boundary
  useEffect(() => {
    if (!hasMounted) return;

    // Check if the student is currently viewing a screen inside the auth folder layout context
    const inAuthGroup = segments[0] === 'auth';

    if (!authToken && !inAuthGroup) {
      // If no REST token string is present in memory, drop them back to the login screen
      router.replace('/auth');
    } else if (authToken && inAuthGroup) {
      // If a valid token exists and they try to visit login, push them into the main catalog tabs
      router.replace('/products');
    }
  }, [authToken, segments, hasMounted]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* Main Application Tabs layout container */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Authentication Entry Screen */}
        <Stack.Screen name="auth" options={{ headerShown: false, title: 'Login' }} />
        {/* Modals & Stack Subdirectories */}
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

**🇰🇷 한글 해설**

- 콘솔: **Security > Authentication > Get Started > Email/Password 켜기**(Email link는 끄기).
- `store/authAtom.ts`: `atom<string | null>(null)`, 토큰 문자열 또는 null.
- `app/auth.tsx`에서 `fetch`로 signUp/signInWithPassword → `idToken`을 atom에 저장.
- 코스노트는 `useSegments` + `router.replace` + effect로 화면을 바꾸지만, 강의는 더 짧은 **`Stack.Protected`**를 써요. 둘 다 "토큰이 있으면 탭, 없으면 로그인"이라는 같은 일이에요.


---

## 4. 📘 코스노트: Firebase Authentication

<div class="sum" data-kind="read">

**🧭 먼저 한국어로** · 👀 읽고 이해하기 (타이핑 안 해도 돼요)

Firebase Authentication을 REST로 쓰는 구조 설명이에요. 엔드포인트 이름과 에러 메시지, 토큰 흐름이 시험에 나와요.

**이 챕터 구성**

- 👀 **The REST Identity Toolkit Architecture**: SDK 리스너 없이, Web API Key를 붙인 `POST` 요청 두 종류로 끝나요.
- 👀 **The REST Identity Toolkit Architecture › 1. Creating an Account (Sign Up)**: `POST .../accounts:signUp?key=API_KEY`
- 👀 **The REST Identity Toolkit Architecture › 2. Validating Credentials (Sign In)**: `POST .../accounts:signInWithPassword?key=API_KEY`
- 👀 **Managing Session State with Jotai**: 토큰을 Jotai atom에 넣고, 레이아웃이 그 atom을 읽어서 "토큰 없음 → 로그인 화면 / 있음 → (tabs)"를 결정해요.
- 👀 **Step-by-Step Implementation Strategy**: 콘솔에서 Web API Key 찾기. 2. `store/authAtom.ts`.

</div>

> 원문 출처: https://seneca-ictoer.github.io/WEB530/I-Firebase/fb-auth

Building a secure authentication system from scratch is notoriously difficult and risky. It requires setting up encryption layers, securely hashing passwords on a database server, generating random session tokens, and writing complex token expiration listeners.

**Firebase Authentication** provides an end-to-end, bank-grade user identity solution out of the box. Google securely handles password storage, hashing algorithms, and token provisioning on their servers so you can focus entirely on building your client application experience.

**🇰🇷 한글 해설**

로그인을 직접 만들면 암호화, 비밀번호 해싱, 토큰 발급, 만료 처리를 다 해야 해요. Firebase Auth는 이걸 **Google 서버**가 해 줘요.

### 📘 The REST Identity Toolkit Architecture

Because we are keeping our Expo application completely free of heavy, platform-specific native dependencies, we interact directly with Google's cloud identity gateway using standard HTTP `POST` requests.

Instead of an ongoing background listener client, our authentication workflow relies on a secure exchange of network payloads using your project's unique **Web API Key**:

**🇰🇷 한글 해설**

SDK 리스너 없이, **Web API Key**를 붙인 `POST` 요청 두 종류로 끝나요. 서버 이름이 Firestore와 **다른** `identitytoolkit.googleapis.com`이라 config에 `AUTH_URL`을 따로 둬요.

#### 📘 1. Creating an Account (Sign Up)

When a user submits a registration form, your application sends a `POST` request to Google's registration endpoint with their plaintext credentials:

* **Endpoint:** `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=YOUR_WEB_API_KEY`
* **Payload Sent:** A JSON object containing `email`, `password`, and a boolean flag `returnSecureToken: true`.
* **The Response:** Firebase validates the password complexity, generates a permanent unique User ID (`localId`), and returns a secure, signed temporary session token.

**🇰🇷 한글 해설**

- `POST .../accounts:signUp?key=API_KEY`
- body: `{ email, password, returnSecureToken: true }`
- 응답: 고유 사용자 id `localId` + 임시 세션 토큰 `idToken`.

#### 📘 2. Validating Credentials (Sign In)

When an existing user returns to log into your application, you send a `POST` request to the verification node:

* **Endpoint:** `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=YOUR_WEB_API_KEY`
* **The Response:** Firebase evaluates the email and password combination.
  + If valid, it returns a `200 OK` code containing a fresh token string.
  + If invalid, it rejects the request with standard error messages like `EMAIL_NOT_FOUND` or `INVALID_PASSWORD` which you can catch and display directly to the user as form validation warnings.

**🇰🇷 한글 해설**

- `POST .../accounts:signInWithPassword?key=API_KEY`
- 성공 200 + 새 토큰, 실패 시 에러 메시지. 코스노트는 `EMAIL_NOT_FOUND`, `INVALID_PASSWORD`라고 쓰지만, 현재 Firebase는 둘을 합쳐 **`INVALID_LOGIN_CREDENTIALS`**로 답해요(강의 노트 기준). 어느 쪽이 틀렸는지 알려 주지 않아야 남의 계정 존재 여부를 알아낼 수 없으니까요.

### 📘 Managing Session State with Jotai

When using the raw REST API, we pipe the server's HTTP JSON response directly into our shared **Jotai State Layer**.

We establish a global `authAtom` that tracks the presence of the user's session token:

```jsx
              ┌───────────────────────────┐
              │   User Launches App       │
              └─────────────┬─────────────┘
                            │
             Is an auth token in Jotai?
                            │
           ┌────────────────┴────────────────┐
           ▼ NO                              ▼ YES
┌──────────────────────────────┐  ┌──────────────────────────────┐
│  Render Login Screen         │  │  Render Main (tabs) Router   │
│  (Blocks access to hardware) │  │  (Full access to catalog)    │
└──────────────────────────────┘  └──────────────────────────────┘
```

By binding our layout directly to a Jotai atom, we achieve an instant, smooth user transition. The moment the token atom is updated via a successful `fetch()` login action, the interface automatically hides the public login forms and displays the protected native product catalog views.

**🇰🇷 한글 해설**

토큰을 **Jotai atom**에 넣고, 레이아웃이 그 atom을 읽어서 "토큰 없음 → 로그인 화면 / 있음 → (tabs)"를 결정해요. 로그인 `fetch`가 성공해 atom이 바뀌는 순간 화면이 **자동으로** 바뀌어요(따로 navigate 안 함).

### 📘 Step-by-Step Implementation Strategy

In our upcoming coding lab, we will implement this architecture across the following steps:

1. **Retrieve Your Web API Key:** Locate your unique credential inside your Firebase Console project settings dashboard.
2. **Create the Auth Atom:** Establish a state file (`store/authAtom.ts`) to track the current user's token string and localized ID.
3. **Build the Network Login Action:** Write an asynchronous JavaScript utility using `fetch` to pass form payloads directly to Google's Identity endpoints.
4. **Configure Conditional Routing:** Update your root layout file to read the Jotai store value and dynamically swap user screen contexts based on their real-time authentication status.
5. **Implement Sign-Out:** Add a control action that clears out the stored Jotai state, instantly dropping the client back to the public login screen.

**🇰🇷 한글 해설**

1. 콘솔에서 Web API Key 찾기. 2. `store/authAtom.ts`. 3. `fetch` 로그인 함수. 4. 루트 레이아웃에서 atom 보고 화면 바꾸기. 5. 로그아웃 = atom을 비우기(`null`). **서버에 요청 안 해요.**


---

## 5. 💻 인클래스 예제: Week 10.1 - Notes and Examples

<div class="sum" data-kind="type">

**🧭 먼저 한국어로** · ⌨️ Snack에서 직접 쳐 보기

교수님 Week 10 라이브 코딩이에요. 새 프로젝트 Reading List: 책 목록 읽기 → 상세 → 로그인 → 추가/삭제 → 보안 규칙. 파일은 config.ts, books.ts(firebase), auth.ts, store/books.ts, store/user.ts, 화면 4개예요.

**이 챕터 구성**

- 👀 **Firebase and Cloud Firestore**: Firebase, Firestore, CRUD 표 정리예요. 코스노트 fb-intro와 같은 내용을 짧게.
- ⌨️ **[Firebase Project Setup](#practice-1)**:  (⌨️ Firebase 콘솔에서 프로젝트를 만들고, Web 앱을 등록하고, Firestore를 test mode로 만들기)
- ⌨️ **[Firebase Project Setup › Create the Project](#practice-2)**:  (⌨️ Get started by setting up a Firebase project, 이름 reading-list, Analytics 끄기)
- ⌨️ **[Firebase Project Setup › Register a Web App](#practice-3)**:  (⌨️ Settings > General > Your apps > Web, projectId와 apiKey 복사)
- ⌨️ **[Firebase Project Setup › Create the Database](#practice-4)**:  (⌨️ Databases & Storage > Firestore > Create database > Standard > (default) + 미국 > test mode > 백업 끄기)
- ⌨️ **[Expo Project Setup](#practice-5)**:  (⌨️ npx create-expo-app@latest books --template default@sdk-58, reset-project(n), npm install jotai, output single)
- ⌨️ **Example: Reading Books**: Firestore에서 책을 읽어 목록과 상세에 보여 주는 첫 예제예요.
- ⌨️ **[Example: Reading Books › Starter Code](#practice-6)**:  (⌨️ src/firebase/config.ts에 PROJECT_ID, API_KEY, FIRESTORE_URL, AUTH_URL 만들기 (내 값으로 바꾸기))
- ⌨️ **[Example: Reading Books › Step 1 - Add Books and See Them](#practice-7)**:  (⌨️ 콘솔에서 books 컬렉션에 책 3권 추가 후 컬렉션 URL을 브라우저로 열어 JSON 보기)
- ⌨️ **[Example: Reading Books › Step 2 - Fetch and Unwrap the Books](#practice-8)**:  (⌨️ src/firebase/books.ts에 Book, FirestoreDocument, toBook, getBooks, getBook)
- ⌨️ **[Example: Reading Books › Step 3 - Show the List](#practice-9)**:  (⌨️ src/store/books.ts의 booksAtom과 loadBooksAtom, index.tsx 목록(로딩/에러/재시도), _layout 제목)
- ⌨️ **[Example: Reading Books › Step 4 - One Book](#practice-10)**:  (⌨️ src/app/books/[id].tsx에서 getBook(id)로 한 권 불러오기)
- 👀 **Example: Reading Books › What to Show**: 404, 콘솔 수정 반영, 잘못된 컬렉션/프로젝트 실험이에요.
- ⌨️ **Example: Signing In**: Firebase Authentication으로 가입, 로그인, 화면 보호, 로그아웃을 붙여요.
- ⌨️ **[Example: Signing In › Turn On Email Sign-In](#practice-11)**:  (⌨️ Security > Authentication > Get started > Email/Password 켜기)
- ⌨️ **[Example: Signing In › Step 1 - Sign Up and Sign In Requests](#practice-12)**:  (⌨️ src/firebase/auth.ts의 sendCredentials, signUp, signIn과 src/store/user.ts의 userAtom)
- ⌨️ **[Example: Signing In › Step 2 - The Sign-In Screen](#practice-13)**:  (⌨️ src/app/sign-in.tsx, submit(signIn)과 submit(signUp) 버튼 두 개)
- ⌨️ **[Example: Signing In › Step 3 - Protect the Screens](#practice-14)**:  (⌨️ _layout.tsx를 Stack.Protected 두 개(guard user !== null / user === null)로)
- ⌨️ **[Example: Signing In › Step 4 - Sign Out](#practice-15)**:  (⌨️ index.tsx에 useAtom(userAtom)과 ListFooterComponent의 Sign Out 버튼)
- 👀 **Example: Signing In › What to Show**: 에러 메시지, 콘솔 Users, 새로고침하면 로그아웃되는 이유예요.
- ⌨️ **Example: Adding and Deleting**: POST와 DELETE에 토큰을 실어 보내고, 보안 규칙으로 막아 봐요.
- ⌨️ **[Example: Adding and Deleting › Step 1 - Add a Book](#practice-16)**:  (⌨️ NewBook, toFields, addBook(POST + Bearer), src/app/add.tsx, 헤더 Add 버튼)
- ⌨️ **[Example: Adding and Deleting › Step 2 - Delete a Book](#practice-17)**:  (⌨️ deleteBook(DELETE), [id].tsx에 remove와 Delete 버튼)
- ⌨️ **[Example: Adding and Deleting › Step 3 - Only Signed-In Users Can Write](#practice-18)**:  (⌨️ Firestore Rules 탭에 read true / write request.auth != null 규칙 Publish)
- 👀 **Example: Adding and Deleting › What to Show**: Authorization 줄을 빼면 403이 나는지 확인하는 실험이에요.
- 👀 **Example: Adding and Deleting › Finished Code**: 파일 9개 완성본이에요. 막히면 파일 하나씩 비교하세요.
- 👀 **Firebase Checklist**: 교수님 요약이에요. 시험 직전에 꼭 보세요.

</div>

> 원문 출처: github.com/nick-romanidis/web530-2267-nsa  week-10.1-notes.md

### 💻 Firebase and Cloud Firestore

- So far our data has lived in the app (a hard-coded array) or come from someone else's API (jsonplaceholder in Week 5). Today the app gets a database of its own that it can read **and** write.
- **Firebase** is Google's Backend-as-a-Service: a database, user accounts, file storage and hosting that Google runs for you. There is no server to write or deploy.
- **Cloud Firestore** is Firebase's database. It stores **documents** (one record, a set of named fields, like one book) inside **collections** (a group of documents, like `books`). Each document has an id.
- Firestore has a **REST API**: every collection and every document has its own URL, and you use it with `fetch`, exactly as you used jsonplaceholder. That is how we use it in this course. Google also publishes a `firebase` npm package that wraps these requests in its own functions. We skip it so you can see the real requests, and so nothing in the app is new except the URLs.
- The HTTP method says what you want to do with a URL. Together the four are called **CRUD**:

| CRUD   | HTTP method | URL                    | Example                     |
| :----- | :---------- | :--------------------- | :-------------------------- |
| Create | `POST`      | the collection         | add a book                  |
| Read   | `GET`       | the collection, or one document | list the books, or open one |
| Update | `PATCH`     | one document           | change a book's page count  |
| Delete | `DELETE`    | one document           | remove a book               |

- Today's app is a **Reading List**: a list of books from Firestore, a details screen for each one, sign-in with Firebase Authentication, and screens to add and delete books. We build it in a **new project**, not in last week's shop. The Docusaurus [Getting Started with Firebase](https://seneca-ictoer.github.io/WEB530/I-Firebase/fb-getting-started) page does the same steps on the Product Shop, if you want a second example.

**🇰🇷 한글 해설**

- 지금까지 데이터: 앱 안 배열(하드코딩) 또는 남의 API(Week 5 jsonplaceholder, 읽기만). 오늘은 **내 DB**에 **읽고 쓰기**.
- Firestore: **document**(필드 묶음, 책 한 권)가 **collection**(`books`) 안에. 문서마다 id.
- 모든 컬렉션과 문서에 URL이 있어서 `fetch`로 써요. `firebase` npm 패키지는 일부러 안 써요(진짜 요청을 보려고).
- 오늘 앱 **Reading List**는 지난주 shop이 아니라 **새 프로젝트**예요.

<div class="pt" id="practice-1"></div>

### 💻 Firebase Project Setup

- Do this part in the browser, in the Firebase console. You need a Google account. The console changes its menus from time to time, so a label may differ slightly from these notes.

**🇰🇷 한글 해설**

브라우저(Firebase 콘솔)에서 하는 부분. 메뉴 이름이 가끔 바뀌니 비슷한 걸 찾으면 돼요.

<div class="pt" id="practice-2"></div>

#### 💻 Create the Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com/) and sign in.
2. Click **Get started by setting up a Firebase project**. If you already have a project, the button says **Create a new Firebase project** instead. Enter a name such as `reading-list`, accept the terms and click **Continue**.
3. Turn AI assistance on or off (either is fine) and click **Continue**.
4. Turn **Google Analytics off**. We do not need it. Click **Create project**, then **Continue** when it is ready.

**🇰🇷 한글 해설**

1. console.firebase.google.com 로그인
2. **Get started by setting up a Firebase project**(이미 있으면 Create a new Firebase project), 이름 `reading-list`, Continue
3. AI assistance 아무거나
4. **Google Analytics 끄기** → Create project

<div class="pt" id="practice-3"></div>

#### 💻 Register a Web App

- The app talks to Firebase over the web, so Firebase needs to know it as a **web** app, even though it runs on a phone.

1. In the left menu, under **Project Overview**, click **Settings**, then **General**.
2. Under **Your apps**, click the **Web** icon (`</>`).
3. Enter a nickname such as `Reading List App` and click **Register app**. Do not set up Firebase Hosting.
4. Firebase shows a `firebaseConfig` object. You need two values from it: `projectId` and `apiKey`. The project ID is usually the name you typed plus a few extra characters, like `reading-list-1a2b3`, so copy it rather than typing the name. You can come back to **Settings**, **General** to see them again at any time.
5. Click **Continue to console**.

- The API key is not a password. It only tells Google which project a request is for, and it ends up inside every copy of your app. What protects your data is the **security rules**, which you set at the end of today.

**🇰🇷 한글 해설**

- 앱은 웹 방식으로 Firebase와 대화하니 **Web** 앱으로 등록(휴대폰에서 돌아가도).
- `firebaseConfig`에서 **projectId**와 **apiKey**만 필요. projectId는 `reading-list-1a2b3`처럼 뒤에 글자가 붙으니 **복사**하세요.
- **API key는 비밀번호가 아니에요.** 어느 프로젝트로 가는 요청인지만 알려 주고, 앱의 모든 복사본에 들어가요. 데이터를 지키는 건 오늘 마지막에 할 **보안 규칙**. (시험 단골 O/X)

<div class="pt" id="practice-4"></div>

#### 💻 Create the Database

1. In the left menu, open **Databases & Storage**, then **Firestore**.
2. Click **Create database**.
3. Choose **Standard edition** and click **Next**.
4. Leave the database ID as `(default)`: the app's URLs use that name. Choose a location. There are no Canadian locations, so pick one in the United States. Click **Next**.
5. Choose **Start in test mode** and click **Next**.
6. Leave **Scheduled backups** off. Backups need the paid Blaze plan, so ignore the **Upgrade project** link. Click **Create**.

- **Test mode** lets anyone who knows your project ID read and write the database for the next 30 days. That makes development easy, and it is why you never put real or personal data in a test-mode database. At the end of today we replace it with proper rules.

**🇰🇷 한글 해설**

**Databases & Storage > Firestore > Create database > Standard edition > ID `(default)` 그대로(앱 URL이 이 이름을 씀) + 미국 위치 > Start in test mode > Scheduled backups 끄기(Blaze 유료) > Create**.

**Test mode** = 프로젝트 ID를 아는 **누구나 30일 동안** 읽고 쓰기. 그래서 진짜 개인 데이터 금지, 마지막에 규칙으로 교체.

<div class="pt" id="practice-5"></div>

### 💻 Expo Project Setup

- Create a new project, the same way as last week. If anything here is unfamiliar, the Week 9 notes explain each step.

```bash
npx create-expo-app@latest books --template default@sdk-58
cd books
npm run reset-project
npm install jotai
```

- Answer **n** when `reset-project` asks about moving the demo files.
- Open `app.json` and change `"output": "server"` to `"output": "single"` in the `"web"` section.
- Start the server with `npx expo start` and press **w**. On a phone on the college Wi-Fi, use `npx expo start --tunnel`.
- `fetch` to Firebase works the same in the browser and on a phone. Everything today can be shown in the browser.
- If a red screen says `[Refresh] Expected to find the updated module.`, your code is fine: the live reload lost track of a file, often the first time a file imports a package. Reload the page (or press **r** in the terminal). If it comes back, stop the server and start it with `npx expo start -c`, which clears its cache.

**🇰🇷 한글 해설**

Week 9와 같아요: `--template default@sdk-58` → `reset-project`(n) → `npm install jotai` → `app.json` output `"single"` → `npx expo start` + **w**.

Firebase `fetch`는 브라우저와 휴대폰에서 똑같이 동작해서 오늘 건 전부 브라우저로 보여 줄 수 있어요.

빨간 화면 `[Refresh] Expected to find the updated module.`은 **코드 문제가 아니에요**. 새로고침(r), 반복되면 `npx expo start -c`(캐시 지우기).

### 💻 Example: Reading Books

- Connect the app to your project, add some books in the console, and show them in a list.

**🇰🇷 한글 해설**

목표: 콘솔에 책을 넣고 → 앱이 `GET`으로 읽어 → 목록과 상세에 표시.

#### 💻 Starter Code

- Your project's settings go in one file, so no other file has to know them. In `src`, create a folder `firebase` and a file `src/firebase/config.ts`. Replace both placeholder values with your own `projectId` and `apiKey` from **Settings**, **General**. `your-project-id` is not a real project.


<p class="typeit" id="practice-6">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/firebase/config.ts에 PROJECT_ID, API_KEY, FIRESTORE_URL, AUTH_URL 만들기 (내 값으로 바꾸기)</p>

```ts
// From the Firebase console: Settings, General, Your apps.
export const PROJECT_ID = "your-project-id";
export const API_KEY = "your-web-api-key";

// Every Firestore request starts here, then adds a collection and maybe a document id.
export const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// Sign up and sign in go to Firebase Authentication, a different Google server.
export const AUTH_URL = "https://identitytoolkit.googleapis.com/v1/accounts";
```

- `FIRESTORE_URL` is the address of your database. A collection's URL is `FIRESTORE_URL` plus `/books`, and a document's URL adds its id: `/books/abc123`.
- `config.ts` is not a screen, so it goes in `src/firebase/`, next to `app/`, not inside it.

**🇰🇷 한글 해설**

`src/firebase/config.ts`에 설정을 **한 파일에만**:
- `PROJECT_ID`, `API_KEY`: 내 값으로 교체. `your-project-id`는 진짜 프로젝트가 아니에요.
- `FIRESTORE_URL` = `.../projects/${PROJECT_ID}/databases/(default)/documents`. 컬렉션은 `+ "/books"`, 문서는 `+ "/books/abc123"`.
- `AUTH_URL` = `https://identitytoolkit.googleapis.com/v1/accounts`. 로그인은 **다른 Google 서버**.
- 화면이 아니라서 `src/app/` 밖 `src/firebase/`에.

#### 💻 Step 1 - Add Books and See Them

- In the console, open **Firestore**, click **Start collection** and name it `books`. Click **Next**.
- Click **Auto-ID** for the document ID, then add three fields:
  - `title`, type **string**, for example `The Hobbit`
  - `author`, type **string**, for example `J.R.R. Tolkien`
  - `pages`, type **int64** (a whole number), for example `310`
- Click **Save**. Then click **Add document** and add two more books the same way, with the same three field names, spelled exactly the same:
  - `Dune`, `Frank Herbert`, `412`
  - `Station Eleven`, `Emily St. John Mandel`, `333`
- Before writing any code, look at what Firestore sends. Copy this URL into a new browser tab, then **replace `your-project-id` with your own project ID** (**Settings**, **General**, **Project ID**):


<p class="typeit" id="practice-7">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: 콘솔에서 books 컬렉션에 책 3권 추가 후 컬렉션 URL을 브라우저로 열어 JSON 보기</p>

```jsx
https://firestore.googleapis.com/v1/projects/your-project-id/databases/(default)/documents/books
```

- If the page shows a `403` error that says `Cloud Firestore API has not been used in project your-project-id`, the placeholder is still in the URL: Firestore went looking for a project whose ID is literally `your-project-id`. The same mistake in `config.ts` makes the app show its error screen.
- The browser does a `GET` and shows the JSON. One document looks like this:

```json
{
  "name": "projects/reading-list-1a2b3/databases/(default)/documents/books/EDt3mPzkcwlGMDYGaaro",
  "fields": {
    "title": { "stringValue": "The Hobbit" },
    "author": { "stringValue": "J.R.R. Tolkien" },
    "pages": { "integerValue": "310" }
  },
  "createTime": "2026-11-19T19:17:02.471219Z",
  "updateTime": "2026-11-19T19:17:02.471219Z"
}
```

- Three things to notice:
  - The id is not a field of its own. It is the last part of `name`, after the final `/`.
  - Every value is wrapped in an object that says its type: `stringValue`, `integerValue`, `doubleValue` (a number with decimals), `booleanValue`.
  - The whole number `310` arrives as the **string** `"310"`. An int64 can be bigger than a JavaScript number can hold exactly, so Firestore sends it as text. The app has to turn it back into a number.
- The list is in the `documents` array of the response. A collection with no documents comes back as `{}`, with no `documents` at all.

**🇰🇷 한글 해설**

- 콘솔: Start collection `books` → **Auto-ID** → 필드 `title`(string), `author`(string), `pages`(**int64**, 정수). 3권, 필드 이름 철자 똑같이.
- 코드 전에 컬렉션 URL을 **브라우저 주소창**에 열어서 JSON 직접 보기(브라우저 = `GET`).
- `403 Cloud Firestore API has not been used in project your-project-id` → 자리표시자를 안 바꾼 것.

JSON에서 볼 3가지 (시험 단골):
1. **id는 필드가 아니라 `name`의 마지막 `/` 뒤**.
2. 모든 값이 **타입 객체로 감싸져** 있음: `stringValue`, `integerValue`, `doubleValue`, `booleanValue`.
3. 정수 `310`이 **문자열 `"310"`**으로 옴. int64가 JS number로 정확히 못 담을 만큼 클 수 있어서.

목록은 응답의 `documents` 배열. **빈 컬렉션은 `{}`**(documents 자체가 없음).

#### 💻 Step 2 - Fetch and Unwrap the Books

- The screens should work with plain books (`{ id, title, author, pages }`), not Firestore's wrapped shape. One file does the unwrapping, so no screen ever sees it. Create `src/firebase/books.ts`.


<p class="typeit" id="practice-8">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/firebase/books.ts에 Book, FirestoreDocument, toBook, getBooks, getBook</p>

```ts
import { FIRESTORE_URL } from "./config";

export interface Book {
  id: string;
  title: string;
  author: string;
  pages: number;
}

// What Firestore sends for one document. Every field is wrapped in an
// object that names its type, and whole numbers arrive as strings.
interface FirestoreDocument {
  name: string;
  fields?: {
    title?: { stringValue: string };
    author?: { stringValue: string };
    pages?: { integerValue: string };
  };
}

// Unwrap one Firestore document into a plain Book.
function toBook(doc: FirestoreDocument): Book {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop()!,
    title: fields.title?.stringValue ?? "Untitled",
    author: fields.author?.stringValue ?? "Unknown author",
    pages: Number(fields.pages?.integerValue ?? 0),
  };
}

// GET the whole collection.
export async function getBooks(): Promise<Book[]> {
  const res = await fetch(`${FIRESTORE_URL}/books`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // An empty collection comes back as {}, with no documents array.
  const docs: FirestoreDocument[] = data.documents ?? [];
  return docs.map(toBook).sort((a, b) => a.title.localeCompare(b.title));
}

// GET one document. Firestore answers 404 when there is no such id.
export async function getBook(id: string): Promise<Book | null> {
  const res = await fetch(`${FIRESTORE_URL}/books/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}
```

- `Book` is the plain shape the screens use. `FirestoreDocument` describes what Firestore sends, so TypeScript can check the unwrapping. Its fields are optional (`?`) because a document made by hand in the console might be missing one.
- `toBook` does the unwrapping: the id from the end of `name`, each value out of its wrapper, and `Number(...)` for the page count. `??` supplies a default when a field is missing, so one bad document does not crash the list.
- `getBooks` is the Week 5 fetch: check `res.ok`, throw so the screen can show an error, then turn the JSON into books. `data.documents ?? []` handles the empty collection. Firestore returns documents in id order, which looks random, so it sorts by title.
- `getBook` fetches one document by id. Firestore answers **404** for an id that does not exist, so it returns `null` instead of throwing, and the screen can say so.

**🇰🇷 한글 해설**

`src/firebase/books.ts` 한 파일이 풀기(unwrap)를 담당 → 화면은 평범한 `{ id, title, author, pages }`만 봐요.

| 코드 | 뜻 |
| --- | --- |
| `interface Book` | 화면이 쓰는 모양 |
| `interface FirestoreDocument` | Firestore가 보내는 모양. 필드에 `?`(콘솔에서 손으로 만든 문서는 빠진 필드가 있을 수 있음) |
| `doc.name.split("/").pop()!` | id 꺼내기. `!`는 "undefined 아님" 약속 |
| `fields.title?.stringValue ?? "Untitled"` | `?.` 없으면 undefined, `??` 그때 기본값. 문서 하나가 이상해도 목록이 안 터짐 |
| `Number(fields.pages?.integerValue ?? 0)` | 문자열 → 숫자 |
| `if (!res.ok) throw new Error(...)` | Week 5 패턴. 화면이 에러를 보여 줄 수 있게 |
| `data.documents ?? []` | 빈 컬렉션 처리 |
| `.sort((a, b) => a.title.localeCompare(b.title))` | Firestore는 id 순서(랜덤처럼 보임)라 제목순 정렬 |
| `getBook`: `if (res.status === 404) return null` | 없는 id는 **에러가 아니라 null** |

#### 💻 Step 3 - Show the List

- More than one screen needs the books (the list now, the add screen later), so they go in a Jotai atom. Create a folder `store` in `src` and a file `src/store/books.ts`.


<p class="typeit" id="practice-9">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/store/books.ts의 booksAtom과 loadBooksAtom, index.tsx 목록(로딩/에러/재시도), _layout 제목</p>

```ts
import { atom } from "jotai";
import { Book, getBooks } from "@/firebase/books";

// The books every screen shows.
export const booksAtom = atom<Book[]>([]);

// A write-only atom. Calling its setter fetches the books and stores them in booksAtom.
export const loadBooksAtom = atom(null, async (_get, set) => {
  set(booksAtom, await getBooks());
});
```

- `booksAtom` is an ordinary atom holding the list.
- `loadBooksAtom` is new: a **write-only atom**. Its first argument is `null` because it holds no value of its own. The second is a function that runs whenever someone calls its setter: it fetches the books and `set`s them into `booksAtom`. Any screen can now load the books with one call, and every screen that reads `booksAtom` updates.
- The `_get` parameter is the atom's way to read other atoms. We do not need it, and the underscore says so.
- Replace `src/app/index.tsx` with the list.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Link } from "expo-router";
import { useAtomValue, useSetAtom } from "jotai";
import { booksAtom, loadBooksAtom } from "@/store/books";

export default function BooksScreen() {
  const books = useAtomValue(booksAtom);
  const loadBooks = useSetAtom(loadBooksAtom);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      await loadBooks();
      setError(null);
    } catch {
      setError("Could not load the books. Check your connection and try again.");
    }
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  function retry() {
    setLoading(true);
    load().finally(() => setLoading(false));
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Button title="Try Again" onPress={retry} />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={books}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Link href={`/books/${item.id}`} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.author}>{item.author}</Text>
          </Pressable>
        </Link>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No books yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  error: { color: "red", textAlign: "center", padding: 20 },
  list: { padding: 16 },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 12, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: "600" },
  author: { fontSize: 14, color: "#8e8e93", marginTop: 4 },
  empty: { textAlign: "center", color: "#8e8e93", marginTop: 40 },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `useSetAtom(loadBooksAtom)` gives the setter. Calling `loadBooks()` runs the fetch, and because the function inside the atom is `async`, it returns a promise you can `await`.
- The loading, error and retry code is the Week 5 pattern, unchanged. Only what `load` calls is new.
- Replace `src/app/_layout.tsx` to give the screens titles.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Reading List" }} />
      <Stack.Screen name="books/[id]" options={{ title: "Book" }} />
    </Stack>
  );
}
```

- The list shows your books, sorted by title. Add a book in the console and press **r**: it appears.

**🇰🇷 한글 해설**

**write-only atom** (오늘 새로 나온 Jotai 문법, 시험 포인트):
```ts
export const loadBooksAtom = atom(null, async (_get, set) => {
  set(booksAtom, await getBooks());
});
```
- 첫 인자 `null` = 자기 값이 **없음**.
- 두 번째 함수 = **setter를 부를 때마다** 실행. 받아 와서 `booksAtom`에 `set`.
- `_get`: 다른 atom 읽는 함수. 안 쓰니 밑줄.
- 화면: `const loadBooks = useSetAtom(loadBooksAtom)` → `await loadBooks()` (async라 promise를 돌려줘서 await 가능).

로딩/에러/재시도(`ActivityIndicator`, `Try Again`)는 **Week 5 패턴 그대로**. 바뀐 건 `load`가 부르는 함수뿐. `_layout.tsx`에 `index`와 `books/[id]` 제목.

#### 💻 Step 4 - One Book

- Create a folder `books` in `src/app`, and in it a file `[id].tsx`.


<p class="typeit" id="practice-10">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/app/books/[id].tsx에서 getBook(id)로 한 권 불러오기</p>

```tsx
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Book, getBook } from "@/firebase/books";

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const found = await getBook(id);
        if (found) {
          setBook(found);
        } else {
          setError(`No book with id ${id}.`);
        }
      } catch {
        setError("Could not load the book.");
      }
    }
    load().finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !book) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: book.title }} />
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>by {book.author}</Text>
      <Text style={styles.pages}>{book.pages} pages</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { color: "red", textAlign: "center", padding: 20 },
  container: { flex: 1, padding: 24, gap: 8 },
  title: { fontSize: 24, fontWeight: "700" },
  author: { fontSize: 18, color: "#48484a" },
  pages: { fontSize: 16, color: "#8e8e93" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- This screen does not look the book up in the atom. It asks Firestore for that one document with `getBook(id)`, which is a `GET` on the document's URL. That way it also works when it is opened straight from a link, before the list has loaded.
- The effect depends on `[id]`, so it fetches again if the screen is reused for another book.

**🇰🇷 한글 해설**

- 상세는 atom에서 찾지 않고 **`getBook(id)`로 Firestore에 직접** 물어봐요. 링크로 바로 열려서 목록이 아직 없어도 되게.
- `useEffect(..., [id])`: id가 바뀌면 다시 가져옴.
- `<Stack.Screen options={{ title: book.title }} />`: Week 9의 데이터로 제목 정하기.

#### 💻 What to Show

1. Tap a book. The details load from Firestore, and the header shows the title.
2. In the browser, change the address to `/books/nope`. Firestore answers 404 and the screen says `No book with id nope.`
3. In the console, change a book's `pages` and press **r** in the terminal. The app shows the new number. The database is the single source of truth.
4. In `src/firebase/books.ts`, misspell the collection as `/bookz` in `getBooks`. The list says `No books yet.`, **not** an error: in test mode, a collection that does not exist is just an empty one. Then change `PROJECT_ID` to a project that does not exist: now Firestore refuses, `res.ok` is false, and the error screen appears. Put both back.

**🇰🇷 한글 해설**

1. 책을 누르면 Firestore에서 불러와 헤더에 제목.
2. `/books/nope` → 404 → `No book with id nope.`
3. 콘솔에서 pages 수정 → **r** → 새 숫자. **DB가 유일한 진실(single source of truth)**.
4. `/bookz` 오타 → 에러가 아니라 **`No books yet.`**(없는 컬렉션 = 빈 컬렉션). 없는 PROJECT_ID → `res.ok` false → 에러 화면. 이 차이가 시험에 나오기 좋아요.

### 💻 Example: Signing In

- Firebase Authentication stores the accounts and checks the passwords. The app sends an email and password and gets back an **ID token**, a long string that proves who the user is.

**🇰🇷 한글 해설**

Firebase Authentication이 계정 저장과 비밀번호 확인을 하고, 앱은 email/password를 보내서 **ID token**(누구인지 증명하는 긴 문자열)을 받아요.

<div class="pt" id="practice-11"></div>

#### 💻 Turn On Email Sign-In

1. In the console's left menu, open **Security**, then **Authentication**, and click **Get started**.
2. Under **Sign-in method**, choose **Email/Password**, turn on the first switch (**Email/Password**) and click **Save**. Leave **Email link (passwordless sign-in)** off.

**🇰🇷 한글 해설**

**Security > Authentication > Get started > Sign-in method > Email/Password** 첫 스위치만 켜고 Save. Email link(passwordless)는 끄기.

#### 💻 Step 1 - Sign Up and Sign In Requests

- Create `src/firebase/auth.ts`.


<p class="typeit" id="practice-12">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/firebase/auth.ts의 sendCredentials, signUp, signIn과 src/store/user.ts의 userAtom</p>

```ts
import { API_KEY, AUTH_URL } from "./config";

export interface User {
  email: string;
  // Proof of who the user is. It is good for one hour.
  idToken: string;
}

// Sign up and sign in send the same body to two different addresses.
async function sendCredentials(
  action: "signUp" | "signInWithPassword",
  email: string,
  password: string
): Promise<User> {
  const res = await fetch(`${AUTH_URL}:${action}?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const data = await res.json();
  // On failure Firebase says why, for example EMAIL_EXISTS.
  if (!res.ok) throw new Error(data.error.message);
  return { email: data.email, idToken: data.idToken };
}

export function signUp(email: string, password: string) {
  return sendCredentials("signUp", email, password);
}

export function signIn(email: string, password: string) {
  return sendCredentials("signInWithPassword", email, password);
}
```

- Signing up and signing in are both a `POST` with the same body. Only the end of the URL differs: `accounts:signUp` or `accounts:signInWithPassword`. `?key=` adds your API key, which Authentication requires.
- `returnSecureToken: true` asks for the ID token in the response. The response also has a refresh token and a user id, which we do not use today.
- When Firebase says no, the reason is in `data.error.message`: `EMAIL_EXISTS`, `INVALID_EMAIL`, `WEAK_PASSWORD : Password should be at least 6 characters`, or `INVALID_LOGIN_CREDENTIALS` for a wrong email or password. Firebase does not say which one was wrong, so nobody can use the form to find out who has an account.
- The ID token expires after one hour. Today we simply sign in again. A finished app would use the refresh token to get a new one.
- Create `src/store/user.ts`, the atom that says who is signed in.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```ts
import { atom } from "jotai";
import { User } from "@/firebase/auth";

// The signed-in user, or null when nobody is signed in.
export const userAtom = atom<User | null>(null);
```

**🇰🇷 한글 해설**

- `sendCredentials(action, email, password)`: 가입과 로그인은 **같은 body, URL 끝만 다름**(`accounts:signUp` / `accounts:signInWithPassword`). `?key=${API_KEY}` 필수.
- `action: "signUp" | "signInWithPassword"`: Week 8의 **문자열 리터럴 유니언** 타입. 오타를 TypeScript가 잡아 줘요.
- `returnSecureToken: true` → 응답에 `idToken`. refresh token, user id도 오지만 오늘은 안 씀.
- 실패 이유는 `data.error.message`: `EMAIL_EXISTS`, `INVALID_EMAIL`, `WEAK_PASSWORD : Password should be at least 6 characters`, `INVALID_LOGIN_CREDENTIALS`.
- 토큰은 **1시간** 후 만료 → 오늘은 다시 로그인. 실제 앱은 refresh token으로 갱신.
- `src/store/user.ts`: `atom<User | null>(null)`. null = 로그인 안 함.

#### 💻 Step 2 - The Sign-In Screen

- Create `src/app/sign-in.tsx`.


<p class="typeit" id="practice-13">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/app/sign-in.tsx, submit(signIn)과 submit(signUp) 버튼 두 개</p>

```tsx
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { useSetAtom } from "jotai";
import { User, signIn, signUp } from "@/firebase/auth";
import { userAtom } from "@/store/user";

export default function SignInScreen() {
  const setUser = useSetAtom(userAtom);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // send is signIn or signUp. Both take the same values and return a User.
  async function submit(send: (email: string, password: string) => Promise<User>) {
    setBusy(true);
    setError(null);
    try {
      setUser(await send(email.trim(), password));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password (6 characters or more)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title="Sign In" onPress={() => submit(signIn)} disabled={busy} />
      <Button title="Create Account" onPress={() => submit(signUp)} disabled={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12, justifyContent: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, backgroundColor: "#fff" },
  error: { color: "red" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `submit` takes the request function as a parameter, so both buttons share one function: `submit(signIn)` and `submit(signUp)`. A function is a value like any other.
- On success it stores the user in the atom. It does not navigate anywhere. The layout takes care of that in the next step.
- Errors go in a `Text`, not an `Alert`, because `Alert.alert` does nothing in the browser.
- `(e as Error).message` tells TypeScript the caught value is an `Error`. A `catch` can receive anything, so TypeScript will not assume.

**🇰🇷 한글 해설**

- `submit(send)`: **함수를 매개변수로** 받아서 버튼 두 개가 함수 하나를 공유. `submit(signIn)`, `submit(signUp)`. 함수도 값이에요.
- 성공하면 atom에 user를 넣기만 하고 **navigate 안 함**. 화면 전환은 레이아웃이 해요(Step 3).
- 에러는 `Text`로(`Alert.alert`는 브라우저에서 무반응).
- `(e as Error).message`: catch는 아무 값이나 받을 수 있어서 TypeScript에 "이건 Error야"라고 알려 줌.
- `secureTextEntry`(비밀번호 가리기), `autoCapitalize="none"`, `keyboardType="email-address"`.

#### 💻 Step 3 - Protect the Screens

- Signed-out users should only see the sign-in screen, and signed-in users should never see it. Replace `src/app/_layout.tsx`.


<p class="typeit" id="practice-14">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: _layout.tsx를 Stack.Protected 두 개(guard user !== null / user === null)로</p>

```tsx
import { Stack } from "expo-router";
import { useAtomValue } from "jotai";
import { userAtom } from "@/store/user";

export default function RootLayout() {
  const user = useAtomValue(userAtom);

  return (
    <Stack>
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="index" options={{ title: "Reading List" }} />
        <Stack.Screen name="books/[id]" options={{ title: "Book" }} />
      </Stack.Protected>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="sign-in" options={{ title: "Sign In" }} />
      </Stack.Protected>
    </Stack>
  );
}
```

- `Stack.Protected` hides the screens inside it while its `guard` is `false`. Going to a hidden screen, by a link or by typing its address, sends you to the first screen you are allowed to see instead.
- The layout reads `userAtom`, so it re-renders when the user signs in or out. Signing in makes the first guard `true` and the second `false`, so the app moves from the sign-in screen to the list by itself. Signing out does the reverse.
- The Docusaurus Firebase page does the same job with `useSegments`, `router.replace` and an effect. `Stack.Protected` is the newer, shorter way, built into Expo Router.
- This is the first time the layout imports `jotai`, so you may get the red `[Refresh] Expected to find the updated module.` screen here. Reload the page, or see the tip in Expo Project Setup. A reload signs you out, so sign in again.

**🇰🇷 한글 해설**

```tsx
<Stack.Protected guard={user !== null}> 목록, 상세 </Stack.Protected>
<Stack.Protected guard={user === null}> sign-in </Stack.Protected>
```
- `guard`가 `false`면 안의 화면이 **숨겨져요**. 링크나 주소로 가려 해도 볼 수 있는 첫 화면으로 보냄.
- 레이아웃이 `userAtom`을 읽으니 로그인/로그아웃 때 **다시 렌더링** → guard가 뒤집혀 화면이 저절로 바뀜.
- 코스노트의 `useSegments + router.replace + effect` 방식보다 **짧은 새 방식**.
- 레이아웃이 처음 jotai를 import하면 `[Refresh]` 빨간 화면이 뜰 수 있음 → 새로고침(로그아웃되니 다시 로그인).

#### 💻 Step 4 - Sign Out

- In `src/app/index.tsx`, replace **all** the import lines at the top with these. Two lines change: the `jotai` import gains `useAtom`, and the last line is new.


<p class="typeit" id="practice-15">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: index.tsx에 useAtom(userAtom)과 ListFooterComponent의 Sign Out 버튼</p>

```tsx
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Link } from "expo-router";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { booksAtom, loadBooksAtom } from "@/store/books";
import { userAtom } from "@/store/user";
```

- Inside `BooksScreen`, under the `loadBooks` line, read the user and get its setter.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
const [user, setUser] = useAtom(userAtom);
```

- Add a footer to the `FlatList`, under `ListEmptyComponent`.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
ListFooterComponent={
  <View style={styles.footer}>
    <Text style={styles.signedIn}>Signed in as {user?.email}</Text>
    <Button title="Sign Out" onPress={() => setUser(null)} />
  </View>
}
```

- Add the two styles.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
footer: { marginTop: 24, gap: 8 },
signedIn: { textAlign: "center", color: "#8e8e93" },
```

- Signing out is only `setUser(null)`. There is no request to Firebase: the app forgets the token, and the layout's guards do the rest.

**🇰🇷 한글 해설**

- `useAtom(userAtom)` → `[user, setUser]`.
- `ListFooterComponent`에 `Signed in as {user?.email}`와 Sign Out.
- 로그아웃 = **`setUser(null)` 한 줄**. Firebase에 요청 없음. 앱이 토큰을 잊으면 guard가 나머지를 함.

#### 💻 What to Show

1. Open the app: it starts on **Sign In**, even though `index` is the first file.
2. Press **Sign In** with an email that has no account: `INVALID_LOGIN_CREDENTIALS`. Press **Create Account** with a 3-character password: `WEAK_PASSWORD`.
3. Create an account with a real password. The app goes to the list on its own.
4. In the console, open **Authentication**, **Users**: the new account is there. The password is not shown anywhere, not even to you.
5. Press **Sign Out**, then sign in again with **Sign In**.
6. Sign in, then reload the browser page. You are signed out: the user lives in an atom, in memory, and a reload starts the app fresh.

**🇰🇷 한글 해설**

1. `index`가 첫 파일인데도 **Sign In**부터 열림(guard 때문).
2. 계정 없는 이메일 → `INVALID_LOGIN_CREDENTIALS`, 3글자 비밀번호로 가입 → `WEAK_PASSWORD`.
3. 가입 성공 → 자동으로 목록.
4. 콘솔 **Authentication > Users**에 계정이 보이지만 **비밀번호는 어디에도 안 보임**(본인에게도).
5. Sign Out → 다시 Sign In.
6. 로그인 후 브라우저 새로고침 → **로그아웃됨**. user는 메모리의 atom에만 있어서 새로고침 = 앱 새로 시작.

### 💻 Example: Adding and Deleting

- Writing to Firestore is the same `fetch` with a different method, a body, and the user's token.

**🇰🇷 한글 해설**

쓰기도 같은 `fetch`인데 **메서드, body, 토큰**이 추가될 뿐이에요.

#### 💻 Step 1 - Add a Book

- In `src/firebase/books.ts`, add the type for a book that has no id yet, under `Book`.


<p class="typeit" id="practice-16">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: NewBook, toFields, addBook(POST + Bearer), src/app/add.tsx, 헤더 Add 버튼</p>

```ts
// A book before Firestore has given it an id.
export interface NewBook {
  title: string;
  author: string;
  pages: number;
}
```

- Add the reverse of `toBook`, under `toBook`. Firestore wants the same wrapped shape back.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```ts
// Wrap a book's values the way Firestore expects them.
function toFields(book: NewBook) {
  return {
    title: { stringValue: book.title },
    author: { stringValue: book.author },
    pages: { integerValue: String(book.pages) },
  };
}
```

- Add `addBook` at the bottom of the file.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```ts
// POST to the collection. Firestore picks the id and sends the new document back.
export async function addBook(book: NewBook, idToken: string): Promise<Book> {
  const res = await fetch(`${FIRESTORE_URL}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ fields: toFields(book) }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}
```

- `POST` to the **collection** URL creates a document with a new id. The response is the new document, in the same wrapped shape as a `GET`, so `toBook` unwraps it and we learn its id.
- `Authorization: Bearer ...` sends the user's ID token with the request. Test mode does not check it yet. The last step of today makes Firestore require it.
- Create `src/app/add.tsx`.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAtomValue, useSetAtom } from "jotai";
import { addBook } from "@/firebase/books";
import { booksAtom } from "@/store/books";
import { userAtom } from "@/store/user";

export default function AddBookScreen() {
  const user = useAtomValue(userAtom);
  const setBooks = useSetAtom(booksAtom);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const pageCount = Number(pages);
    if (title.trim() === "" || author.trim() === "" || !Number.isInteger(pageCount) || pageCount < 1) {
      setError("Enter a title, an author and a whole number of pages.");
      return;
    }
    setSaving(true);
    try {
      const book = await addBook(
        { title: title.trim(), author: author.trim(), pages: pageCount },
        user!.idToken
      );
      setBooks((prev) => [...prev, book].sort((a, b) => a.title.localeCompare(b.title)));
      router.back();
    } catch {
      setError("Could not save the book. Try again.");
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Author" value={author} onChangeText={setAuthor} />
      <TextInput
        style={styles.input}
        placeholder="Pages"
        value={pages}
        onChangeText={setPages}
        keyboardType="number-pad"
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title={saving ? "Saving..." : "Save"} onPress={save} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, backgroundColor: "#fff" },
  error: { color: "red" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `user!.idToken`: the `!` tells TypeScript that `user` is not `null`. That is safe here, because `Stack.Protected` only lets signed-in users reach this screen.
- After a successful save, the new book goes into `booksAtom` with the updater form, and the list re-sorts. There is no need to fetch the whole list again: we already have the book Firestore sent back.
- A `TextInput` always gives a string, so `pages` is converted with `Number` and checked before anything is sent.
- In `src/app/_layout.tsx`, replace **all** the import lines at the top with these. The first line is new and `router` is added to the second.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Button } from "react-native";
import { Stack, router } from "expo-router";
import { useAtomValue } from "jotai";
import { userAtom } from "@/store/user";
```

- Then give the list an **Add** button in its header, and add the new screen to the first `Stack.Protected`.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<Stack.Screen
  name="index"
  options={{
    title: "Reading List",
    headerRight: () => <Button title="Add" onPress={() => router.push("/add")} />,
  }}
/>
<Stack.Screen name="books/[id]" options={{ title: "Book" }} />
<Stack.Screen name="add" options={{ title: "Add a Book" }} />
```

- Add a book. It appears in the list, and in the console under `books`, with an id Firestore chose.

**🇰🇷 한글 해설**

- `NewBook`: id 없는 책(Firestore가 id를 정하니까).
- `toFields`: `toBook`의 **반대**. `pages: { integerValue: String(book.pages) }`, 보낼 때도 문자열.
- `addBook`: **컬렉션 URL**에 `POST`, body `JSON.stringify({ fields: toFields(book) })`, 헤더 `Content-Type: application/json` + **`Authorization: Bearer ${idToken}`**. 응답이 새 문서(GET과 같은 모양) → `toBook`으로 풀면 새 id를 알 수 있음.
- `add.tsx`:
  - `user!.idToken`: `Stack.Protected` 덕분에 여기선 user가 null일 수 없어서 `!` 안전.
  - `Number(pages)` + `Number.isInteger(pageCount) && pageCount >= 1` 검증 후 전송 (TextInput은 항상 문자열).
  - 성공 시 `setBooks(prev => [...prev, book].sort(...))`: **목록을 다시 fetch하지 않고** 받은 책을 atom에 추가. updater 형태.
  - `router.back()`.
- 레이아웃 헤더: `headerRight: () => <Button title="Add" onPress={() => router.push("/add")} />`, `add` 화면을 첫 Protected에 추가.

#### 💻 Step 2 - Delete a Book

- Add `deleteBook` at the bottom of `src/firebase/books.ts`.


<p class="typeit" id="practice-17">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: deleteBook(DELETE), [id].tsx에 remove와 Delete 버튼</p>

```ts
// DELETE one document.
export async function deleteBook(id: string, idToken: string): Promise<void> {
  const res = await fetch(`${FIRESTORE_URL}/books/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}
```

- `DELETE` goes to the **document** URL and has no body.
- In `src/app/books/[id].tsx`, replace **all** the import lines at the top with these. Keep the first line, the `react` import: the screen still uses `useEffect` and `useState`.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useAtomValue, useSetAtom } from "jotai";
import { Book, deleteBook, getBook } from "@/firebase/books";
import { booksAtom } from "@/store/books";
import { userAtom } from "@/store/user";
```

- Inside `BookScreen`, under the `id` line, read the user and get the books setter.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
const user = useAtomValue(userAtom);
const setBooks = useSetAtom(booksAtom);
```

- Add a `remove` function above the `if (loading)` check.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
async function remove() {
  try {
    await deleteBook(id, user!.idToken);
    setBooks((prev) => prev.filter((b) => b.id !== id));
    router.back();
  } catch {
    setError("Could not delete the book.");
  }
}
```

- Add the button under the page count, and give the `pages` style some room under it.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<Text style={styles.pages}>{book.pages} pages</Text>
<Button title="Delete" color="red" onPress={remove} />
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
pages: { fontSize: 16, color: "#8e8e93", marginBottom: 16 },
```

- The book disappears from Firestore, then from the atom, and the list updates as the screen goes back.

**🇰🇷 한글 해설**

- `deleteBook`: **문서 URL**에 `DELETE`, **body 없음**, 토큰 헤더만.
- `[id].tsx`의 `remove`: `deleteBook` → `setBooks(prev => prev.filter(b => b.id !== id))` → `router.back()`.
- import 교체 시 **첫 줄 react import는 유지**(useEffect, useState 계속 씀).

#### 💻 Step 3 - Only Signed-In Users Can Write

- Test mode lets anyone write. Replace it with rules that let anyone read the books, but only a signed-in user change them. In the console, open **Firestore**, then the **Rules** tab, replace the rules with these, and click **Publish**.


<p class="typeit" id="practice-18">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: Firestore Rules 탭에 read true / write request.auth != null 규칙 Publish</p>

```jsx
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /books/{bookId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

- `match /books/{bookId}` applies to every document in `books`. `write` covers create, update and delete.
- `request.auth` is filled in from the `Authorization: Bearer` token. A request without a valid token has `request.auth == null`, and Firestore answers **403 Forbidden**.
- Rules run on Google's servers. Code in the app can be changed by anyone who has a copy of it. The rules cannot, which is why they, and not the API key, are what protect the data.
- The rules also replace test mode's 30-day limit, so the database keeps working after the test period.

**🇰🇷 한글 해설**

```
match /books/{bookId} {
  allow read: if true;
  allow write: if request.auth != null;
}
```
- `{bookId}`: books 안의 **모든 문서**.
- `write` = create + update + delete.
- `request.auth`는 `Authorization: Bearer` 토큰에서 채워짐. 토큰 없거나 틀리면 `null` → **403 Forbidden**.
- 규칙은 **Google 서버에서** 실행돼서 앱을 뜯어고쳐도 못 바꿔요. 그래서 API key가 아니라 **규칙이 데이터를 지켜요**.
- 규칙을 Publish하면 test mode의 30일 제한도 없어져요.

#### 💻 What to Show

1. Add a book and delete it. Both still work: the app sends the token.
2. In `addBook`, comment out the `Authorization` line and add a book. Firestore answers 403, `res.ok` is false, and the screen says `Could not save the book.` Put the line back.
3. Open the collection URL from the start of today in a browser tab. Reading still works without signing in, because the rules allow it.

**🇰🇷 한글 해설**

1. 추가, 삭제 여전히 됨(토큰 보내니까).
2. `addBook`의 `Authorization` 줄 주석 처리 → **403** → `Could not save the book.` → 원상복구.
3. 컬렉션 URL을 브라우저로 열면 로그인 없이도 **읽기는 됨**(`read: if true`).

#### 💻 Finished Code

- Compare with these if something does not work.
- `src/firebase/config.ts`

```ts
// From the Firebase console: Settings, General, Your apps.
export const PROJECT_ID = "your-project-id";
export const API_KEY = "your-web-api-key";

// Every Firestore request starts here, then adds a collection and maybe a document id.
export const FIRESTORE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// Sign up and sign in go to Firebase Authentication, a different Google server.
export const AUTH_URL = "https://identitytoolkit.googleapis.com/v1/accounts";
```

- `src/firebase/books.ts`

```ts
import { FIRESTORE_URL } from "./config";

export interface Book {
  id: string;
  title: string;
  author: string;
  pages: number;
}

// A book before Firestore has given it an id.
export interface NewBook {
  title: string;
  author: string;
  pages: number;
}

// What Firestore sends for one document. Every field is wrapped in an
// object that names its type, and whole numbers arrive as strings.
interface FirestoreDocument {
  name: string;
  fields?: {
    title?: { stringValue: string };
    author?: { stringValue: string };
    pages?: { integerValue: string };
  };
}

// Unwrap one Firestore document into a plain Book.
function toBook(doc: FirestoreDocument): Book {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop()!,
    title: fields.title?.stringValue ?? "Untitled",
    author: fields.author?.stringValue ?? "Unknown author",
    pages: Number(fields.pages?.integerValue ?? 0),
  };
}

// Wrap a book's values the way Firestore expects them.
function toFields(book: NewBook) {
  return {
    title: { stringValue: book.title },
    author: { stringValue: book.author },
    pages: { integerValue: String(book.pages) },
  };
}

// GET the whole collection.
export async function getBooks(): Promise<Book[]> {
  const res = await fetch(`${FIRESTORE_URL}/books`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // An empty collection comes back as {}, with no documents array.
  const docs: FirestoreDocument[] = data.documents ?? [];
  return docs.map(toBook).sort((a, b) => a.title.localeCompare(b.title));
}

// GET one document. Firestore answers 404 when there is no such id.
export async function getBook(id: string): Promise<Book | null> {
  const res = await fetch(`${FIRESTORE_URL}/books/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}

// POST to the collection. Firestore picks the id and sends the new document back.
export async function addBook(book: NewBook, idToken: string): Promise<Book> {
  const res = await fetch(`${FIRESTORE_URL}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ fields: toFields(book) }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}

// DELETE one document.
export async function deleteBook(id: string, idToken: string): Promise<void> {
  const res = await fetch(`${FIRESTORE_URL}/books/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}
```

- `src/firebase/auth.ts`

```ts
import { API_KEY, AUTH_URL } from "./config";

export interface User {
  email: string;
  // Proof of who the user is. It is good for one hour.
  idToken: string;
}

// Sign up and sign in send the same body to two different addresses.
async function sendCredentials(
  action: "signUp" | "signInWithPassword",
  email: string,
  password: string
): Promise<User> {
  const res = await fetch(`${AUTH_URL}:${action}?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const data = await res.json();
  // On failure Firebase says why, for example EMAIL_EXISTS.
  if (!res.ok) throw new Error(data.error.message);
  return { email: data.email, idToken: data.idToken };
}

export function signUp(email: string, password: string) {
  return sendCredentials("signUp", email, password);
}

export function signIn(email: string, password: string) {
  return sendCredentials("signInWithPassword", email, password);
}
```

- `src/store/books.ts`

```ts
import { atom } from "jotai";
import { Book, getBooks } from "@/firebase/books";

// The books every screen shows.
export const booksAtom = atom<Book[]>([]);

// A write-only atom. Calling its setter fetches the books and stores them in booksAtom.
export const loadBooksAtom = atom(null, async (_get, set) => {
  set(booksAtom, await getBooks());
});
```

- `src/store/user.ts`

```ts
import { atom } from "jotai";
import { User } from "@/firebase/auth";

// The signed-in user, or null when nobody is signed in.
export const userAtom = atom<User | null>(null);
```

- `src/app/_layout.tsx`

```tsx
import { Button } from "react-native";
import { Stack, router } from "expo-router";
import { useAtomValue } from "jotai";
import { userAtom } from "@/store/user";

export default function RootLayout() {
  const user = useAtomValue(userAtom);

  return (
    <Stack>
      <Stack.Protected guard={user !== null}>
        <Stack.Screen
          name="index"
          options={{
            title: "Reading List",
            headerRight: () => <Button title="Add" onPress={() => router.push("/add")} />,
          }}
        />
        <Stack.Screen name="books/[id]" options={{ title: "Book" }} />
        <Stack.Screen name="add" options={{ title: "Add a Book" }} />
      </Stack.Protected>
      <Stack.Protected guard={user === null}>
        <Stack.Screen name="sign-in" options={{ title: "Sign In" }} />
      </Stack.Protected>
    </Stack>
  );
}
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/index.tsx`

```tsx
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Link } from "expo-router";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { booksAtom, loadBooksAtom } from "@/store/books";
import { userAtom } from "@/store/user";

export default function BooksScreen() {
  const books = useAtomValue(booksAtom);
  const loadBooks = useSetAtom(loadBooksAtom);
  const [user, setUser] = useAtom(userAtom);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      await loadBooks();
      setError(null);
    } catch {
      setError("Could not load the books. Check your connection and try again.");
    }
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  function retry() {
    setLoading(true);
    load().finally(() => setLoading(false));
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Button title="Try Again" onPress={retry} />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={books}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Link href={`/books/${item.id}`} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.author}>{item.author}</Text>
          </Pressable>
        </Link>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No books yet.</Text>}
      ListFooterComponent={
        <View style={styles.footer}>
          <Text style={styles.signedIn}>Signed in as {user?.email}</Text>
          <Button title="Sign Out" onPress={() => setUser(null)} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  error: { color: "red", textAlign: "center", padding: 20 },
  list: { padding: 16 },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 12, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: "600" },
  author: { fontSize: 14, color: "#8e8e93", marginTop: 4 },
  empty: { textAlign: "center", color: "#8e8e93", marginTop: 40 },
  footer: { marginTop: 24, gap: 8 },
  signedIn: { textAlign: "center", color: "#8e8e93" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/books/[id].tsx`

```tsx
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, Text, View } from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useAtomValue, useSetAtom } from "jotai";
import { Book, deleteBook, getBook } from "@/firebase/books";
import { booksAtom } from "@/store/books";
import { userAtom } from "@/store/user";

export default function BookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAtomValue(userAtom);
  const setBooks = useSetAtom(booksAtom);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const found = await getBook(id);
        if (found) {
          setBook(found);
        } else {
          setError(`No book with id ${id}.`);
        }
      } catch {
        setError("Could not load the book.");
      }
    }
    load().finally(() => setLoading(false));
  }, [id]);

  async function remove() {
    try {
      await deleteBook(id, user!.idToken);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      router.back();
    } catch {
      setError("Could not delete the book.");
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !book) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: book.title }} />
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>by {book.author}</Text>
      <Text style={styles.pages}>{book.pages} pages</Text>
      <Button title="Delete" color="red" onPress={remove} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { color: "red", textAlign: "center", padding: 20 },
  container: { flex: 1, padding: 24, gap: 8 },
  title: { fontSize: 24, fontWeight: "700" },
  author: { fontSize: 18, color: "#48484a" },
  pages: { fontSize: 16, color: "#8e8e93", marginBottom: 16 },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/add.tsx`

```tsx
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAtomValue, useSetAtom } from "jotai";
import { addBook } from "@/firebase/books";
import { booksAtom } from "@/store/books";
import { userAtom } from "@/store/user";

export default function AddBookScreen() {
  const user = useAtomValue(userAtom);
  const setBooks = useSetAtom(booksAtom);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const pageCount = Number(pages);
    if (title.trim() === "" || author.trim() === "" || !Number.isInteger(pageCount) || pageCount < 1) {
      setError("Enter a title, an author and a whole number of pages.");
      return;
    }
    setSaving(true);
    try {
      const book = await addBook(
        { title: title.trim(), author: author.trim(), pages: pageCount },
        user!.idToken
      );
      setBooks((prev) => [...prev, book].sort((a, b) => a.title.localeCompare(b.title)));
      router.back();
    } catch {
      setError("Could not save the book. Try again.");
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Author" value={author} onChangeText={setAuthor} />
      <TextInput
        style={styles.input}
        placeholder="Pages"
        value={pages}
        onChangeText={setPages}
        keyboardType="number-pad"
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title={saving ? "Saving..." : "Save"} onPress={save} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, backgroundColor: "#fff" },
  error: { color: "red" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/sign-in.tsx`

```tsx
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { useSetAtom } from "jotai";
import { User, signIn, signUp } from "@/firebase/auth";
import { userAtom } from "@/store/user";

export default function SignInScreen() {
  const setUser = useSetAtom(userAtom);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // send is signIn or signUp. Both take the same values and return a User.
  async function submit(send: (email: string, password: string) => Promise<User>) {
    setBusy(true);
    setError(null);
    try {
      setUser(await send(email.trim(), password));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password (6 characters or more)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <Button title="Sign In" onPress={() => submit(signIn)} disabled={busy} />
      <Button title="Create Account" onPress={() => submit(signUp)} disabled={busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12, justifyContent: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, backgroundColor: "#fff" },
  error: { color: "red" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

**🇰🇷 한글 해설**

`config.ts`, `books.ts`(firebase), `auth.ts`, `store/books.ts`, `store/user.ts`, `_layout.tsx`, `index.tsx`, `books/[id].tsx`, `add.tsx`, `sign-in.tsx`. 시험 전에 **`books.ts`의 함수 4개(getBooks, getBook, addBook, deleteBook)를 안 보고** 쓸 수 있는지 확인하세요.

### 💻 Firebase Checklist

- Firestore stores documents (records with named fields) in collections. Every collection and document has a URL.
- `GET` reads, `POST` to a collection creates, `PATCH` updates, `DELETE` deletes. All of it is `fetch`.
- Firestore wraps every value in its type (`stringValue`, `integerValue`, ...). Unwrap documents in one place so screens only see plain objects.
- A document's id is the end of its `name`. A whole number arrives as a string. An empty collection has no `documents` array.
- Keep the project ID and API key in one config file. The API key is not a secret.
- Sign up and sign in are `POST`s to Firebase Authentication. The ID token they return proves who the user is, for one hour.
- `Stack.Protected` with a `guard` shows each screen only to the right users.
- Send the token as `Authorization: Bearer ...`, and use security rules, not the app, to decide who may read and write.
- Never put real or personal data in a test-mode database.

**🇰🇷 한글 해설**

한국어 9줄 요약:
1. 컬렉션 안에 문서, 모든 것에 URL.
2. GET 읽기, 컬렉션에 POST 생성, PATCH 수정, DELETE 삭제. 전부 `fetch`.
3. 값은 타입으로 감싸져 옴. **한 곳에서** 풀어서 화면은 평범한 객체만.
4. id는 `name` 끝, 정수는 문자열, 빈 컬렉션은 documents 없음.
5. project ID와 API key는 config 한 파일. **API key는 비밀 아님**.
6. 가입/로그인은 Authentication에 POST, ID token은 1시간.
7. `Stack.Protected` + `guard`.
8. `Authorization: Bearer ...` + 보안 규칙이 권한 결정.
9. test mode DB에 진짜 개인 데이터 금지.


---

## ✅ Week 10 시험 대비 체크리스트

1. Firebase는 무엇의 약자 같은 서비스? → BaaS (Backend-as-a-Service)
2. Firestore에서 컬렉션과 문서의 관계? → 컬렉션(폴더) 안에 문서(파일). 컬렉션은 문서만 담음
3. 이 수업이 `firebase` SDK 대신 REST를 쓰는 이유 2개? → 의존성 0(fetch만), 진짜 HTTP 요청을 배움 (+ 캐시 충돌 없음, 번들 가벼움)
4. Update에 쓰는 HTTP 메서드? → `PATCH`
5. 새 문서를 만들 때 `POST`를 보내는 곳? → 컬렉션 URL (`.../documents/books`)
6. `DELETE`의 body? → 없음
7. Firestore 문서의 id는 어디에? → `name`의 마지막 `/` 뒤
8. `"pages": { "integerValue": "310" }`을 숫자로? → `Number(fields.pages.integerValue)`
9. 문서가 하나도 없는 컬렉션을 GET하면? → `{}` (documents 없음) → `data.documents ?? []`
10. 없는 문서 id를 GET하면 상태 코드? → 404
11. 가입/로그인 엔드포인트 끝부분? → `accounts:signUp`, `accounts:signInWithPassword` (+ `?key=API_KEY`)
12. `returnSecureToken: true`를 보내는 이유? → 응답에 `idToken`을 받으려고
13. ID token 유효 시간? → 1시간
14. 쓰기 요청에 토큰을 싣는 헤더? → `Authorization: Bearer <idToken>`
15. API key를 숨겨야 하나? → 아니요. 앱에 들어가는 공개 값. 보호는 보안 규칙
16. `allow write: if request.auth != null;`에서 토큰 없이 쓰면? → 403 Forbidden
17. `atom(null, async (_get, set) => {...})`는? → write-only atom (값 없음, setter 부를 때 실행)
18. `Stack.Protected guard={false}`인 화면을 주소로 열면? → 볼 수 있는 첫 화면으로 보내짐
19. 로그아웃 구현? → `setUser(null)` (서버 요청 없음)
20. Firestore 만들 때 고르는 모드와 그 위험? → test mode, 30일 동안 누구나 읽기/쓰기
21. database ID를 `(default)`로 두는 이유? → REST URL이 `/databases/(default)/`를 쓰니까

## ✍️ 손으로 써 보기

`src/firebase/books.ts`를 **안 보고** 써 보세요. 조건: `Book` interface, `toBook`, `getBooks`(빈 컬렉션 처리 + 제목순), `getBook`(404면 null), `addBook`(POST + Bearer), `deleteBook`(DELETE + Bearer).

<details><summary>toBook과 addBook 정답</summary>

```ts
function toBook(doc: FirestoreDocument): Book {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop()!,
    title: fields.title?.stringValue ?? "Untitled",
    author: fields.author?.stringValue ?? "Unknown author",
    pages: Number(fields.pages?.integerValue ?? 0),
  };
}

export async function addBook(book: NewBook, idToken: string): Promise<Book> {
  const res = await fetch(`${FIRESTORE_URL}/books`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ fields: toFields(book) }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}
```

</details>

**보너스 (Update)**: 강의에 없는 `PATCH`를 직접 만들어 보세요. 상세 화면에 "+10 pages" 버튼.
힌트: 문서 URL에 `?updateMask.fieldPaths=pages`를 붙이면 **그 필드만** 바뀌고 나머지는 그대로예요(안 붙이면 보낸 필드 말고는 지워져요).

```ts
export async function updatePages(id: string, pages: number, idToken: string): Promise<Book> {
  const res = await fetch(`${FIRESTORE_URL}/books/${id}?updateMask.fieldPaths=pages`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({ fields: { pages: { integerValue: String(pages) } } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}
```
