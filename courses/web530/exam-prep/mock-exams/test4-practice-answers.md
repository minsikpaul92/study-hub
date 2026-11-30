# WEB530 Test 4 교수님 샘플 프로그래밍 문제 풀이와 해설

> 문제 원문: `repo-md/sample-test-questions/test-4-programming.md` (교수님 GitHub, 2026-11-30 공지와 함께 올라옴)
> 아래 모범답안은 TypeScript 검사기(`tsc --strict`, react-native 0.81 타입)로 **에러 0개, `any` 0개**를 확인했고, react-native-web으로 그려서 화면 글자가 원문의 "Checking your work"와 같은 것을 확인했어요.
> 교수님 말: "The test questions use different apps and ask for different things than the practice, so practise the skills rather than memorising these answers." 그래서 답을 외우지 말고, **각 줄을 내 말로 설명할 수 있는지**를 보세요. 같은 기술을 다른 앱으로 연습하는 변형 문제 6개는 `test4-practice-variants.md`.

## 시험 형식 요약 (공지 + 샘플)

| 항목 | 내용 |
|---|---|
| 시간 | 80분, Week 8~10 (TypeScript, Expo와 Expo Router, Firebase) |
| 프로그래밍 | **2문항, 각 7점** (샘플 합계 14점, 권장 약 28분) |
| Q1 | 이미 돌아가는 앱에 타입 붙이기: 유니온, null이 될 수 있는 state, props interface(optional prop, 함수 prop), 이벤트 핸들러 타입, 타입 검사기가 찾은 버그 하나 고치기 |
| Q2 | Firestore 응답 사본을 리스트로: plain data interface, 문서 하나를 푸는 함수(id, 감싸진 값, 문자열로 온 정수, 빠진 필드), 배열 state, FlatList |
| 방식 | 문항마다 starter Snack(이미 `App.tsx`), 지시사항은 맨 위 주석, Web 미리보기, `App.tsx`를 답안 칸에 붙여 넣기 |
| 나머지 | 짧은 서술 + 객관식은 Blackboard에 직접. **Expo Router와 Firebase는 여기서** 나오고, Link, fetch 요청, 보안 규칙 같은 코드 몇 줄을 쓰게 함 |

**시험장 팁**
- 물결선이 있어도 앱은 돌아가요. "No errors"는 앱을 멈추는 에러만 세요. **편집기**를 위에서 아래까지 스크롤해서 물결선 0개를 확인.
- 로그인, 저장이 안 되니 몇 분마다 `App.tsx`를 복사해 두기.
- 하다가 막혀도 **빈칸으로 내지 않기.** 타입 몇 개만 붙여도 부분 점수.

---

## Question 1. Gym Class Booking (7점)

### 할 일 순서 (12분 안에)

1. **위에서부터 데이터 타입** (3점): `type Level`, `interface GymClass`(`spotsLeft?`), `CLASSES: GymClass[]` → 물결선이 생긴 `"expert"`를 `"advanced"`로.
2. **컴포넌트 props** (1점): `interface ClassCardProps` → `{ gymClass, booked, onBook }: ClassCardProps`.
3. **state와 핸들러** (3점): `useState<string | null>(null)`, `useState<Filter>("all")` + `FILTERS: Filter[]`, `text: string`, `id: string`.
4. 스크롤해서 물결선 0개 확인. "Prove your types" 실수 4개를 해 보고 되돌리기.

### ✅ 모범답안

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

// 1) 허용된 세 값만 받는 유니온 타입
type Level = "beginner" | "intermediate" | "advanced";

// 2) CLASSES 한 칸의 모양. spotsLeft는 없을 수도 있으니 ?
interface GymClass {
  id: string;
  name: string;
  level: Level;
  spotsLeft?: number;
}

// 3) 필터는 "all" 또는 Level
type Filter = "all" | Level;

const CLASSES: GymClass[] = [
  { id: "c1", name: "Morning Yoga", level: "beginner", spotsLeft: 4 },
  { id: "c2", name: "Spin", level: "intermediate", spotsLeft: 0 },
  { id: "c3", name: "Open Swim", level: "beginner" },
  { id: "c4", name: "Boxing", level: "advanced", spotsLeft: 6 }, // "expert"는 Level이 아니라서 고침
  { id: "c5", name: "Pilates", level: "intermediate", spotsLeft: 2 },
  { id: "c6", name: "Circuit Training", level: "advanced" },
];

const FILTERS: Filter[] = ["all", "beginner", "intermediate", "advanced"];

// 4) props interface: onBook은 id(string)를 받고 아무것도 돌려주지 않는 함수
interface ClassCardProps {
  gymClass: GymClass;
  booked: boolean;
  onBook: (id: string) => void;
}

function ClassCard({ gymClass, booked, onBook }: ClassCardProps) {
  const full = gymClass.spotsLeft === 0;
  const spots =
    gymClass.spotsLeft === undefined
      ? "No limit"
      : `${gymClass.spotsLeft} spots left`;

  return (
    <View style={booked ? styles.cardBooked : styles.card}>
      <Text style={styles.name}>{gymClass.name}</Text>
      <Text style={styles.detail}>
        {gymClass.level} - {spots}
      </Text>
      <Button
        title={booked ? "Booked" : full ? "Full" : "Book"}
        disabled={booked || full}
        onPress={() => onBook(gymClass.id)}
      />
    </View>
  );
}

export default function MyApp() {
  const [search, setSearch] = useState("");
  // 5) state 타입: 꺾쇠 안에 타입
  const [filter, setFilter] = useState<Filter>("all");
  const [bookedId, setBookedId] = useState<string | null>(null);

  // 6) 이벤트 핸들러 매개변수 타입
  function handleSearch(text: string) {
    setSearch(text);
  }

  function book(id: string) {
    setBookedId(id);
  }

  const shown = CLASSES.filter(
    (c) =>
      (filter === "all" || c.level === filter) &&
      c.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const booked = CLASSES.find((c) => c.id === bookedId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Gym Classes</Text>
      <TextInput
        style={styles.input}
        placeholder="Search classes"
        value={search}
        onChangeText={handleSearch}
      />
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            style={filter === f ? styles.filterOn : styles.filter}
            onPress={() => setFilter(f)}
          >
            <Text>{f}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.message}>
        {booked ? `Booked: ${booked.name}` : "Nothing booked yet"}
      </Text>
      {shown.map((c) => (
        <ClassCard
          key={c.id}
          gymClass={c}
          booked={c.id === bookedId}
          onBook={book}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  heading: { fontSize: 28, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#ccc" },
  filterOn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#2E7D32", backgroundColor: "#E8F5E9" },
  message: { fontSize: 16, color: "#555" },
  card: { padding: 16, borderRadius: 8, backgroundColor: "#F5F5F5", gap: 4 },
  cardBooked: { padding: 16, borderRadius: 8, backgroundColor: "#E8F5E9", gap: 4 },
  name: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
});
```

### 🇰🇷 한 줄씩 해설

- **`type Level = "beginner" | "intermediate" | "advanced";`** 문자열 리터럴 **유니온**이에요. "이 세 글자 중 하나만"이라는 뜻. 그냥 `string`으로 하면 `"expert"`도 통과해서 버그를 못 잡아요.
- **`spotsLeft?: number`** `?`는 "없어도 된다"(optional). Open Swim처럼 정원이 없는 수업은 `spotsLeft`가 아예 없어요. 그래서 컴포넌트의 `gymClass.spotsLeft === undefined` 비교가 말이 되는 거예요. `?`를 안 붙이면 Open Swim 줄에 `Property 'spotsLeft' is missing` 물결선.
- **`const CLASSES: GymClass[] = [...]`** 배열 변수에 타입을 붙이는 순간 각 항목이 검사돼요. 그래서 Boxing의 `"expert"`에 물결선이 생겨요. 실행 중에는 Boxing이 어떤 레벨 필터에도 안 나오는 **조용한 버그**였는데, 타입이 찾아 준 거예요. 지시대로 `"advanced"`로 고쳐요.
- **`type Filter = "all" | Level;`** 필터는 레벨 세 개에 `"all"`을 더한 것. 유니온끼리 합칠 수 있어요. `FILTERS: Filter[]`로 해야 `.map((f) => ... setFilter(f))`의 `f`가 `Filter`가 돼서 `setFilter(f)`에 물결선이 없어요. `FILTERS`를 타입 없이 두면 `f`가 `string`이라 `setFilter(f)`에서 에러!
- **`onBook: (id: string) => void;`** 함수 prop의 타입 모양: `(매개변수: 타입) => 돌려주는 타입`. 아무것도 안 돌려주면 `void`. 부모가 넘기는 `book(id: string)`과 모양이 맞아야 해요. `book(id: number)`로 바꾸면 `onBook={book}`에 물결선이 생기는 이유.
- **`function ClassCard({ gymClass, booked, onBook }: ClassCardProps)`** 타입은 **구조분해 괄호 뒤**에 붙여요. `{ gymClass: GymClass, ... }`처럼 안에 쓰면 그건 "이름 바꾸기"라서 틀려요(Week 8 함정).
- **`useState<string | null>(null)`** `useState(null)`만 쓰면 TypeScript는 "영원히 null"이라고 생각해서 `setBookedId(id)`에서 에러. **초기값이 `null`이나 `[]`면 꺾쇠로 타입을 적는다**가 규칙.
- **`useState<Filter>("all")`** 초기값 `"all"`만 보면 TypeScript는 `string`으로 넓혀요. 그러면 아무 문자열이나 들어가니 지시("only ever all or a Level")를 못 지켜요.
- **`handleSearch(text: string)`** `TextInput`의 `onChangeText`는 문자열을 줘요. `book(id: string)`은 `onBook`에서 id를 받아요.
- `search`는 `useState("")`라서 타입을 안 적어도 `string`으로 잘 추론돼요. 꼭 필요한 곳에만 적으면 돼요.

### 자주 하는 실수

| 실수 | 결과 |
|---|---|
| `useState<Level>("all")` | `"all"`은 Level이 아니라 물결선. `"all" \| Level` 필요 |
| `FILTERS`에 타입 안 붙임 | `setFilter(f)`에 `string is not assignable` |
| `onBook: Function` 또는 `any` | 감점. 매개변수와 반환 타입을 써야 함 |
| `spotsLeft: number \| undefined` (물음표 없이) | Open Swim에 "missing" 물결선. `?`가 필요 |
| `"expert"`를 그대로 두고 Level에 `"expert"` 추가 | 지시 위반. 고칠 것은 데이터 쪽 |

---

## Question 2. Plant Shop (7점)

### 할 일 순서 (16분 안에)

1. `interface Plant` (id, name, price, stock, indoor).
2. `toPlant(doc)` 다섯 줄: `doc.fields ?? {}` → id는 `doc.name.split("/").pop()` → 각 값은 `?.stringValue ?? 기본값` → stock은 `Number(...)`.
3. `useState<Plant[]>((RESPONSE.documents ?? []).map(toPlant))`.
4. 버튼 → FlatList(`keyExtractor`, `ListHeaderComponent`, `renderItem` 세 줄).
5. `EMPTY_RESPONSE`로 바꿔서 `0 plants` 확인 후 되돌리기, `console.log(plants[0].id)`로 id 확인.

### ✅ 모범답안 (starter의 FirestoreDocument, RESPONSE는 그대로 두고 그 아래만)

```tsx
import { useState } from "react";
import { View, Text, FlatList, Button, StyleSheet } from "react-native";

// What Firestore sends for one document in the plants collection.
// Every value is wrapped in an object that names its type, and whole
// numbers arrive as strings. A field can be missing.
interface FirestoreDocument {
  name: string;
  fields?: {
    name?: { stringValue: string };
    price?: { doubleValue: number };
    stock?: { integerValue: string };
    indoor?: { booleanValue: boolean };
  };
}

// A copy of a real response from GET .../documents/plants.
const RESPONSE: { documents?: FirestoreDocument[] } = {
  documents: [
    {
      name: "projects/plant-shop-3c9d2/databases/(default)/documents/plants/aT6vN1qLp8",
      fields: {
        name: { stringValue: "Monstera" },
        price: { doubleValue: 34.99 },
        stock: { integerValue: "12" },
        indoor: { booleanValue: true },
      },
    },
    {
      name: "projects/plant-shop-3c9d2/databases/(default)/documents/plants/H2kWm7Rx0e",
      fields: {
        name: { stringValue: "Snake Plant" },
        price: { doubleValue: 24.5 },
        stock: { integerValue: "0" },
        indoor: { booleanValue: true },
      },
    },
    {
      name: "projects/plant-shop-3c9d2/databases/(default)/documents/plants/qZ4cY9bTu5",
      fields: {
        name: { stringValue: "Lavender" },
        price: { doubleValue: 12 },
        stock: { integerValue: "30" },
        indoor: { booleanValue: false },
      },
    },
    {
      name: "projects/plant-shop-3c9d2/databases/(default)/documents/plants/Lm3Ps8Dv1j",
      fields: {
        price: { doubleValue: 9.99 },
        indoor: { booleanValue: false },
      },
    },
  ],
};

// An empty collection comes back like this, with no documents at all.
const EMPTY_RESPONSE: { documents?: FirestoreDocument[] } = {};

// 1) 화면이 쓰는 평범한 모양 (감싸기 없음)
interface Plant {
  id: string;
  name: string;
  price: number;
  stock: number;
  indoor: boolean;
}

// 2) Firestore 문서 하나를 Plant 하나로 풀기
function toPlant(doc: FirestoreDocument): Plant {
  const fields = doc.fields ?? {}; // fields 자체가 없어도 안 터지게
  return {
    id: doc.name.split("/").pop() ?? "", // 경로 마지막 조각이 id
    name: fields.name?.stringValue ?? "Unnamed plant",
    price: fields.price?.doubleValue ?? 0,
    stock: Number(fields.stock?.integerValue ?? 0), // "12" -> 12
    indoor: fields.indoor?.booleanValue ?? false,
  };
}

export default function MyApp() {
  // 3) 배열 state. documents가 없으면 빈 배열
  const [plants, setPlants] = useState<Plant[]>(
    (RESPONSE.documents ?? []).map(toPlant)
  );

  function removeSoldOut() {
    setPlants((prev) => prev.filter((p) => p.stock > 0));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Plant Shop</Text>
      <Button title="Remove sold out" onPress={removeSoldOut} />
      <FlatList
        data={plants}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Text style={styles.count}>{plants.length} plants</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.detail}>
              ${item.price.toFixed(2)} - {item.indoor ? "Indoor" : "Outdoor"}
            </Text>
            {item.stock > 0 ? (
              <Text style={styles.detail}>{item.stock} in stock</Text>
            ) : (
              <Text style={styles.soldOut}>Sold out</Text>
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
  row: { padding: 20, borderBottomWidth: 1, borderColor: "#ddd" },
  name: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
  soldOut: { fontSize: 14, color: "#C62828" },
});
```

### 🇰🇷 한 줄씩 해설

- **`interface Plant`** 화면이 쓰는 **평범한 모양**. Firestore의 감싸진 모양(`{ stringValue: ... }`)은 `toPlant` 안에서만 보이고 화면은 몰라요. Week 10 `toBook`과 같은 생각이에요.
- **`const fields = doc.fields ?? {};`** `fields`는 `?`라서 아예 없을 수 있어요. 빈 객체로 바꿔 두면 다음 줄들이 `fields.name?.`로 안전하게 들어가요.
- **`id: doc.name.split("/").pop() ?? ""`** 문서 `name`은 `projects/plant-shop-3c9d2/databases/(default)/documents/plants/aT6vN1qLp8` 같은 **경로**. `/`로 잘라 마지막 조각이 id. `pop()`은 `string | undefined`라서 `?? ""`(또는 노트처럼 `!`). 문서의 `name`(경로)과 필드 `name`(식물 이름)은 **다른 것**이라고 교수님이 starter에 경고까지 해 놨어요.
- **`name: fields.name?.stringValue ?? "Unnamed plant"`** 감싸진 값 풀기 공식: `fields.필드?.타입Value ?? 기본값`. 마지막 문서는 name이 없어서 `"Unnamed plant"`.
- **`stock: Number(fields.stock?.integerValue ?? 0)`** int64는 **문자열**(`"12"`)로 와요. `Number()`가 없으면 `stock > 0`은 되는 것 같아도 `stock === 0` 같은 비교가 깨지고, 인터페이스 `stock: number`와도 안 맞아 물결선. stock이 없으면 `0` → Sold out.
- **`price: fields.price?.doubleValue ?? 0`** `doubleValue`는 이미 숫자라 `Number` 불필요. `12`는 `toFixed(2)`로 `12.00`.
- **`useState<Plant[]>(...)`** 배열 state는 타입을 적어요. `(RESPONSE.documents ?? [])`: 빈 컬렉션은 `{}`로 와서 `documents`가 없어요. 이게 없으면 `EMPTY_RESPONSE`에서 `Cannot read properties of undefined (reading 'map')`.
- **`ListHeaderComponent`** "At the top of the list, **as part of the list**"는 리스트 안에 머리글을 두라는 뜻. 같이 스크롤돼요.
- **`keyExtractor={(item) => item.id}`** 콘솔에 key 경고가 없으려면 필요해요. id가 이미 문자열이라 `toString()` 불필요.
- **`removeSoldOut`** `prev.filter(...)`로 **새 배열**. 원래 배열을 직접 바꾸지 않아요. `onPress={removeSoldOut}`처럼 **함수 자체**를 넘겨요(괄호 붙이면 바로 실행돼 버림).
- **`${item.price.toFixed(2)}`** JSX 안의 `$`는 그냥 글자이고 `{...}`가 값이에요. 템플릿 문자열이 아니니 헷갈리지 않기.

### 자주 하는 실수

| 실수 | 결과 |
|---|---|
| `id: doc.name` | id가 `projects/...` 경로 전체. console.log 확인에서 걸림 |
| `stock: fields.stock?.integerValue` | 타입이 `string \| undefined`라 물결선 |
| `RESPONSE.documents.map(toPlant)` | `documents`가 `undefined`일 수 있다는 물결선, EMPTY_RESPONSE에서 크래시 |
| 개수를 FlatList 밖 `Text`로 | "as part of the list" 지시 위반 |
| `plants.filter(...)`만 하고 `setPlants` 안 함 | 버튼을 눌러도 아무 변화 없음 |
| `onPress={removeSoldOut()}` | 그리는 순간 실행, 렌더 중 state 변경 경고 |

---

## 이것만은 외워서 쓸 수 있게

```tsx
type Level = "a" | "b" | "c";                       // 유니온
interface Item { id: string; note?: string; }       // optional
interface CardProps { item: Item; onPick: (id: string) => void; }  // 함수 prop
function Card({ item, onPick }: CardProps) { ... }   // 구조분해 뒤에 타입
const [picked, setPicked] = useState<string | null>(null);  // null state
const [items, setItems] = useState<Item[]>([]);              // 배열 state
function handleText(text: string) { ... }            // onChangeText
function handleSwitch(value: boolean) { ... }        // Switch onValueChange

function toItem(doc: FirestoreDocument): Item {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop() ?? "",
    title: fields.title?.stringValue ?? "Untitled",
    count: Number(fields.count?.integerValue ?? 0),
    price: fields.price?.doubleValue ?? 0,
    done: fields.done?.booleanValue ?? false,
  };
}
const [list, setList] = useState<Item[]>((RESPONSE.documents ?? []).map(toItem));
```
