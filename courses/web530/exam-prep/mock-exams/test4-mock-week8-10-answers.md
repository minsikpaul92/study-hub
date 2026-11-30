# WEB530 Mock Test 4 정답과 해설 (Weeks 8 to 10, 공지 형식)

> 문제지: `test4-mock-week8-10.md` (2026-11-30 교수님 공지와 공식 샘플 형식으로 재구성)
> 정답은 **굵은 글씨 + ✅**. 각 문항 밑 "어디에 나와 있나"는 강의노트 위치예요.
> 강의노트 약어: W8 = Week 8.1 Notes (TypeScript), W9 = Week 9.1 Notes (Expo Router), W10 = Week 10.1 Notes (Firebase). 원본은 Mac `~/Documents/WEB530/repo-md/lectures/`.
> Section 3 모범답안은 TypeScript 검사기(`tsc --strict`, react-native 0.81 타입)로 **에러 0개**, react-native-web으로 그려서 화면 글자가 "Checking your work"와 같은 것을 확인했어요.

---

## Section 1: Multiple Choice

### Q1. **✅ C**

- 정답: **C. A red squiggle appears under `count` in the editor, but the app still runs and shows `count: zero`...**
- 해설: TypeScript 타입은 휴대폰까지 가지 않아요. Metro가 타입을 지우고 평범한 JavaScript만 보내요. 그래서 타입 에러가 있어도 앱은 돌아가요. 타입 검사기는 "나를 위한 도구"이지 "앱을 막는 문"이 아니에요.
- 함정: A, B처럼 "실행이 막힌다"고 생각하기 쉬워요. Snack 아래쪽 "No errors" 표시는 런타임 에러만 세요. 빨간 물결선을 봐야 해요.
- 어디에 나와 있나: W8 "Why TypeScript?" (The types never reach the phone), "Example: Types > What to Show 2"

### Q2. **✅ B**

- 정답: **B. `useState<string[]>([])`**
- 해설: 빈 배열 `[]`만 보고는 TypeScript가 무엇이 들어갈지 몰라서 `never[]`(아무것도 못 넣는 배열)로 정해요. 꺾쇠 괄호로 "문자열 배열"이라고 알려 줘야 해요.
- 함정: A는 `string`(문자열 하나)이라 배열과 안 맞아요. C는 문법 자체가 틀려요. 규칙: **초기값이 `[]`나 `null`이면 타입을 적는다.**
- 어디에 나와 있나: W8 "Example: Typed State and Events > Step 1"

### Q3. **✅ C**

- 정답: **C. `<Stat value={320} unit="kcal" />`**
- 해설: `label`은 `?`가 없으니 필수예요. 빠지면 `Property 'label' is missing`. `unit?`은 선택이라 A처럼 빼도 되고, D처럼 빈 문자열을 줘도 돼요.
- 어디에 나와 있나: W8 "Example: Typed Props > Step 2, Step 3"

### Q4. **✅ B**

- 정답: **B. `unknown` accepts any value, but you must check it ... `any` lets you use it without a check...**
- 해설: `any`는 검사기를 꺼요. 그래서 `value.toUpperCase()`가 숫자에서 불려도 물결선이 없고, 실행하면 터져요. `unknown`도 아무 값이나 받지만, `typeof`로 확인하기 전에는 못 써요(좁히기, narrowing).
- 함정: D, TypeScript에는 런타임 검사가 없어요. 전부 편집기에서만.
- 어디에 나와 있나: W8 "Example: any and unknown"

### Q5. **✅ B**

- 정답: **B. It shows an error, because `"done"` is not one of the three allowed values.**
- 해설: 문자열 리터럴 유니온은 "이 세 글자만 허용"이라는 뜻이에요. 오타 하나가 "스피너만 계속 도는 화면" 대신 컴파일 에러가 돼요. 이게 boolean 대신 Status를 쓰는 이유예요.
- 어디에 나와 있나: W8 "Example: Typed API Data > Step 2 - Literal Types for Status"

### Q6. **✅ A**

- 정답: **A. `renderItem={({ item }: { item: User }) => ...}`**
- 해설: renderItem이 받는 것은 `{ item, index, ... }` **객체**예요. 그래서 구조분해 `{ item }` 뒤에, 그 객체의 모양 `{ item: User }`를 적어요.
- 함정: B는 매개변수 전체를 User라고 해서 틀려요(그건 객체예요). C의 `{ item: User }`는 구조분해에서 "item을 User라는 이름으로 바꿔라"라는 뜻이라 타입이 아니에요. 시험에 잘 나오는 함정!
- 어디에 나와 있나: W8 "Example: Typed API Data > Step 1", TypeScript Checklist

### Q7. **✅ C**

- 정답: **C. `/products/2`**
- 해설: 괄호 폴더 `(tabs)`는 **route group**이라 주소에서 빠져요. `products` 폴더 이름은 주소에 들어가고, `[id]`는 그 자리의 값(2)으로 바뀌어요.
- 어디에 나와 있나: W9 "Step 3 - Tabs in a Route Group", "Step 4" (The details are still `/products/2`)

### Q8. **✅ B**

- 정답: **B. A value from the address is always a string, so `2 === "2"` is `false`.**
- 해설: 주소창의 값은 언제나 문자열이에요. `===`는 타입까지 비교하니까 숫자 2와 문자열 "2"는 달라요. 그래서 노트의 데이터는 `id: "1"`처럼 문자열 id를 써요.
- 어디에 나와 있나: W9 "Step 1 - A Dynamic Route" ("It is always a string, which is why the products use string ids")

### Q9. **✅ C**

- 정답: **C. `Link` does not draw its own text link. It hands the press to its child...**
- 해설: `asChild`가 없으면 Link가 파란 글자 링크를 따로 그려요. `asChild`를 쓰면 자식(Pressable)이 링크가 되고, 카드 스타일이 그대로 유지돼요.
- 어디에 나와 있나: W9 "Step 1 - A Dynamic Route" (asChild 설명)

### Q10. **✅ C**

- 정답: **C. `router.replace("/")`**
- 해설: `push`는 스택에 화면을 **더해서** Back을 누르면 로그인으로 돌아가요. `replace`는 지금 화면을 **바꿔치기**해서 Back이 로그인을 건너뛰어요. `canGoBack()`은 이동이 아니라 "뒤로 갈 화면이 있나?" 확인용.
- 참고: Week 10의 Reading List는 `Stack.Protected`가 이 일을 대신해서 router를 안 불러요(Q15).
- 어디에 나와 있나: W9 "Step 4 - Navigate from Code" (router.replace 설명)

### Q11. **✅ B**

- 정답: **B. Inside the details screen: `<Stack.Screen options={{ title: product.name }} />`**
- 해설: 레이아웃은 어떤 상품이 열릴지 모르니까 제목을 못 정해요. 화면 안에 `name` 없는 `Stack.Screen`을 두면 "이 화면"의 옵션만 바꿔요. 화면에는 아무것도 안 그려요.
- 함정: A의 레이아웃 파일에는 `product` 변수가 없어요.
- 어디에 나와 있나: W9 "Step 2 - Titles from Data", 표 "Expo Router and React Navigation"

### Q12. **✅ C**

- 정답: **C. `pages: Number(fields.pages?.integerValue ?? 0)`**
- 해설: int64는 JavaScript 숫자보다 클 수 있어서 Firestore가 **문자열**로 보내요. `Number()`로 바꾸지 않으면 `pages + 10`이 `"31010"`이 돼요. `?.`와 `?? 0`은 필드가 빠진 문서를 위한 안전장치.
- 함정: B는 타입이 `string`이라 `Book.pages: number`와 안 맞아요.
- 어디에 나와 있나: W10 "Step 1 - Add Books and See Them" (Three things to notice), "Step 2" toBook

### Q13. **✅ B**

- 정답: **B. An empty collection comes back as `{}`, with no `documents` array.**
- 해설: 문서가 0개면 Firestore는 `{ documents: [] }`가 아니라 그냥 `{}`를 보내요. 그래서 `data.documents`가 `undefined`이고 `.map`에서 터져요. `?? []`로 빈 배열을 대신 써요.
- 어디에 나와 있나: W10 "Step 1" 마지막 bullet, "Step 2" getBooks (`data.documents ?? []`)

### Q14. **✅ B**

- 정답: **B. `DELETE` to `${FIRESTORE_URL}/books/abc123` with the `Authorization` header**
- 해설: CRUD 표 그대로: 삭제는 `DELETE`를 **문서 URL**(컬렉션 + id)로, body 없이. 보안 규칙 이후에는 토큰이 필요해요.
- 함정: A는 컬렉션 URL이라 틀려요. D는 Authentication 서버라 데이터베이스와 상관없어요.
- 어디에 나와 있나: W10 "Firebase and Cloud Firestore" CRUD 표, "Step 2 - Delete a Book"

### Q15. **✅ B**

- 정답: **B. The layout re-renders because it reads the atom. The guards flip...**
- 해설: 레이아웃이 `useAtomValue(userAtom)`로 atom을 읽으니까 값이 바뀌면 다시 그려져요. 첫 번째 guard가 true, 두 번째가 false가 되니까 앱이 알아서 목록으로 가요. 로그인 화면은 `setUser`만 하고 이동은 안 해요.
- 어디에 나와 있나: W10 "Example: Signing In > Step 2, Step 3"

### Q16. **✅ B**

- 정답: **B. `POST` to `${AUTH_URL}:signInWithPassword?key=${API_KEY}` with `email`, `password`, `returnSecureToken: true`**
- 해설: 로그인과 회원가입은 둘 다 **Authentication 서버**(`AUTH_URL`)로 가는 `POST`이고, body도 같아요. URL 끝만 `:signInWithPassword`(로그인)와 `:signUp`(가입)으로 달라요. `?key=`로 API 키를 붙여요. `returnSecureToken: true`가 있어야 응답에 ID 토큰이 와요.
- 함정: A는 Firestore(데이터베이스)로 가요. C는 가입이에요. D는 API 키를 토큰 자리에 넣었어요. Bearer 뒤에는 **ID 토큰**이 들어가고, 그것도 Firestore 요청에서 써요.
- 어디에 나와 있나: W10 "Example: Signing In > Step 1"

### Q17. **✅ B**

- 정답: **B. `onBook: (id: string) => void;`**
- 해설: 함수 prop의 타입은 **"(매개변수: 타입) => 돌려주는 타입"** 모양이에요. `book`은 문자열 id를 받고 아무것도 돌려주지 않으니까 `void`.
- 함정: D의 `function`은 TypeScript 타입이 아니에요. C는 "아무것도 안 받고 문자열을 돌려준다"는 뜻이라 반대예요. 교수님 샘플 Q1에 그대로 나온 모양이에요.
- 어디에 나와 있나: W8 "Example: Typed Props", 샘플 `test-4-programming.md` Q1 "ClassCard props"

### Q18. **✅ B**

- 정답: **B. `PATCH` to the document URL, with the new value wrapped in `fields`**
- 해설: CRUD 표: Create는 컬렉션 URL에 `POST`, Read는 `GET`, **Update는 문서 하나에 `PATCH`**, Delete는 문서 하나에 `DELETE`. 보낼 때도 받을 때처럼 `{ fields: { pages: { integerValue: "320" } } }` 모양으로 감싸요.
- 함정: A의 `POST`는 컬렉션에 **새 문서**를 만들어요.
- 어디에 나와 있나: W10 "Firebase and Cloud Firestore" CRUD 표, Firebase Checklist, 코스노트 `fb-rest-crud.md`

---

## Section 2: Short Answer

### Q19. TypeScript 문제 세 가지 (3점)

**✅ 모범답안** (Post 타입을 먼저 만든다)

```tsx
interface Post {
  id: number;
  title: string;
}
```

1. **`useState([])`가 `never[]`가 돼요.** 빈 배열은 타입을 알려 주지 않아요. → `const [posts, setPosts] = useState<Post[]>([]);`
2. **`useState(null)`은 항상 `null` 타입이에요.** 나중에 숫자 id를 넣으면 에러. → `const [selected, setSelected] = useState<number | null>(null);`
3. **`json: any`가 검사기를 꺼요.** API 데이터는 인터페이스로 설명해야 해요. 그리고 renderItem의 item도 타입이 없어요. → `.then((json: Post[]) => setPosts(json))` 그리고 `renderItem={({ item }: { item: Post }) => ...}`

- 채점: 문제 하나당 1점. "무엇이 문제인지" 설명 + 고친 줄이 있어야 만점. `res.ok` 확인이 빠진 것을 세 번째로 적어도 이유가 맞으면 인정(Week 5, 8 둘 다 강조).
- 어디에 나와 있나: W8 "Typed State and Events > Step 1, 2", "Typed API Data > Step 1", "any and unknown", TypeScript Checklist

### Q20. 폴더 구조 (3점)

**✅ 모범답안**

(a) `cart.tsx` → `/cart`, `products/index.tsx` → `/products`, `products/[id].tsx` → `/products/3`. (`(tabs)`는 주소에 안 들어가요.)

(b) **`src/app/` 안의 파일은 전부 화면(route)이 돼요.** 데이터와 atom은 화면이 아니니까 `app/` 옆(`src/data`, `src/store`)에 둬요. `cart.ts`를 `app/` 안에 넣으면 Expo Router가 그것을 `/cart` 같은 화면으로 만들려고 하는데 `export default` 컴포넌트가 없으니 경고가 나고, 탭 화면 이름과도 꼬여요.

(c) `anchor`는 이 스택 맨 아래에 항상 둘 화면이에요. 없으면 `/products/3`을 바로 열었을 때 **스택에 상세 화면 하나만** 있어서 목록이 밑에 없고 **뒤로가기 화살표도 없어요.**

- 어디에 나와 있나: W9 "Why Expo Router?", "Step 3", "Step 4", Expo Router Checklist 첫 줄

### Q21. getBook (3점)

**✅ 모범답안**

(a) `fetch`는 **네트워크가 끊겼을 때만** reject돼요. 404, 403, 500도 "응답이 왔다"로 성공 처리돼서 `.catch()`로 안 가요. 그래서 `res.ok`를 직접 보고 throw해요. 404는 "그 id의 책이 없다"는 정상적인 답이라서 에러 대신 `null`을 돌려주고, 화면이 `No book with id ...`라고 말할 수 있게 해요.

(b) id는 `name`의 **마지막 부분**이에요(`.../documents/books/EDt3mPzk...`). `doc.name.split("/").pop()!`로 `/`로 자르고 마지막 조각을 가져와요.

(c) 규칙이 `request.auth != null`을 요구하니까 토큰 없는 요청은 **403 Forbidden**. `res.ok`가 false라서 `addBook`이 throw하고, 화면은 `Could not save the book. Try again.`을 보여 줘요.

- 어디에 나와 있나: W10 "Step 2 - Fetch and Unwrap" (getBook, toBook), "Step 3 - Only Signed-In Users Can Write", "What to Show 2"

### Q22. 로그인 (3점)

**✅ 모범답안**

(a) 로그인 상태는 **앱이 가진 ID 토큰**이 전부예요. Firebase 쪽에 "세션"이 있는 게 아니라서, atom을 `null`로 만들어 토큰을 잊으면 끝이에요. 그 다음은 레이아웃의 guard가 sign-in 화면으로 보내요.

(b) user는 **Jotai atom, 즉 메모리**에만 있어요. 새로고침하면 앱이 처음부터 다시 시작해서 atom이 초기값 `null`로 돌아가요. (완성된 앱은 토큰을 저장하고 refresh token으로 갱신해요.)

(c) API 키는 비밀번호가 아니라 **"어느 프로젝트에 보내는 요청인지"만 알려 주는 값**이에요. 데이터를 지키는 것은 Google 서버에서 돌아가는 **security rules**예요. 앱 코드는 누구나 바꿀 수 있지만 규칙은 못 바꿔요.

- 어디에 나와 있나: W10 "Register a Web App" (API key is not a password), "Step 4 - Sign Out", "What to Show 6", "Step 3 - Only Signed-In Users Can Write"

---

### Q23. Link, router, Redirect (3점)

**✅ 모범답안**

(a)
```tsx
<Link href={`/products/${item.id}`} asChild>
  <Pressable style={styles.card}>
    <Text style={styles.name}>{item.name}</Text>
  </Pressable>
</Link>
```
(`import { Link } from "expo-router";`도 필요해요.) 주소에는 `(tabs)`가 안 들어가요. `asChild`가 없으면 Link가 자기 글자 링크를 따로 그려서 카드 스타일이 깨져요.

(b)
```tsx
<Button title="About" onPress={() => router.push("/about")} />
<Button title="Back" onPress={() => router.back()} />
```
(`import { router } from "expo-router";`) **onPress에는 함수를 넘겨요.** `onPress={router.push("/about")}`처럼 쓰면 그리는 순간 바로 이동해 버려요. Paul이 자주 놓치는 onPress 연결 부분이에요.

(c)
```tsx
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/products" />;
}
```
`Redirect`는 그려지자마자 `router.replace`처럼 화면을 바꿔요.

- 채점: 각 1점. (a)는 `href` 템플릿 문자열과 `asChild` 둘 다, (b)는 화살표 함수로 감싼 push와 back, (c)는 `export default` 컴포넌트가 Redirect를 돌려주면 만점.
- 어디에 나와 있나: W9 "Step 2 - Link to It", "Step 4 - Navigate from Code", "Step 1 - A Dynamic Route"(asChild), "Step 4 - Tabs"(Redirect)

### Q24. fetch 요청 쓰기 (3점)

**✅ 모범답안**

(a) 로그인
```ts
const res = await fetch(`${AUTH_URL}:signInWithPassword?key=${API_KEY}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password, returnSecureToken: true }),
});
```

(b) 추가 (컬렉션 URL에 POST, 값은 감싸서, 정수는 **문자열**로)
```ts
const res = await fetch(`${FIRESTORE_URL}/recipes`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${idToken}`,
  },
  body: JSON.stringify({
    fields: {
      title: { stringValue: "Pancakes" },
      minutes: { integerValue: "20" },
    },
  }),
});
```

(c) 삭제 (문서 URL에 DELETE, body 없음)
```ts
const res = await fetch(`${FIRESTORE_URL}/recipes/${id}`, {
  method: "DELETE",
  headers: { Authorization: `Bearer ${idToken}` },
});
if (!res.ok) throw new Error(`HTTP ${res.status}`);
```

- 채점: 각 1점. 자주 깎이는 곳: (a) `?key=` 빠짐, `JSON.stringify` 빠짐. (b) `fields`로 안 감쌈, `minutes: 20`(숫자)로 보냄, 토큰 빠짐, `/recipes/` 뒤에 id를 붙임. (c) 컬렉션 URL에 DELETE, `res.ok` 확인 없음(fetch는 403, 404에서도 reject 안 돼요).
- 어디에 나와 있나: W10 "Signing In > Step 1"(sendCredentials), "Adding and Deleting > Step 1"(toFields, addBook), "Step 2"(deleteBook)

### Q25. 보안 규칙 (3점)

**✅ 모범답안**

(a)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /recipes/{recipeId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```
`write`는 create, update, delete를 모두 포함해요. `{recipeId}`는 그 컬렉션의 모든 문서에 맞는 자리 표시예요.

(b) **403 Forbidden.** 토큰이 없으니 `request.auth`는 **`null`**이에요. 앱에서는 `res.ok`가 false라서 throw하고, 화면이 에러 메시지를 보여 줘요.

(c) `allow read: if true;`를 `allow read: if request.auth != null;`로 바꿔요(또는 `allow read, write: if request.auth != null;` 한 줄). 규칙은 **Google 서버에서** 돌아가서 앱을 가진 사람이 바꿀 수 없어요. API 키는 앱 안에 들어 있어서 누구나 볼 수 있고, "어느 프로젝트인지"만 알려 주는 값이지 비밀번호가 아니에요.

- 채점: 각 1점. (a)는 `match /recipes/{...}`와 두 `allow` 줄이 핵심. 컬렉션 이름을 `books`로 그대로 베끼면 0.5점.
- 어디에 나와 있나: W10 "Step 3 - Only Signed-In Users Can Write", "What to Show 2, 3", "Register a Web App"(API key)

---

## Section 3: Programming

### P1. Study Room Booking (7점)

**채점 기준 (샘플과 같은 배분)**

| 부분 | 점수 | 확인할 것 |
|---|---|---|
| The data | 3 | `RoomType` 유니온, `Room` 인터페이스(`screen?: boolean`), `ROOMS: Room[]`, `"Group"`을 `"group"`으로 고침 |
| RoomCard props | 1 | `RoomCardProps`(`onReserve: (id: string) => void`, `note?: string`)를 `{ ... }: RoomCardProps`로 사용 |
| State and handlers | 3 | `useState<string \| null>(null)`, `useState<TypeFilter>("all")` + `TYPES: TypeFilter[]`, `handlePeople(text: string)`, `reserve(id: string)` |

**✅ 모범답안** (starter 주석은 빼고 코드만)

```tsx
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Button,
  ScrollView,
  StyleSheet,
} from "react-native";

type RoomType = "quiet" | "group" | "lab";
type TypeFilter = "all" | RoomType;

interface Room {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
  screen?: boolean;
}

const ROOMS: Room[] = [
  { id: "r1", name: "Library 2101", type: "quiet", capacity: 2 },
  { id: "r2", name: "Library 2105", type: "group", capacity: 6, screen: true },
  { id: "r3", name: "Commons B", type: "group", capacity: 8, screen: false },
  { id: "r4", name: "Mac Lab", type: "lab", capacity: 20, screen: true },
  { id: "r5", name: "Library 3002", type: "quiet", capacity: 1 },
];

const TYPES: TypeFilter[] = ["all", "quiet", "group", "lab"];

interface RoomCardProps {
  room: Room;
  people: number;
  reserved: boolean;
  onReserve: (id: string) => void;
  note?: string;
}

function RoomCard({ room, people, reserved, onReserve, note }: RoomCardProps) {
  const tooSmall = people > room.capacity;
  const screen = room.screen ? " - screen" : "";

  return (
    <View style={reserved ? styles.cardOn : styles.card}>
      <Text style={styles.name}>{room.name}</Text>
      {note && <Text style={styles.note}>{note}</Text>}
      <Text style={styles.detail}>
        {room.type} - seats {room.capacity}
        {screen}
      </Text>
      <Button
        title={reserved ? "Reserved" : tooSmall ? "Too small" : "Reserve"}
        disabled={reserved || tooSmall}
        onPress={() => onReserve(room.id)}
      />
    </View>
  );
}

export default function MyApp() {
  const [type, setType] = useState<TypeFilter>("all");
  const [people, setPeople] = useState(1);
  const [reservedId, setReservedId] = useState<string | null>(null);

  function handlePeople(text: string) {
    const n = Number(text);
    setPeople(Number.isInteger(n) && n > 0 ? n : 1);
  }

  function reserve(id: string) {
    setReservedId(id);
  }

  const shown = ROOMS.filter((r) => type === "all" || r.type === type);
  const reserved = ROOMS.find((r) => r.id === reservedId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Study Rooms</Text>
      <View style={styles.filters}>
        {TYPES.map((t) => (
          <Pressable
            key={t}
            style={type === t ? styles.filterOn : styles.filter}
            onPress={() => setType(t)}
          >
            <Text>{t}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="How many people?"
        keyboardType="number-pad"
        onChangeText={handlePeople}
      />
      <Text style={styles.message}>
        {reserved ? `Reserved: ${reserved.name}` : "No room reserved"}
      </Text>
      {shown.map((r) => (
        <RoomCard
          key={r.id}
          room={r}
          people={people}
          reserved={r.id === reservedId}
          onReserve={reserve}
          note={r.capacity === 1 ? "Single desk" : undefined}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  heading: { fontSize: 28, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16 },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#ccc" },
  filterOn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#00695C", backgroundColor: "#E0F2F1" },
  message: { fontSize: 16, color: "#555" },
  card: { padding: 16, borderRadius: 8, backgroundColor: "#F5F5F5", gap: 4 },
  cardOn: { padding: 16, borderRadius: 8, backgroundColor: "#E0F2F1", gap: 4 },
  name: { fontSize: 18, fontWeight: "600" },
  note: { fontSize: 12, color: "#00695C" },
  detail: { fontSize: 14, color: "#666" },
});
```

**해설**

- **유니온 타입 두 개.** `RoomType`은 방 종류 세 개, 필터는 거기에 `"all"`을 더한 것. `type TypeFilter = "all" | RoomType;`처럼 기존 유니온에 하나를 더 붙일 수 있어요. 이름을 따로 안 만들고 `useState<"all" | RoomType>("all")`로 써도 정답.
- **타입이 찾아 준 버그.** `ROOMS: Room[]`를 붙이는 순간 `"Group"` 밑에 물결선이 생겨요. 대문자 G라서 `r.type === "group"` 비교가 영원히 false였던 거예요. 실행은 됐지만 **틀린 화면**이었던 버그를 타입이 잡아 준 예.
- **optional(`?`).** `screen`이 없는 방이 있으니 `screen?: boolean`. 그래서 `room.screen`은 `boolean | undefined`이고, `room.screen ? ... : ""`가 둘 다 처리해요.
- **함수 prop.** `onReserve: (id: string) => void`. 부모가 넘기는 `reserve` 함수와 모양이 같아야 해요. `reserve(id: number)`로 바꾸면 `onReserve={reserve}` 줄에 물결선이 생기는 이유예요.
- **null state.** `useState(null)`만 쓰면 타입이 영원히 `null`이라 `setReservedId(id)`에서 에러. 규칙: **초기값이 `null`이나 `[]`면 꺾쇠로 타입을 적는다.**
- **이벤트 핸들러.** `onChangeText`는 문자열을 줘요 → `text: string`. (Switch의 `onValueChange`라면 `value: boolean`.)
- 흔한 감점: 물결선이 하나라도 남음, `any`로 덮음, 지시하지 않은 동작 변경(예: Too small 로직을 바꿈).

### P2. Lost and Found (7점)

**채점 기준**

| 부분 | 점수 | 확인할 것 |
|---|---|---|
| Plain items | 4 | `FoundItem` 인터페이스, `toFoundItem`: id는 `name` 끝 조각, `Number(...integerValue)`, 빠진 필드 기본값(`??`), `doc.fields ?? {}` |
| The list | 2 | `FlatList` + `keyExtractor={(item) => item.id}`, 세 줄 표시(today 처리 포함), `ListHeaderComponent`에 `4 items, 2 waiting`, `EMPTY_RESPONSE`에서 안 터짐 |
| Mark claimed | 1 | `useState<FoundItem[]>`, `map` + 스프레드로 한 항목만 새 객체 |

**✅ 모범답안**

```tsx
import { useState } from "react";
import { View, Text, FlatList, Button, StyleSheet } from "react-native";

// What Firestore sends for one document in the items collection.
interface FirestoreDocument {
  name: string;
  fields?: {
    item?: { stringValue: string };
    location?: { stringValue: string };
    daysAgo?: { integerValue: string };
    claimed?: { booleanValue: boolean };
  };
}

const RESPONSE: { documents?: FirestoreDocument[] } = {
  documents: [
    {
      name: "projects/lost-found-9d41e/databases/(default)/documents/items/Gq2Vn5tLxa",
      fields: {
        item: { stringValue: "Black umbrella" },
        location: { stringValue: "Library" },
        daysAgo: { integerValue: "3" },
        claimed: { booleanValue: false },
      },
    },
    {
      name: "projects/lost-found-9d41e/databases/(default)/documents/items/Rt8Ks1pZwe",
      fields: {
        item: { stringValue: "Student card" },
        location: { stringValue: "Cafeteria" },
        daysAgo: { integerValue: "0" },
        claimed: { booleanValue: true },
      },
    },
    {
      name: "projects/lost-found-9d41e/databases/(default)/documents/items/Bm6Hy0cQuo",
      fields: {
        item: { stringValue: "AirPods case" },
        daysAgo: { integerValue: "12" },
        claimed: { booleanValue: false },
      },
    },
    {
      name: "projects/lost-found-9d41e/databases/(default)/documents/items/Wd3Ej7rNsk",
      fields: {
        location: { stringValue: "Gym" },
        claimed: { booleanValue: true },
      },
    },
  ],
};

// An empty collection comes back like this, with no documents at all.
const EMPTY_RESPONSE: { documents?: FirestoreDocument[] } = {};

interface FoundItem {
  id: string;
  item: string;
  location: string;
  daysAgo: number;
  claimed: boolean;
}

function toFoundItem(doc: FirestoreDocument): FoundItem {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop() ?? "",
    item: fields.item?.stringValue ?? "Unknown item",
    location: fields.location?.stringValue ?? "Unknown location",
    daysAgo: Number(fields.daysAgo?.integerValue ?? 0),
    claimed: fields.claimed?.booleanValue ?? false,
  };
}

export default function MyApp() {
  const [items, setItems] = useState<FoundItem[]>(
    (RESPONSE.documents ?? []).map(toFoundItem)
  );

  function markClaimed(id: string) {
    // map으로 새 배열, 바꿀 항목만 스프레드로 새 객체
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, claimed: true } : i))
    );
  }

  const waiting = items.filter((i) => !i.claimed).length;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Lost and Found</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Text style={styles.count}>
            {items.length} items, {waiting} waiting
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.item}>{item.item}</Text>
            <Text style={styles.detail}>
              {item.location} - {item.daysAgo === 0 ? "today" : `${item.daysAgo} days ago`}
            </Text>
            {item.claimed ? (
              <Text style={styles.claimed}>Claimed</Text>
            ) : (
              <>
                <Text style={styles.detail}>Waiting</Text>
                <Button title="Mark claimed" onPress={() => markClaimed(item.id)} />
              </>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  heading: { fontSize: 28, fontWeight: "700", paddingHorizontal: 20, marginBottom: 8 },
  count: { fontSize: 16, color: "#555", paddingHorizontal: 20, paddingVertical: 8 },
  row: { padding: 20, borderBottomWidth: 1, borderColor: "#ddd", gap: 4 },
  item: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
  claimed: { fontSize: 14, color: "#2E7D32" },
});
```

**해설**

- **id는 필드가 아니에요.** `doc.name`은 `projects/.../documents/items/Gq2Vn5tLxa` 같은 경로라서 `split("/").pop()`으로 마지막 조각을 꺼내요. `pop()`은 `string | undefined`를 돌려주니까 `?? ""`(또는 노트처럼 `!`)로 마무리. 문서의 `name`과 필드 `item`(물건 이름)을 헷갈리지 않기!
- **감싸진 값 풀기.** `fields.item?.stringValue`처럼 `?.`로 들어가고 `??`로 기본값. 마지막 문서는 `item`과 `daysAgo`가 없어도 안 터져요.
- **정수는 문자열로 와요.** `daysAgo: { integerValue: "3" }` → `Number(...)`. 안 바꾸면 `daysAgo === 0`이 `"0" === 0`이라 false가 돼서 `today`가 안 나와요.
- **빈 컬렉션.** 문서가 없으면 Firestore는 `{}`를 보내요. `(RESPONSE.documents ?? []).map(toFoundItem)`.
- **ListHeaderComponent.** "리스트의 일부로" 위에 보여 주라는 지시는 FlatList의 `ListHeaderComponent`예요. FlatList 밖에 `Text`를 두면 0.5점 깎일 수 있어요.
- **불변 업데이트.** `prev.map((i) => (i.id === id ? { ...i, claimed: true } : i))`. `i.claimed = true`처럼 직접 바꾸면 같은 배열이라 화면이 안 바뀔 수 있어요(Week 2, 6 함정).
- **onPress 연결.** `onPress={() => markClaimed(item.id)}`. 화살표 함수 없이 `onPress={markClaimed(item.id)}`라고 쓰면 그리는 순간 전부 claimed가 돼요. Paul의 약점 1순위.
- `waiting`은 state가 아니라 **계산값**이에요. 따로 state로 두면 두 값이 어긋날 수 있어요.

---

## 점수 기록표

| Section | 내 점수 | 만점 |
|---|---|---|
| 1. Multiple Choice | | 18 |
| 2. Short Answer | | 21 |
| P1 TypeScript types | | 7 |
| P2 Firestore list | | 7 |
| 합계 | | 53 |

### 틀린 문제 다시 보기 순서

1. P1에서 물결선이 남았다면: 교수님 샘플 Q1과 변형 Q1-A, B, C(`test4-practice-variants.md`)를 **타이머 12분**으로 다시.
2. P2에서 막혔다면: `toX` 함수를 보지 않고 손으로 5번 쓰기(`doc.fields ?? {}`, `split("/").pop()`, `?.stringValue ??`, `Number(...integerValue ?? 0)`, `?.booleanValue ?? false`). 그 다음 변형 Q2-A, B, C를 16분씩.
3. Q23~Q25가 비었다면: W9 Step 2, 4와 W10 Finished Code의 `auth.ts`, `books.ts`, 규칙을 손으로 베껴 쓰기. Link, fetch, 규칙은 **외워서 쓸 수 있어야** 해요.
