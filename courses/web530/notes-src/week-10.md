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

{{PRACTICE}}

{{TOC}}

@@NOTE I-Firebase/fb-intro.md
@@S _doc | read
Firebase가 무엇이고 왜 SDK 대신 REST(fetch)로 쓰는지 설명하는 개념 챕터예요. 객관식 개념 문제가 여기서 나와요.
@@K _pre
코스노트 I-Firebase의 첫 장이에요. 코드는 없고 **용어와 선택 이유**를 정리해요.
@@K What is Firebase?
- **BaaS (Backend-as-a-Service)**: 데이터베이스, 사용자 계정, 파일 저장, 호스팅을 Google이 대신 운영해 주는 서비스.
- 보통 앱은 프론트엔드(화면) + 백엔드 서버(DB, 로그인, 보안) **두 개**를 만들어야 하는데, Firebase를 쓰면 **서버를 만들거나 배포할 필요가 없어요**.
@@K What is Cloud Firestore?
Firebase의 **NoSQL 문서형** 데이터베이스. MySQL처럼 테이블, 행, 고정 스키마가 없어요.
- **Collection** = 폴더 (`products`, `users`). 데이터를 직접 담지 못하고 **문서만** 담아요.
- **Document** = 폴더 안 파일 하나. 키-값 쌍(`name: "Wireless Mouse", price: 79.99`). 하위 컬렉션을 가질 수도 있어요.
- 시험 포인트: "컬렉션 안에는 문서만, 문서 안에는 필드(+하위 컬렉션)".
@@K Architectural Choice: Official SDK vs. Native REST API
이 수업은 `firebase` npm 패키지(SDK)를 **안 쓰고** `fetch`로 REST API를 직접 불러요. 이유 4가지:
1. **의존성 0개**: `fetch`는 이미 있음.
2. **배우는 것**: `getDocs()` 같은 함수 뒤에 숨지 않고 진짜 HTTP 메서드, 헤더, JSON을 봄. 다른 API에도 그대로 쓰는 기술.
3. **상태 충돌 없음**: SDK는 자기만의 캐시를 갖고 있어서 Jotai와 겹칠 수 있음. REST는 데이터를 그냥 Jotai로 흘려보냄.
4. **번들 크기**: 앱이 가벼움.
@@K Essential Firebase Core Features
이 수업에서 쓰는 Firebase 기능은 두 개: **Authentication**(로그인)과 Firestore **CRUD**.
@@K User Authentication (Firebase Auth)
- 비밀번호 해싱, 세션 토큰, 비밀번호 재설정을 **Google 서버**가 처리. 직접 만들면 위험해요(APD545의 BCrypt를 직접 하는 것과 비교해 보세요).
- 지원: 이메일/비밀번호, Google, Apple, GitHub 같은 소셜 로그인(SSO), 전화번호(SMS). 이 수업은 **이메일/비밀번호**만.
@@K Network CRUD Architecture
Create=`POST`, Read=`GET`, Update=`PATCH`, Delete=`DELETE`. 위 0번 표 참고. **Update가 `PUT`이 아니라 `PATCH`**인 점이 단골 함정이에요(PATCH = 일부 필드만 수정).
@@K How it Works in Our Mobile Stack
흐름: 앱 → `fetch`(HTTPS) → Firestore → JSON → 우리 코드가 풀어서(unwrap) → **Jotai atom** → 화면이 다시 그려짐. Week 5의 jsonplaceholder와 똑같고 **URL만** 바뀌어요.

@@NOTE I-Firebase/fb-rest-crud.md
@@S _doc | read
REST의 4가지 원칙과 Firestore 문서 JSON 모양을 설명해요. 특히 fields 안의 stringValue/doubleValue 구조는 코드 문제로 나와요.
@@K _pre
REST와 CRUD는 Firebase만의 개념이 아니라 **웹 전체의 공통 언어**예요.
@@K Core Principles of a RESTful API
REST API의 4기둥:
1. **자원 식별(URI)**: 데이터 하나하나가 고유한 URL을 가짐. URL 구조 = DB의 컬렉션/문서 구조.
2. **표준 HTTP 메서드**: 새 명령어를 만들지 않고 `GET/POST/PATCH/DELETE`.
3. **무상태(Stateless)**: 서버는 이전 요청을 기억하지 않아요. 그래서 **요청마다** 필요한 모든 정보(토큰 포함)를 보내야 해요. 쓰기마다 `Authorization` 헤더를 붙이는 이유.
4. **JSON**으로 데이터 주고받기.
@@K Mapping CRUD Operations to HTTP Verbs
CRUD = Create, Read, Update, Delete. 아래 표가 핵심이에요.
@@K The Network Operations Matrix
보내는 **대상**까지 외우세요: `POST`는 **컬렉션**(부모 폴더)에, `PATCH`와 `DELETE`는 **특정 문서 id**에, `GET`은 둘 다 가능.
@@K Understanding Cloud Firestore NoSQL Data Structures
Firestore는 데이터를 **컬렉션 → 문서** 계층으로 정리하고, URL이 그 계층을 그대로 보여 줘요.
@@K Official REST Architecture URL Mapping
`https://firestore.googleapis.com/v1/projects/{PROJECT_ID}/databases/(default)/documents/{collection}`
- `(default)`는 데이터베이스 ID. Firestore 만들 때 **바꾸지 말라**는 이유가 이거예요.
- 원문에 URL이 세 번 반복돼 보이는 건 웹페이지 복사 때 생긴 것이니 무시하세요.
@@K Document Architecture vs. Raw JSON
Firestore는 값을 그냥 주지 않고 **타입 이름으로 감싸서** 줘요: `"price": { "doubleValue": 299.99 }`. 숫자인지 문자인지를 웹 너머로 정확히 전달하려고요. 그래서 앱에서 **풀어 주는(unwrap)** 코드가 필요해요(강의의 `toBook`).
@@K Deconstructing the Document Rules:
- `name`: 문서의 전체 경로. **id는 별도 필드가 아니라 `name`의 마지막 부분**.
- `products/`: 컬렉션.
- `1`: 문서 id.
- `fields`: 타입이 붙은 값들. `stringValue`(문자), `doubleValue`(소수), `integerValue`(정수, 문자열로 옴), `booleanValue`.
- `createTime`, `updateTime`: Firestore가 자동으로 붙임.
@@K Further Reference & Official Resources
공식 문서 링크예요. 시험 범위는 아니에요.

@@NOTE I-Firebase/fb-getting-started.md
@@S _doc | type
코스노트판 실습이에요. Lab 7의 Product Shop에 Firestore와 로그인을 붙여요. 강의(Reading List)와 같은 개념을 다른 앱으로 한 번 더 보는 거라, 랩 하기 전에 읽어 두면 좋아요.
@@K _pre
Lab 7 Product Shop 프로젝트(`app/`, `store/productsAtom.ts`)를 그대로 이어서 해요. 강의는 새 프로젝트(`src/app/`)라서 **파일 경로가 다른 것**에 주의하세요.
@@K 1. Create a Firebase Account and Project
Firebase 콘솔에서 프로젝트 만들기. **Get started by setting up a Firebase project**(이미 있으면 Create a new Firebase project) → 이름 → AI assistance는 아무거나 → **Google Analytics 끄기** → Continue.
@@K Register your App
**Settings > General > Your apps > Web(`</>`)**. 휴대폰 앱인데 "Web"인 이유: 우리 앱은 웹 방식(HTTPS fetch)으로 Firebase와 대화하니까. Hosting은 설정 안 해요. 나오는 `firebaseConfig`에서 **projectId, apiKey** 두 개만 필요해요.
@@K 2. Set Up Cloud Firestore
순서 외우기: **Databases & Storage > Firestore > Create database > Standard edition > database ID `(default)` 그대로 + 위치(캐나다 없음, 미국) > Start in test mode > Scheduled backups 끄기(Blaze 유료 플랜 필요) > Create**.
@@K Add a Products Collection
Start collection `products` → Auto-ID → 필드 `name`(string), `price`(**double**, 소수), `description`(string). 필드 이름은 문서마다 **철자까지 똑같이**. Lab 7 상품을 그대로 넣으면 돼요.
@@K 3. Integrate Firebase into your Expo Router App
SDK 설정 파일 대신 **URL과 키를 한 파일**에 모아 둬요.
@@K Configuration Setup
`config/firebaseConfig.js`에 `firebaseConfig = { projectId, apiKey }`와 `firestoreEndpoint`. 강의의 `src/firebase/config.ts`(PROJECT_ID, API_KEY, FIRESTORE_URL, AUTH_URL)와 **역할이 같아요**. 이름만 다를 뿐.
@@K 4. Modify the Product Shop to Read from Firestore
`productsAtom`을 하드코딩 배열 대신 빈 배열로 시작하고, **쓰기 전용(action) atom**이 `fetch`로 받아 와서 `set`해요. 목록, 상세, Settings 화면은 **atom만 읽으니까 하나도 안 바꿔도** 따라와요. Lab 7에서 "상품은 atom 한 곳에만"을 강조한 이유가 여기서 나와요. `doubleValue`를 `Number`로 풀고, id는 `name`의 끝에서.
@@K 5. Add User Authentication
- 콘솔: **Security > Authentication > Get Started > Email/Password 켜기**(Email link는 끄기).
- `store/authAtom.ts`: `atom<string | null>(null)`, 토큰 문자열 또는 null.
- `app/auth.tsx`에서 `fetch`로 signUp/signInWithPassword → `idToken`을 atom에 저장.
- 코스노트는 `useSegments` + `router.replace` + effect로 화면을 바꾸지만, 강의는 더 짧은 **`Stack.Protected`**를 써요. 둘 다 "토큰이 있으면 탭, 없으면 로그인"이라는 같은 일이에요.

@@NOTE I-Firebase/fb-auth.md
@@S _doc | read
Firebase Authentication을 REST로 쓰는 구조 설명이에요. 엔드포인트 이름과 에러 메시지, 토큰 흐름이 시험에 나와요.
@@K _pre
로그인을 직접 만들면 암호화, 비밀번호 해싱, 토큰 발급, 만료 처리를 다 해야 해요. Firebase Auth는 이걸 **Google 서버**가 해 줘요.
@@K The REST Identity Toolkit Architecture
SDK 리스너 없이, **Web API Key**를 붙인 `POST` 요청 두 종류로 끝나요. 서버 이름이 Firestore와 **다른** `identitytoolkit.googleapis.com`이라 config에 `AUTH_URL`을 따로 둬요.
@@K 1. Creating an Account (Sign Up)
- `POST .../accounts:signUp?key=API_KEY`
- body: `{ email, password, returnSecureToken: true }`
- 응답: 고유 사용자 id `localId` + 임시 세션 토큰 `idToken`.
@@K 2. Validating Credentials (Sign In)
- `POST .../accounts:signInWithPassword?key=API_KEY`
- 성공 200 + 새 토큰, 실패 시 에러 메시지. 코스노트는 `EMAIL_NOT_FOUND`, `INVALID_PASSWORD`라고 쓰지만, 현재 Firebase는 둘을 합쳐 **`INVALID_LOGIN_CREDENTIALS`**로 답해요(강의 노트 기준). 어느 쪽이 틀렸는지 알려 주지 않아야 남의 계정 존재 여부를 알아낼 수 없으니까요.
@@K Managing Session State with Jotai
토큰을 **Jotai atom**에 넣고, 레이아웃이 그 atom을 읽어서 "토큰 없음 → 로그인 화면 / 있음 → (tabs)"를 결정해요. 로그인 `fetch`가 성공해 atom이 바뀌는 순간 화면이 **자동으로** 바뀌어요(따로 navigate 안 함).
@@K Step-by-Step Implementation Strategy
1. 콘솔에서 Web API Key 찾기. 2. `store/authAtom.ts`. 3. `fetch` 로그인 함수. 4. 루트 레이아웃에서 atom 보고 화면 바꾸기. 5. 로그아웃 = atom을 비우기(`null`). **서버에 요청 안 해요.**

@@LEC week-10.1-notes.md
@@S _doc | type
교수님 Week 10 라이브 코딩이에요. 새 프로젝트 Reading List: 책 목록 읽기 → 상세 → 로그인 → 추가/삭제 → 보안 규칙. 파일은 config.ts, books.ts(firebase), auth.ts, store/books.ts, store/user.ts, 화면 4개예요.
@@S Firebase and Cloud Firestore | read
Firebase, Firestore, CRUD 표 정리예요. 코스노트 fb-intro와 같은 내용을 짧게.
@@S Firebase Project Setup | type
할 일: Firebase 콘솔에서 프로젝트를 만들고, Web 앱을 등록하고, Firestore를 test mode로 만들기
@@S Create the Project | type
할 일: Get started by setting up a Firebase project, 이름 reading-list, Analytics 끄기
@@S Register a Web App | type
할 일: Settings > General > Your apps > Web, projectId와 apiKey 복사
@@S Create the Database | type
할 일: Databases & Storage > Firestore > Create database > Standard > (default) + 미국 > test mode > 백업 끄기
@@S Expo Project Setup | type
할 일: npx create-expo-app@latest books --template default@sdk-58, reset-project(n), npm install jotai, output single
@@S Example: Reading Books | type
Firestore에서 책을 읽어 목록과 상세에 보여 주는 첫 예제예요.
@@S Starter Code | type
할 일: src/firebase/config.ts에 PROJECT_ID, API_KEY, FIRESTORE_URL, AUTH_URL 만들기 (내 값으로 바꾸기)
@@S Step 1 - Add Books and See Them | type
할 일: 콘솔에서 books 컬렉션에 책 3권 추가 후 컬렉션 URL을 브라우저로 열어 JSON 보기
@@S Step 2 - Fetch and Unwrap the Books | type
할 일: src/firebase/books.ts에 Book, FirestoreDocument, toBook, getBooks, getBook
@@S Step 3 - Show the List | type
할 일: src/store/books.ts의 booksAtom과 loadBooksAtom, index.tsx 목록(로딩/에러/재시도), _layout 제목
@@S Step 4 - One Book | type
할 일: src/app/books/[id].tsx에서 getBook(id)로 한 권 불러오기
@@S What to Show | read
404, 콘솔 수정 반영, 잘못된 컬렉션/프로젝트 실험이에요.
@@S Example: Signing In | type
Firebase Authentication으로 가입, 로그인, 화면 보호, 로그아웃을 붙여요.
@@S Turn On Email Sign-In | type
할 일: Security > Authentication > Get started > Email/Password 켜기
@@S Step 1 - Sign Up and Sign In Requests | type
할 일: src/firebase/auth.ts의 sendCredentials, signUp, signIn과 src/store/user.ts의 userAtom
@@S Step 2 - The Sign-In Screen | type
할 일: src/app/sign-in.tsx, submit(signIn)과 submit(signUp) 버튼 두 개
@@S Step 3 - Protect the Screens | type
할 일: _layout.tsx를 Stack.Protected 두 개(guard user !== null / user === null)로
@@S Step 4 - Sign Out | type
할 일: index.tsx에 useAtom(userAtom)과 ListFooterComponent의 Sign Out 버튼
@@S What to Show | read
에러 메시지, 콘솔 Users, 새로고침하면 로그아웃되는 이유예요.
@@S Example: Adding and Deleting | type
POST와 DELETE에 토큰을 실어 보내고, 보안 규칙으로 막아 봐요.
@@S Step 1 - Add a Book | type
할 일: NewBook, toFields, addBook(POST + Bearer), src/app/add.tsx, 헤더 Add 버튼
@@S Step 2 - Delete a Book | type
할 일: deleteBook(DELETE), [id].tsx에 remove와 Delete 버튼
@@S Step 3 - Only Signed-In Users Can Write | type
할 일: Firestore Rules 탭에 read true / write request.auth != null 규칙 Publish
@@S What to Show | read
Authorization 줄을 빼면 403이 나는지 확인하는 실험이에요.
@@S Finished Code | read
파일 9개 완성본이에요. 막히면 파일 하나씩 비교하세요.
@@S Firebase Checklist | read
교수님 요약이에요. 시험 직전에 꼭 보세요.
@@K Firebase and Cloud Firestore
- 지금까지 데이터: 앱 안 배열(하드코딩) 또는 남의 API(Week 5 jsonplaceholder, 읽기만). 오늘은 **내 DB**에 **읽고 쓰기**.
- Firestore: **document**(필드 묶음, 책 한 권)가 **collection**(`books`) 안에. 문서마다 id.
- 모든 컬렉션과 문서에 URL이 있어서 `fetch`로 써요. `firebase` npm 패키지는 일부러 안 써요(진짜 요청을 보려고).
- 오늘 앱 **Reading List**는 지난주 shop이 아니라 **새 프로젝트**예요.
@@K Firebase Project Setup
브라우저(Firebase 콘솔)에서 하는 부분. 메뉴 이름이 가끔 바뀌니 비슷한 걸 찾으면 돼요.
@@K Create the Project
1. console.firebase.google.com 로그인
2. **Get started by setting up a Firebase project**(이미 있으면 Create a new Firebase project), 이름 `reading-list`, Continue
3. AI assistance 아무거나
4. **Google Analytics 끄기** → Create project
@@K Register a Web App
- 앱은 웹 방식으로 Firebase와 대화하니 **Web** 앱으로 등록(휴대폰에서 돌아가도).
- `firebaseConfig`에서 **projectId**와 **apiKey**만 필요. projectId는 `reading-list-1a2b3`처럼 뒤에 글자가 붙으니 **복사**하세요.
- **API key는 비밀번호가 아니에요.** 어느 프로젝트로 가는 요청인지만 알려 주고, 앱의 모든 복사본에 들어가요. 데이터를 지키는 건 오늘 마지막에 할 **보안 규칙**. (시험 단골 O/X)
@@K Create the Database
**Databases & Storage > Firestore > Create database > Standard edition > ID `(default)` 그대로(앱 URL이 이 이름을 씀) + 미국 위치 > Start in test mode > Scheduled backups 끄기(Blaze 유료) > Create**.

**Test mode** = 프로젝트 ID를 아는 **누구나 30일 동안** 읽고 쓰기. 그래서 진짜 개인 데이터 금지, 마지막에 규칙으로 교체.
@@K Expo Project Setup
Week 9와 같아요: `--template default@sdk-58` → `reset-project`(n) → `npm install jotai` → `app.json` output `"single"` → `npx expo start` + **w**.

Firebase `fetch`는 브라우저와 휴대폰에서 똑같이 동작해서 오늘 건 전부 브라우저로 보여 줄 수 있어요.

빨간 화면 `[Refresh] Expected to find the updated module.`은 **코드 문제가 아니에요**. 새로고침(r), 반복되면 `npx expo start -c`(캐시 지우기).
@@K Example: Reading Books
목표: 콘솔에 책을 넣고 → 앱이 `GET`으로 읽어 → 목록과 상세에 표시.
@@K Starter Code
`src/firebase/config.ts`에 설정을 **한 파일에만**:
- `PROJECT_ID`, `API_KEY`: 내 값으로 교체. `your-project-id`는 진짜 프로젝트가 아니에요.
- `FIRESTORE_URL` = `.../projects/${PROJECT_ID}/databases/(default)/documents`. 컬렉션은 `+ "/books"`, 문서는 `+ "/books/abc123"`.
- `AUTH_URL` = `https://identitytoolkit.googleapis.com/v1/accounts`. 로그인은 **다른 Google 서버**.
- 화면이 아니라서 `src/app/` 밖 `src/firebase/`에.
@@K Step 1 - Add Books and See Them
- 콘솔: Start collection `books` → **Auto-ID** → 필드 `title`(string), `author`(string), `pages`(**int64**, 정수). 3권, 필드 이름 철자 똑같이.
- 코드 전에 컬렉션 URL을 **브라우저 주소창**에 열어서 JSON 직접 보기(브라우저 = `GET`).
- `403 Cloud Firestore API has not been used in project your-project-id` → 자리표시자를 안 바꾼 것.

JSON에서 볼 3가지 (시험 단골):
1. **id는 필드가 아니라 `name`의 마지막 `/` 뒤**.
2. 모든 값이 **타입 객체로 감싸져** 있음: `stringValue`, `integerValue`, `doubleValue`, `booleanValue`.
3. 정수 `310`이 **문자열 `"310"`**으로 옴. int64가 JS number로 정확히 못 담을 만큼 클 수 있어서.

목록은 응답의 `documents` 배열. **빈 컬렉션은 `{}`**(documents 자체가 없음).
@@K Step 2 - Fetch and Unwrap the Books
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
@@K Step 3 - Show the List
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
@@K Step 4 - One Book
- 상세는 atom에서 찾지 않고 **`getBook(id)`로 Firestore에 직접** 물어봐요. 링크로 바로 열려서 목록이 아직 없어도 되게.
- `useEffect(..., [id])`: id가 바뀌면 다시 가져옴.
- `<Stack.Screen options={{ title: book.title }} />`: Week 9의 데이터로 제목 정하기.
@@K What to Show
1. 책을 누르면 Firestore에서 불러와 헤더에 제목.
2. `/books/nope` → 404 → `No book with id nope.`
3. 콘솔에서 pages 수정 → **r** → 새 숫자. **DB가 유일한 진실(single source of truth)**.
4. `/bookz` 오타 → 에러가 아니라 **`No books yet.`**(없는 컬렉션 = 빈 컬렉션). 없는 PROJECT_ID → `res.ok` false → 에러 화면. 이 차이가 시험에 나오기 좋아요.
@@K Example: Signing In
Firebase Authentication이 계정 저장과 비밀번호 확인을 하고, 앱은 email/password를 보내서 **ID token**(누구인지 증명하는 긴 문자열)을 받아요.
@@K Turn On Email Sign-In
**Security > Authentication > Get started > Sign-in method > Email/Password** 첫 스위치만 켜고 Save. Email link(passwordless)는 끄기.
@@K Step 1 - Sign Up and Sign In Requests
- `sendCredentials(action, email, password)`: 가입과 로그인은 **같은 body, URL 끝만 다름**(`accounts:signUp` / `accounts:signInWithPassword`). `?key=${API_KEY}` 필수.
- `action: "signUp" | "signInWithPassword"`: Week 8의 **문자열 리터럴 유니언** 타입. 오타를 TypeScript가 잡아 줘요.
- `returnSecureToken: true` → 응답에 `idToken`. refresh token, user id도 오지만 오늘은 안 씀.
- 실패 이유는 `data.error.message`: `EMAIL_EXISTS`, `INVALID_EMAIL`, `WEAK_PASSWORD : Password should be at least 6 characters`, `INVALID_LOGIN_CREDENTIALS`.
- 토큰은 **1시간** 후 만료 → 오늘은 다시 로그인. 실제 앱은 refresh token으로 갱신.
- `src/store/user.ts`: `atom<User | null>(null)`. null = 로그인 안 함.
@@K Step 2 - The Sign-In Screen
- `submit(send)`: **함수를 매개변수로** 받아서 버튼 두 개가 함수 하나를 공유. `submit(signIn)`, `submit(signUp)`. 함수도 값이에요.
- 성공하면 atom에 user를 넣기만 하고 **navigate 안 함**. 화면 전환은 레이아웃이 해요(Step 3).
- 에러는 `Text`로(`Alert.alert`는 브라우저에서 무반응).
- `(e as Error).message`: catch는 아무 값이나 받을 수 있어서 TypeScript에 "이건 Error야"라고 알려 줌.
- `secureTextEntry`(비밀번호 가리기), `autoCapitalize="none"`, `keyboardType="email-address"`.
@@K Step 3 - Protect the Screens
```tsx
<Stack.Protected guard={user !== null}> 목록, 상세 </Stack.Protected>
<Stack.Protected guard={user === null}> sign-in </Stack.Protected>
```
- `guard`가 `false`면 안의 화면이 **숨겨져요**. 링크나 주소로 가려 해도 볼 수 있는 첫 화면으로 보냄.
- 레이아웃이 `userAtom`을 읽으니 로그인/로그아웃 때 **다시 렌더링** → guard가 뒤집혀 화면이 저절로 바뀜.
- 코스노트의 `useSegments + router.replace + effect` 방식보다 **짧은 새 방식**.
- 레이아웃이 처음 jotai를 import하면 `[Refresh]` 빨간 화면이 뜰 수 있음 → 새로고침(로그아웃되니 다시 로그인).
@@K Step 4 - Sign Out
- `useAtom(userAtom)` → `[user, setUser]`.
- `ListFooterComponent`에 `Signed in as {user?.email}`와 Sign Out.
- 로그아웃 = **`setUser(null)` 한 줄**. Firebase에 요청 없음. 앱이 토큰을 잊으면 guard가 나머지를 함.
@@K What to Show
1. `index`가 첫 파일인데도 **Sign In**부터 열림(guard 때문).
2. 계정 없는 이메일 → `INVALID_LOGIN_CREDENTIALS`, 3글자 비밀번호로 가입 → `WEAK_PASSWORD`.
3. 가입 성공 → 자동으로 목록.
4. 콘솔 **Authentication > Users**에 계정이 보이지만 **비밀번호는 어디에도 안 보임**(본인에게도).
5. Sign Out → 다시 Sign In.
6. 로그인 후 브라우저 새로고침 → **로그아웃됨**. user는 메모리의 atom에만 있어서 새로고침 = 앱 새로 시작.
@@K Example: Adding and Deleting
쓰기도 같은 `fetch`인데 **메서드, body, 토큰**이 추가될 뿐이에요.
@@K Step 1 - Add a Book
- `NewBook`: id 없는 책(Firestore가 id를 정하니까).
- `toFields`: `toBook`의 **반대**. `pages: { integerValue: String(book.pages) }`, 보낼 때도 문자열.
- `addBook`: **컬렉션 URL**에 `POST`, body `JSON.stringify({ fields: toFields(book) })`, 헤더 `Content-Type: application/json` + **`Authorization: Bearer ${idToken}`**. 응답이 새 문서(GET과 같은 모양) → `toBook`으로 풀면 새 id를 알 수 있음.
- `add.tsx`:
  - `user!.idToken`: `Stack.Protected` 덕분에 여기선 user가 null일 수 없어서 `!` 안전.
  - `Number(pages)` + `Number.isInteger(pageCount) && pageCount >= 1` 검증 후 전송 (TextInput은 항상 문자열).
  - 성공 시 `setBooks(prev => [...prev, book].sort(...))`: **목록을 다시 fetch하지 않고** 받은 책을 atom에 추가. updater 형태.
  - `router.back()`.
- 레이아웃 헤더: `headerRight: () => <Button title="Add" onPress={() => router.push("/add")} />`, `add` 화면을 첫 Protected에 추가.
@@K Step 2 - Delete a Book
- `deleteBook`: **문서 URL**에 `DELETE`, **body 없음**, 토큰 헤더만.
- `[id].tsx`의 `remove`: `deleteBook` → `setBooks(prev => prev.filter(b => b.id !== id))` → `router.back()`.
- import 교체 시 **첫 줄 react import는 유지**(useEffect, useState 계속 씀).
@@K Step 3 - Only Signed-In Users Can Write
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
@@K What to Show
1. 추가, 삭제 여전히 됨(토큰 보내니까).
2. `addBook`의 `Authorization` 줄 주석 처리 → **403** → `Could not save the book.` → 원상복구.
3. 컬렉션 URL을 브라우저로 열면 로그인 없이도 **읽기는 됨**(`read: if true`).
@@K Finished Code
`config.ts`, `books.ts`(firebase), `auth.ts`, `store/books.ts`, `store/user.ts`, `_layout.tsx`, `index.tsx`, `books/[id].tsx`, `add.tsx`, `sign-in.tsx`. 시험 전에 **`books.ts`의 함수 4개(getBooks, getBook, addBook, deleteBook)를 안 보고** 쓸 수 있는지 확인하세요.
@@K Firebase Checklist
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

@@TEXT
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
