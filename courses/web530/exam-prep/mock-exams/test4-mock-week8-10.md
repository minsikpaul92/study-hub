# WEB530 Mock Test 4: Weeks 8 to 10 (TypeScript, Expo and Expo Router, Firebase)

> 2026-11-30 교수님 공지와 공식 샘플(`repo-md/sample-test-questions/test-4-programming.md`) 형식에 맞춰 다시 만들었어요.
> - 범위: **Week 8~10 전체** (TypeScript, Expo와 Expo Router, Firebase). 시간 **80분**. Respondus로 Blackboard에서 봐요.
> - **프로그래밍 2문항**(각 7점): Q1은 이미 돌아가는 앱에 TypeScript 타입 붙이기, Q2는 Firestore 응답 사본을 FlatList로 만들기. 둘 다 starter Snack `App.tsx` 맨 위 주석에 지시사항이 있고, Web 미리보기로 충분하고, 다 하면 `App.tsx` 전체를 답안 칸에 붙여 넣어요.
> - **Expo Router와 Firebase는 Snack에서 못 돌려서 짧은 서술에서** 나와요. Link, fetch 요청, 보안 규칙 같은 **코드 몇 줄을 직접 쓰는** 문제가 있어요(Q23~Q25).
> - 객관식도 있어요.
> 문제는 실제 시험처럼 영어로, 정답과 한글 해설은 `test4-mock-week8-10-answers.md`에 따로 있어요. 먼저 풀고 답지를 보세요.

| Section | 문항 | 배점 | 시간 가이드 |
|---|---|---|---|
| 1. Multiple Choice | Q1 ~ Q18 | 18 x 1 = 18 | 15분 |
| 2. Short Answer | Q19 ~ Q25 | 7 x 3 = 21 | 35분 |
| 3. Programming | P1, P2 | 7 + 7 = 14 | 28분 (P1 12분, P2 16분) |
| 합계 | | 53 | 80분 |

### 시험 보는 법 (교수님 샘플 그대로)

- 프로그래밍 문항마다 starter Snack이 따로 있고, 파일 이름이 이미 `App.tsx`예요. 연습할 때는 https://snack.expo.dev 를 열고 SDK 54(기본값) 그대로, `App.js`의 점 세 개 메뉴에서 **Rename to App.tsx**, 내용을 starter로 바꾸고 **Web** 미리보기를 쓰세요.
- **빨간 물결선이 TypeScript 에러예요.** 물결선이 있어도 앱은 돌아가요. 아래쪽 "No errors"는 앱을 멈추는 에러만 세요. 끝났는지는 미리보기가 아니라 **편집기**를 보고 판단해요. 위에서 아래까지 스크롤해서 물결선 0개, `any` 0개를 확인.
- 시험 중에는 Expo 로그인과 Snack 저장이 안 돼요. 몇 분마다 `App.tsx`를 안전한 곳에 복사해 두세요.
- Blackboard에서 "Test Rules and Academic Integrity Expectations"를 먼저 끝내야 시험이 열려요. 노트북에서 Respondus가 되는지 미리 확인.
- **빈칸을 비워 두지 마세요.** 짧은 서술의 코드 문제는 한 줄이라도 쓰면 부분 점수가 있어요.

---

## Section 1: Multiple Choice (1 mark each)

### Question 1

In a Snack `App.tsx`, a student writes `let count: number = "zero";` and renders `<Text>count: {count}</Text>`. What happens?

- A. Snack refuses to run the app until the type error is fixed.
- B. The app crashes with a red screen: `Type 'string' is not assignable to type 'number'`.
- C. A red squiggle appears under `count` in the editor, but the app still runs and shows `count: zero`, because the types are stripped before the code runs.
- D. TypeScript converts `"zero"` to `0`, so the screen shows `count: 0`.

### Question 2

```tsx
const [guests, setGuests] = useState([]);
// ...
setGuests((prev) => [...prev, name.trim()]);
```

The editor says `Type 'string' is not assignable to type 'never'`. Which line fixes it?

- A. `const [guests, setGuests] = useState<string>([]);`
- B. `const [guests, setGuests] = useState<string[]>([]);`
- C. `const [guests: string[], setGuests] = useState([]);`
- D. `const [guests, setGuests] = useState([""]);` is the only fix, because `useState` cannot take a type.

### Question 3

```tsx
interface StatProps {
  label: string;
  value: number;
  unit?: string;
}
```

Which use of `<Stat />` has a type error?

- A. `<Stat label="Steps" value={8412} />`
- B. `<Stat label="Distance" value={6.2} unit="km" />`
- C. `<Stat value={320} unit="kcal" />`
- D. `<Stat label="Floors" value={0} unit="" />`

### Question 4

Which statement about `any` and `unknown` is true?

- A. Both turn the checker off, so `value.toUpperCase()` is allowed on either one.
- B. `unknown` accepts any value, but you must check it (for example with `typeof value === "string"`) before you can use it. `any` lets you use it without a check, so mistakes reach the running app.
- C. `any` only accepts strings and numbers. `unknown` accepts everything.
- D. `unknown` is a runtime check: the app throws if the value is not the right type.

### Question 5

```tsx
type Status = "loading" | "ready" | "error";
const [status, setStatus] = useState<Status>("loading");
// ...
setStatus("done");
```

What does TypeScript do with the last line?

- A. Nothing. A `Status` is a string, and `"done"` is a string.
- B. It shows an error, because `"done"` is not one of the three allowed values.
- C. It adds `"done"` to the `Status` type automatically.
- D. It changes the value to `"loading"`, the first value of the union.

### Question 6

A `FlatList` shows `User` objects. `keyExtractor` has no squiggles, but `renderItem={({ item }) => ...}` says `Binding element 'item' implicitly has an 'any' type`. What is the Week 8 fix?

- A. `renderItem={({ item }: { item: User }) => ...}`
- B. `renderItem={(item: User) => ...}`
- C. `renderItem={({ item: User }) => ...}`
- D. `renderItem={({ item }) => ...} as User`

### Question 7

In an Expo Router project, which address shows the file `src/app/(tabs)/products/[id].tsx` for the product with id `2`?

- A. `/(tabs)/products/2`
- B. `/tabs/products/2`
- C. `/products/2`
- D. `/products?id=2`

### Question 8

The data file has `{ id: 2, name: "Keyboard" }` (a number id). The details screen does this, and always shows "No product with id 2".

```tsx
const { id } = useLocalSearchParams<{ id: string }>();
const product = PRODUCTS.find((p) => p.id === id);
```

Why?

- A. `useLocalSearchParams` only works inside a `(tabs)` folder.
- B. A value from the address is always a string, so `2 === "2"` is `false`. That is why the notes use string ids.
- C. `find` stops after the first product, so it never reaches id 2.
- D. The file must be named `[productId].tsx` for `id` to have a value.

### Question 9

```tsx
<Link href={`/products/${item.id}`} asChild>
  <Pressable style={styles.card}>
    <Text style={styles.name}>{item.name}</Text>
  </Pressable>
</Link>
```

What does `asChild` do?

- A. It makes the details screen a child of the list screen in the stack.
- B. It passes `item.id` to the `Pressable` as a prop.
- C. `Link` does not draw its own text link. It hands the press to its child, so the whole styled card becomes the link.
- D. It opens the link in a new browser tab on the web.

### Question 10

After a successful sign-in, the app should go to the list, and pressing Back should **not** return to the sign-in screen. Which call fits that description?

- A. `router.push("/")`
- B. `router.back()`
- C. `router.replace("/")`
- D. `router.canGoBack()`

### Question 11

The details screen title depends on which product is showing. Where do the Week 9 notes set it?

- A. In the root layout: `<Stack.Screen name="products/[id]" options={{ title: product.name }} />`
- B. Inside the details screen: `<Stack.Screen options={{ title: product.name }} />`
- C. With `navigation.setOptions` in a `useEffect`, because Expo Router has no `options`.
- D. In `app.json`, under `"web"`.

### Question 12

Firestore sends this field for a book: `"pages": { "integerValue": "310" }`. Which line in `toBook` gives a correct `pages: number`?

- A. `pages: fields.pages`
- B. `pages: fields.pages?.integerValue ?? 0`
- C. `pages: Number(fields.pages?.integerValue ?? 0)`
- D. `pages: fields.pages?.integerValue.length`

### Question 13

```ts
const data = await res.json();
return data.documents.map(toBook);
```

This works with three books, but crashes with `Cannot read properties of undefined (reading 'map')` after the last book is deleted. Why, and what is the fix?

- A. Firestore returns `null` for an empty collection. Fix: `if (data === null) return [];`
- B. An empty collection comes back as `{}`, with no `documents` array. Fix: `const docs = data.documents ?? [];` then `docs.map(toBook)`.
- C. `res.json()` must be called twice. Fix: `await (await res.json()).json()`.
- D. Firestore deletes the collection URL with the last document. Fix: create a dummy document.

### Question 14

Which request deletes the book with id `abc123`?

- A. `fetch(`${FIRESTORE_URL}/books`, { method: "DELETE", body: JSON.stringify({ id: "abc123" }) })`
- B. `fetch(`${FIRESTORE_URL}/books/abc123`, { method: "DELETE", headers: { Authorization: `Bearer ${idToken}` } })`
- C. `fetch(`${FIRESTORE_URL}/books/abc123`, { method: "POST", body: JSON.stringify({ delete: true }) })`
- D. `fetch(`${AUTH_URL}:delete?key=${API_KEY}`, { method: "DELETE" })`

### Question 15

The root layout is below. The user is on the sign-in screen and signs in, so `setUser(...)` stores a user in `userAtom`. What happens next?

```tsx
const user = useAtomValue(userAtom);
return (
  <Stack>
    <Stack.Protected guard={user !== null}>
      <Stack.Screen name="index" />
    </Stack.Protected>
    <Stack.Protected guard={user === null}>
      <Stack.Screen name="sign-in" />
    </Stack.Protected>
  </Stack>
);
```

- A. Nothing, until the sign-in screen calls `router.push("/")`.
- B. The layout re-renders because it reads the atom. The guards flip, so the app moves from the sign-in screen to the list by itself.
- C. The app reloads, so the user is signed out again.
- D. Both screens are shown, one on top of the other.

### Question 16

Which request signs in an existing user with Firebase Authentication?

- A. `fetch(`${FIRESTORE_URL}/users`, { method: "GET", body: JSON.stringify({ email, password }) })`
- B. `fetch(`${AUTH_URL}:signInWithPassword?key=${API_KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, returnSecureToken: true }) })`
- C. `fetch(`${AUTH_URL}:signUp?key=${API_KEY}`, { method: "POST", body: JSON.stringify({ email, password }) })`
- D. `fetch(`${AUTH_URL}/signIn`, { method: "POST", headers: { Authorization: `Bearer ${API_KEY}` } })`

### Question 17

A component is used like `<ClassCard gymClass={c} booked={false} onBook={book} />`, where `function book(id: string) { setBookedId(id); }`. Which line belongs in `ClassCardProps`?

- A. `onBook: string;`
- B. `onBook: (id: string) => void;`
- C. `onBook: () => string;`
- D. `onBook: function;`

### Question 18

Which request changes the page count of the book with id `abc123` without creating a new document?

- A. `POST` to `${FIRESTORE_URL}/books` with the new page count in the body
- B. `PATCH` to `${FIRESTORE_URL}/books/abc123` with the new value wrapped in `fields`
- C. `GET` to `${FIRESTORE_URL}/books/abc123?pages=320`
- D. `DELETE` the book, then `POST` it again, because Firestore cannot update

---

## Section 2: Short Answer (3 marks each)

### Question 19

The code below runs, but it has three TypeScript problems that the Week 8 checklist says to fix. For each one, say what the problem is and write the fixed line. One mark per problem.

```tsx
const URL = "https://jsonplaceholder.typicode.com/posts";

export default function MyApp() {
  const [posts, setPosts] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(URL)
      .then((res) => res.json())
      .then((json: any) => setPosts(json));
  }, []);

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => (
        <Pressable onPress={() => setSelected(item.id)}>
          <Text>{item.title}</Text>
        </Pressable>
      )}
    />
  );
}
```

### Question 20

A project has this `src/` folder.

```
src/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   └── (tabs)/
│       ├── _layout.tsx
│       ├── cart.tsx
│       └── products/
│           ├── _layout.tsx
│           ├── index.tsx
│           └── [id].tsx
├── data/
│   └── products.ts
└── store/
    └── cart.ts
```

(a) Write the address of `cart.tsx`, `products/index.tsx` and `products/[id].tsx` (for id `3`). (1 mark)

(b) Why are `products.ts` and `cart.ts` outside `src/app/`? What would happen if `cart.ts` were moved into `src/app/`? (1 mark)

(c) `src/app/(tabs)/products/_layout.tsx` has `export const unstable_settings = { anchor: "index" };`. What goes wrong without it when someone opens `/products/3` directly from a link? (1 mark)

### Question 21

```ts
export async function getBook(id: string): Promise<Book | null> {
  const res = await fetch(`${FIRESTORE_URL}/books/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return toBook(await res.json());
}
```

(a) Why does the function check `res.status` and `res.ok` by hand instead of relying on `.catch()` or `try/catch`? Why does a 404 return `null` instead of throwing? (1 mark)

(b) A Firestore document has no `id` field. Where does `toBook` get the id from, and how? (1 mark)

(c) After the Week 10 security rules are published (`allow write: if request.auth != null;`), what happens to an `addBook` request that has no `Authorization: Bearer ...` header, and what does the screen show? (1 mark)

### Question 22

(a) Signing out in the Reading List app is only `setUser(null)`. Why is no request to Firebase needed? (1 mark)

(b) A user signs in, then reloads the browser page, and is signed out. Why? (1 mark)

(c) The API key is in `config.ts`, which ships inside every copy of the app. Why is that acceptable, and what actually protects the data? (1 mark)

### Question 23

These questions use the Week 9 shop. The files are `src/app/(tabs)/products/index.tsx` (the list), `src/app/(tabs)/products/[id].tsx` (the details) and `src/app/about.tsx`.

(a) In the list, each product is drawn by this card. Write the lines that make the **whole card** a link to that product's details screen. (1 mark)

```tsx
<Pressable style={styles.card}>
  <Text style={styles.name}>{item.name}</Text>
</Pressable>
```

(b) Write a `Button` titled `About` that goes to the About screen when pressed, using `router`, and a second `Button` titled `Back` that goes back to the previous screen. (1 mark)

(c) Nothing lives at `/` any more, because the shop is in a tab. Write the whole `src/app/index.tsx` file so that opening the app sends the user straight to `/products`. (1 mark)

### Question 24

A recipe app keeps recipes in a Firestore collection named `recipes`. Each recipe has `title` (string) and `minutes` (int64). `config.ts` exports `FIRESTORE_URL`, `AUTH_URL` and `API_KEY`. The signed-in user's token is in `idToken`.

(a) Write the `fetch` call (with `await`) that signs a user in with `email` and `password` and asks for an ID token. (1 mark)

(b) Write the `fetch` call that **adds** a recipe titled `Pancakes` that takes `20` minutes. Remember how Firestore wants the values, and send the token. (1 mark)

(c) Write the `fetch` call that **deletes** the recipe whose id is in `id`, and the line after it that makes a failed request throw. (1 mark)

### Question 25

(a) Write the Firestore security rules for the `recipes` collection so that **anyone** can read recipes but only a **signed-in** user can create, change or delete them. Include the `rules_version` line and the `service` block. (1 mark)

(b) With those rules published, the app sends a `DELETE` without an `Authorization` header. What status code does Firestore send, and what is `request.auth` for that request? (1 mark)

(c) Change your rules so that only signed-in users can **read** recipes too. Write only the line(s) you change. Then explain why the rules, and not hiding the API key, are what protect the data. (1 mark)

---

## Section 3: Programming (7 marks each)

> 실제 시험처럼 지시사항은 starter 맨 위 주석에 있어요. Snack을 하나씩 따로 열고, `App.tsx`로 이름을 바꾼 뒤 starter를 통째로 붙여 넣으세요.

### P1. Study Room Booking (7 marks, about 12 minutes)

_App.tsx_

```tsx
/*
  WEB530 Mock Test 4 - Programming Question 1: Study Room Booking (7 marks)

  This app already works: filter the rooms by type, enter how many
  people are coming, and reserve a room. It is a TypeScript file with no
  types in it, so the editor shows red squiggles. Add the types. Do not
  change what the app does, except for the one fix asked for below.
  When you finish, App.tsx should have no red squiggles and no `any`.

  The data (3 marks)
  - Add a type named RoomType that allows only "quiet", "group" and
    "lab".
  - Add an interface named Room that describes one item in ROOMS. Only
    some rooms have a screen (true or false), so the interface has to
    allow it to be missing. Then give ROOMS the type Room[].
  - Once ROOMS is typed, one room gets a squiggle. That is why it never
    shows when you tap "group". Fix it so it is a group room.

  RoomCard props (1 mark)
  - Add an interface named RoomCardProps and use it for RoomCard's
    props. onReserve is a function that receives the room id (a string)
    and returns nothing. note is optional text.

  State and handlers (3 marks)
  - reservedId starts as null. Type it so it can hold a room id or null.
  - type must only ever be "all" or a RoomType. Type that state, and
    type TYPES to match.
  - Give handlePeople's and reserve's parameters types.
*/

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

const ROOMS = [
  { id: "r1", name: "Library 2101", type: "quiet", capacity: 2 },
  { id: "r2", name: "Library 2105", type: "group", capacity: 6, screen: true },
  { id: "r3", name: "Commons B", type: "Group", capacity: 8, screen: false },
  { id: "r4", name: "Mac Lab", type: "lab", capacity: 20, screen: true },
  { id: "r5", name: "Library 3002", type: "quiet", capacity: 1 },
];

const TYPES = ["all", "quiet", "group", "lab"];

function RoomCard({ room, people, reserved, onReserve, note }) {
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
  const [type, setType] = useState("all");
  const [people, setPeople] = useState(1);
  const [reservedId, setReservedId] = useState(null);

  function handlePeople(text) {
    const n = Number(text);
    setPeople(Number.isInteger(n) && n > 0 ? n : 1);
  }

  function reserve(id) {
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

**Checking your work**

- 타입을 붙이기 전에 먼저 앱을 써 보세요: **group**을 누르면 `Library 2105`만 나와요(`Commons B`가 빠져 있어요). 사람 수에 `3`을 치면 `Library 2101`과 `Library 3002`가 **Too small**. `Mac Lab`을 예약하면 `Reserved: Mac Lab`.
- 끝나면 파일 어디에도 빨간 물결선이 없어요. **group**을 누르면 `Commons B`도 나오고, 나머지는 전과 똑같아요.
- 타입이 일하는지 증명해 보기 (하나씩 실수해 보고 물결선을 확인한 뒤 되돌리기):
  - `ROOMS`의 type 하나를 `"office"`로 바꾸기
  - `Library 2101`에서 `screen`을 빼 보기 (원래 없어요). `Library 2105`에서 `screen`을 지워도 물결선이 **없어야** 해요.
  - `TYPES`에 `"everything"` 넣기
  - `reserve`의 매개변수를 `id: number`로 바꾸기

### P2. Lost and Found (7 marks, about 16 minutes)

_App.tsx_

```tsx
/*
  WEB530 Mock Test 4 - Programming Question 2: Lost and Found (7 marks)

  Campus security keeps found items in a Cloud Firestore collection
  named items. You cannot reach Firebase here, so RESPONSE below is a
  copy of what Firestore sent back for a GET on that collection. Your
  app turns it into a list. No styling is needed: every style you need
  is at the bottom.

  Careful: each document has a name (its path, which ends with the
  document id) AND a field called item (what was found).

  Plain items (4 marks)
  - Add an interface named FoundItem: id, item, location, daysAgo and
    claimed. daysAgo is a number and claimed is true or false.
  - Write a function toFoundItem(doc: FirestoreDocument): FoundItem:
      - id is the document id.
      - daysAgo must be a number.
      - One document has no location: show "Unknown location". The
        last document has no item and no daysAgo: show "Unknown item",
        found 0 days ago. Any missing claimed means false.

  The list (2 marks)
  - Show the items in a FlatList, with the id as the key. Each row:
        Black umbrella
        Library - 3 days ago          (or "today" when daysAgo is 0)
        Waiting                       (or Claimed, styles.claimed)
  - At the top of the list, as part of the list, show
    "4 items, 2 waiting" (styles.count). Check that EMPTY_RESPONSE
    shows "0 items, 0 waiting" without crashing, then change it back.

  Mark claimed (1 mark)
  - Keep the items in state, typed as an array of FoundItem. Each row
    that is waiting has a "Mark claimed" button. Pressing it changes
    only that item to claimed, so the row says Claimed, its button
    disappears and the waiting count goes down. Do not change the
    state array or an item in place.

  When you finish, App.tsx should have no red squiggles and no `any`.
*/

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

export default function MyApp() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Lost and Found</Text>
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

**Checking your work**

- 제목 밑 리스트 맨 위가 `4 items, 2 waiting`.
- 첫 줄: `Black umbrella`, `Library - 3 days ago`, `Waiting`, **Mark claimed** 버튼. `Student card`는 `Cafeteria - today`, `Claimed`, 버튼 없음.
- `AirPods case`는 `Unknown location - 12 days ago`. 마지막 줄은 `Unknown item`, `Gym - today`, `Claimed`.
- `Black umbrella`의 **Mark claimed**를 누르면 그 줄만 `Claimed`가 되고 버튼이 사라지고, 위가 `4 items, 1 waiting`.
- `RESPONSE`를 `EMPTY_RESPONSE`로 바꾸면 `0 items, 0 waiting`, 크래시 없음. 다시 되돌리기.
- 빨간 물결선 0개, 브라우저 콘솔에 `key` 경고 없음. `console.log(items[0].id)`가 `Gq2Vn5tLxa`(경로 전체가 아니라)를 찍는지 확인 후 지우기.

---

## 끝나고

- 정답과 해설: `test4-mock-week8-10-answers.md`
- 교수님 샘플 풀이: `test4-practice-answers.md`, 같은 형식의 변형 문제 6개: `test4-practice-variants.md`
- 예전 모의시험의 짧은 코딩 7문항(Expo Router 파일 쓰기, Jotai 등): `test4-extra-coding-drills.md`
