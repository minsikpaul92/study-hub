# WEB530 Test 4 변형 연습 문제 정답과 해설

> 문제: `test4-practice-variants.md`. 모든 모범답안은 `tsc --strict`(react-native 0.81 타입)로 에러 0개, react-native-web으로 그려서 아래 "확인할 것"의 글자가 나오는 것을 확인했어요.
> 채점은 샘플과 같아요. Q1: 데이터 3점, props 1~2점, state와 핸들러 2~3점. Q2: plain 타입과 변환 함수 4점, 리스트 2점, 버튼 동작 1점.

---

## Q1-A. Library Holds

### 확인할 것

- `author`로 검색해 보기: `her`를 치면 Dune만. **Available only**를 켜면 The Hobbit과 Station Eleven만.
- starter 상태에서는 세 번째 줄 제목이 **비어 있어요**(오타 버그). 고치면 `Station Eleven`이 보여요.
- The Hobbit 밑에 `Staff pick`. Dune은 `checked-out (due Dec 4)`.
- The Hobbit에 hold를 걸면 `On hold: The Hobbit`, 버튼은 `On hold for you`.
- 타입 증명: `status`를 `"lost"`로 바꾸기(물결선), Dune에서 `dueDate` 지우기(물결선 없어야 함), `placeHold(id: number)`(물결선).

### ✅ 모범답안

```tsx
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Switch,
  Button,
  ScrollView,
  StyleSheet,
} from "react-native";

type Status = "available" | "checked-out" | "on-hold";

interface Book {
  id: string;
  title: string;
  author: string;
  status: Status;
  dueDate?: string;
}

const BOOKS: Book[] = [
  { id: "b1", title: "The Hobbit", author: "J.R.R. Tolkien", status: "available" },
  { id: "b2", title: "Dune", author: "Frank Herbert", status: "checked-out", dueDate: "Dec 4" },
  { id: "b3", title: "Station Eleven", author: "Emily St. John Mandel", status: "available" },
  { id: "b4", title: "Educated", author: "Tara Westover", status: "on-hold" },
  { id: "b5", title: "Circe", author: "Madeline Miller", status: "checked-out", dueDate: "Dec 11" },
];

interface BookRowProps {
  book: Book;
  held: boolean;
  onHold: (id: string) => void;
  note?: string;
}

function BookRow({ book, held, onHold, note }: BookRowProps) {
  const canHold = book.status === "available" && !held;
  const detail =
    book.dueDate === undefined ? book.status : `${book.status} (due ${book.dueDate})`;

  return (
    <View style={held ? styles.rowHeld : styles.row}>
      <Text style={styles.title}>{book.title}</Text>
      {note && <Text style={styles.note}>{note}</Text>}
      <Text style={styles.detail}>
        {book.author} - {detail}
      </Text>
      <Button
        title={held ? "On hold for you" : "Place hold"}
        disabled={!canHold}
        onPress={() => onHold(book.id)}
      />
    </View>
  );
}

export default function MyApp() {
  const [search, setSearch] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [heldId, setHeldId] = useState<string | null>(null);

  function handleSearch(text: string) {
    setSearch(text);
  }

  function handleToggle(value: boolean) {
    setAvailableOnly(value);
  }

  function placeHold(id: string) {
    setHeldId(id);
  }

  const shown = BOOKS.filter(
    (b) =>
      (!availableOnly || b.status === "available") &&
      b.author.toLowerCase().includes(search.trim().toLowerCase())
  );
  const held = BOOKS.find((b) => b.id === heldId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Library</Text>
      <TextInput
        style={styles.input}
        placeholder="Search authors"
        value={search}
        onChangeText={handleSearch}
      />
      <View style={styles.toggle}>
        <Switch value={availableOnly} onValueChange={handleToggle} />
        <Text>Available only</Text>
      </View>
      <Text style={styles.message}>
        {held ? `On hold: ${held.title}` : "No holds yet"}
      </Text>
      {shown.map((b) => (
        <BookRow
          key={b.id}
          book={b}
          held={b.id === heldId}
          onHold={placeHold}
          note={b.id === "b1" ? "Staff pick" : undefined}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  heading: { fontSize: 28, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, fontSize: 16 },
  toggle: { flexDirection: "row", alignItems: "center", gap: 8 },
  message: { fontSize: 16, color: "#555" },
  row: { padding: 16, borderRadius: 8, backgroundColor: "#F5F5F5", gap: 4 },
  rowHeld: { padding: 16, borderRadius: 8, backgroundColor: "#E3F2FD", gap: 4 },
  title: { fontSize: 18, fontWeight: "600" },
  note: { fontSize: 12, color: "#1565C0" },
  detail: { fontSize: 14, color: "#666" },
});
```

### 🇰🇷 이 문제에서 새로운 점

- **오타를 잡는 타입.** `titel`은 `Book`에 없는 속성이라 `Object literal may only specify known properties` 물결선. 실행 중에는 `b.title`이 `undefined`라 제목이 빈칸이었어요.
- **optional 두 종류.** 데이터의 `dueDate?: string`, props의 `note?: string`. 부모가 `note={undefined}`를 넘겨도, 아예 안 넘겨도 OK.
- **Switch 핸들러.** `onValueChange`는 `boolean`을 줘요 → `handleToggle(value: boolean)`. TextInput은 `string`, Switch는 `boolean`으로 구분해서 외우기.
- `useState(false)`는 `boolean`으로 잘 추론되니 꺾쇠 불필요. `useState(null)`만 꺾쇠가 필요해요.

---

## Q1-B. Movie Night Tickets

### 확인할 것

- **14A**를 누르면 Dune: Part Two만. 표 수에 `2`를 치고 Arrival을 추가하면 `Added: Arrival - Total $24.00`.
- starter 상태에서 Alien은 `0 seats left`인데 **Add to order**가 눌려요(버그). 고치면 `Sold out`으로 막혀요.
- Dune: Part Two는 `Seats not open yet`. 마지막에 추가한 카드만 색이 바뀌어요.
- 타입 증명: `rating`을 `"R"`로(물결선), `RATINGS`에 `"NC-17"` 추가(물결선), `highlight` prop을 빼 보기(물결선 없어야 함).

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

type Rating = "G" | "PG" | "14A" | "18A";
type RatingFilter = "all" | Rating;

interface Showtime {
  id: string;
  movie: string;
  rating: Rating;
  time: string;
  price: number;
  seatsLeft?: number;
}

const SHOWTIMES: Showtime[] = [
  { id: "s1", movie: "Paddington 3", rating: "G", time: "1:00 PM", price: 9.5, seatsLeft: 20 },
  { id: "s2", movie: "Arrival", rating: "PG", time: "4:15 PM", price: 12, seatsLeft: 3 },
  { id: "s3", movie: "Dune: Part Two", rating: "14A", time: "7:00 PM", price: 13.5 },
  { id: "s4", movie: "Alien", rating: "18A", time: "9:45 PM", price: 12, seatsLeft: 0 },
];

const RATINGS: RatingFilter[] = ["all", "G", "PG", "14A", "18A"];

interface ShowtimeCardProps {
  showtime: Showtime;
  highlight?: boolean;
  onAdd: (showtime: Showtime) => void;
}

function ShowtimeCard({ showtime, highlight, onAdd }: ShowtimeCardProps) {
  const soldOut = showtime.seatsLeft === 0;
  const seats =
    showtime.seatsLeft === undefined ? "Seats not open yet" : `${showtime.seatsLeft} seats left`;

  return (
    <View style={highlight ? styles.cardOn : styles.card}>
      <Text style={styles.name}>
        {showtime.movie} ({showtime.rating})
      </Text>
      <Text style={styles.detail}>
        {showtime.time} - ${showtime.price} - {seats}
      </Text>
      <Button
        title={soldOut ? "Sold out" : "Add to order"}
        disabled={soldOut}
        onPress={() => onAdd(showtime)}
      />
    </View>
  );
}

export default function MyApp() {
  const [rating, setRating] = useState<RatingFilter>("all");
  const [quantity, setQuantity] = useState(1);
  const [total, setTotal] = useState(0);
  const [lastAdded, setLastAdded] = useState<Showtime | null>(null);

  function handleQuantity(text: string) {
    const n = Number(text);
    setQuantity(Number.isInteger(n) && n > 0 ? n : 1);
  }

  function addToOrder(showtime: Showtime) {
    setTotal((prev) => prev + showtime.price * quantity);
    setLastAdded(showtime);
  }

  const shown = SHOWTIMES.filter((s) => rating === "all" || s.rating === rating);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Movie Night</Text>
      <View style={styles.filters}>
        {RATINGS.map((r) => (
          <Pressable
            key={r}
            style={rating === r ? styles.filterOn : styles.filter}
            onPress={() => setRating(r)}
          >
            <Text>{r}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Tickets"
        keyboardType="number-pad"
        defaultValue="1"
        onChangeText={handleQuantity}
      />
      <Text style={styles.message}>
        {lastAdded ? `Added: ${lastAdded.movie}` : "Your order is empty"} - Total ${total.toFixed(2)}
      </Text>
      {shown.map((s) => (
        <ShowtimeCard
          key={s.id}
          showtime={s}
          highlight={lastAdded?.id === s.id}
          onAdd={addToOrder}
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
  filterOn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#6A1B9A", backgroundColor: "#F3E5F5" },
  message: { fontSize: 16, color: "#555" },
  card: { padding: 16, borderRadius: 8, backgroundColor: "#F5F5F5", gap: 4 },
  cardOn: { padding: 16, borderRadius: 8, backgroundColor: "#F3E5F5", gap: 4 },
  name: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
});
```

### 🇰🇷 이 문제에서 새로운 점

- **문자열 숫자 버그.** `seatsLeft: "0"`이면 `showtime.seatsLeft === 0`이 `"0" === 0`, 즉 false라서 매진인데 살 수 있었어요. Q2의 `integerValue` 함정과 같은 뿌리예요: **숫자는 숫자 타입으로.**
- **함수 prop이 객체를 받는 경우.** `onAdd: (showtime: Showtime) => void`. 매개변수 타입이 꼭 string일 필요는 없어요. 부모의 `addToOrder(showtime: Showtime)`과 모양만 맞으면 돼요.
- **객체 또는 null state.** `useState<Showtime | null>(null)`. 그래서 `lastAdded?.id`처럼 `?.`로 읽어요.
- **optional boolean prop.** `highlight?: boolean`이면 안 넘길 때 `undefined`라 거짓처럼 동작해요. 지시("when it is missing the card is not highlighted")와 맞아요.
- `useState(1)`, `useState(0)`은 `number`로 추론되니 그대로 둬요.

---

## Q1-C. Pet Adoption

### 확인할 것

- **cat**을 누르면 Mochi, Shadow만. Shadow 밑에 `Senior`.
- starter 상태에서 Clover는 `Vaccinated`라고 나와요(버그). `"no"`는 빈 문자열이 아니라서 참으로 취급돼요. 고치면 `Not vaccinated yet`.
- 별을 두 개 누르면 `2 favourites`, 다시 누르면 줄어요. Pepper를 Adopt하면 `Adopting Pepper`.
- 타입 증명: `species`를 `"bird"`로(물결선), Biscuit의 `age` 지우기(물결선 없어야 함), `toggleFavourite(id: number)`(물결선).

### ✅ 모범답안

```tsx
import { useState } from "react";
import { View, Text, Pressable, Button, ScrollView, StyleSheet } from "react-native";

type Species = "dog" | "cat" | "rabbit";
type SpeciesFilter = "all" | Species;

interface Pet {
  id: string;
  name: string;
  species: Species;
  age?: number;
  vaccinated: boolean;
}

const PETS: Pet[] = [
  { id: "p1", name: "Biscuit", species: "dog", age: 3, vaccinated: true },
  { id: "p2", name: "Mochi", species: "cat", vaccinated: true },
  { id: "p3", name: "Clover", species: "rabbit", age: 1, vaccinated: false },
  { id: "p4", name: "Shadow", species: "cat", age: 7, vaccinated: true },
  { id: "p5", name: "Pepper", species: "dog", vaccinated: false },
];

const SPECIES: SpeciesFilter[] = ["all", "dog", "cat", "rabbit"];

interface PetCardProps {
  pet: Pet;
  favourite: boolean;
  onToggleFavourite: (id: string) => void;
  onAdopt: (id: string) => void;
  badge?: string;
}

function PetCard({ pet, favourite, onToggleFavourite, onAdopt, badge }: PetCardProps) {
  const age = pet.age === undefined ? "Age unknown" : `${pet.age} years old`;

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <Text style={styles.name}>{pet.name}</Text>
        <Pressable onPress={() => onToggleFavourite(pet.id)}>
          <Text style={styles.star}>{favourite ? "★" : "☆"}</Text>
        </Pressable>
      </View>
      {badge && <Text style={styles.badge}>{badge}</Text>}
      <Text style={styles.detail}>
        {pet.species} - {age} - {pet.vaccinated ? "Vaccinated" : "Not vaccinated yet"}
      </Text>
      <Button title="Adopt" onPress={() => onAdopt(pet.id)} />
    </View>
  );
}

export default function MyApp() {
  const [species, setSpecies] = useState<SpeciesFilter>("all");
  const [favourites, setFavourites] = useState<string[]>([]);
  const [adoptingId, setAdoptingId] = useState<string | null>(null);

  function toggleFavourite(id: string) {
    setFavourites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  function adopt(id: string) {
    setAdoptingId(id);
  }

  const shown = PETS.filter((p) => species === "all" || p.species === species);
  const adopting = PETS.find((p) => p.id === adoptingId);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Adopt a Pet</Text>
      <View style={styles.filters}>
        {SPECIES.map((s) => (
          <Pressable
            key={s}
            style={species === s ? styles.filterOn : styles.filter}
            onPress={() => setSpecies(s)}
          >
            <Text>{s}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.message}>
        {favourites.length} favourites -{" "}
        {adopting ? `Adopting ${adopting.name}` : "No one chosen yet"}
      </Text>
      {shown.map((p) => (
        <PetCard
          key={p.id}
          pet={p}
          favourite={favourites.includes(p.id)}
          onToggleFavourite={toggleFavourite}
          onAdopt={adopt}
          badge={p.age !== undefined && p.age >= 7 ? "Senior" : undefined}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40, gap: 12 },
  heading: { fontSize: 28, fontWeight: "700" },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#ccc" },
  filterOn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: "#EF6C00", backgroundColor: "#FFF3E0" },
  message: { fontSize: 16, color: "#555" },
  card: { padding: 16, borderRadius: 8, backgroundColor: "#F5F5F5", gap: 4 },
  titleRow: { flexDirection: "row", justifyContent: "space-between" },
  name: { fontSize: 18, fontWeight: "600" },
  star: { fontSize: 22, color: "#EF6C00" },
  badge: { fontSize: 12, color: "#EF6C00" },
  detail: { fontSize: 14, color: "#666" },
});
```

### 🇰🇷 이 문제에서 새로운 점

- **`never[]` 함정.** `useState([])`는 `never[]`가 돼서 `[...prev, id]`에서 `string is not assignable to never`. **`useState<string[]>([])`**가 정답. 시험에 정말 잘 나와요.
- **truthy 버그.** `vaccinated: "no"`는 문자열이라 `pet.vaccinated ? ...`에서 참. `vaccinated: boolean`으로 타입을 주면 물결선이 생기고, `false`로 고쳐요.
- **함수 prop 두 개.** `onToggleFavourite`, `onAdopt` 둘 다 `(id: string) => void`. 하나라도 빠지면 부모의 `<PetCard ... />` 줄에 물결선.
- `Pressable`의 `onPress={() => onToggleFavourite(pet.id)}`. 화살표 함수로 감싸야 탭할 때 실행돼요.

---

## Q2-A. Used Bookstore

### 확인할 것

- 맨 위 `5 books`. 첫 줄 `Dune`, `by Frank Herbert - 412 pages`, `$8.50 - Used`.
- Beowulf는 `by Unknown author - 0 pages`, `$5.00`. 마지막 줄은 `Untitled`, `$0.00 - New`(fields 자체가 없음).
- **Cheapest first**를 누르면 Untitled($0), Beowulf, Dune, Circe, The Hobbit 순서.
- EMPTY_RESPONSE면 `0 books`. 콘솔의 `books[0].id`는 `Xq1LmB8sTz`.

### ✅ 모범답안

```tsx
import { useState } from "react";
import { View, Text, FlatList, Button, StyleSheet } from "react-native";

interface FirestoreDocument {
  name: string;
  fields?: {
    title?: { stringValue: string };
    author?: { stringValue: string };
    pages?: { integerValue: string };
    price?: { doubleValue: number };
    used?: { booleanValue: boolean };
  };
}

const RESPONSE: { documents?: FirestoreDocument[] } = {
  documents: [
    {
      name: "projects/used-books-77a1c/databases/(default)/documents/books/Xq1LmB8sTz",
      fields: {
        title: { stringValue: "Dune" },
        author: { stringValue: "Frank Herbert" },
        pages: { integerValue: "412" },
        price: { doubleValue: 8.5 },
        used: { booleanValue: true },
      },
    },
    {
      name: "projects/used-books-77a1c/databases/(default)/documents/books/c9PwE2kRaa",
      fields: {
        title: { stringValue: "The Hobbit" },
        author: { stringValue: "J.R.R. Tolkien" },
        pages: { integerValue: "310" },
        price: { doubleValue: 14.99 },
        used: { booleanValue: false },
      },
    },
    {
      name: "projects/used-books-77a1c/databases/(default)/documents/books/Fh3uY6nVbq",
      fields: {
        title: { stringValue: "Beowulf" },
        price: { doubleValue: 5 },
        used: { booleanValue: true },
      },
    },
    {
      name: "projects/used-books-77a1c/databases/(default)/documents/books/Mn0oT4cJxe",
      fields: {
        title: { stringValue: "Circe" },
        author: { stringValue: "Madeline Miller" },
        pages: { integerValue: "393" },
        price: { doubleValue: 11.25 },
        used: { booleanValue: true },
      },
    },
    {
      name: "projects/used-books-77a1c/databases/(default)/documents/books/Zz8yQe1Wkp",
    },
  ],
};

const EMPTY_RESPONSE: { documents?: FirestoreDocument[] } = {};

interface Book {
  id: string;
  title: string;
  author: string;
  pages: number;
  price: number;
  used: boolean;
}

function toBook(doc: FirestoreDocument): Book {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop() ?? "",
    title: fields.title?.stringValue ?? "Untitled",
    author: fields.author?.stringValue ?? "Unknown author",
    pages: Number(fields.pages?.integerValue ?? 0),
    price: fields.price?.doubleValue ?? 0,
    used: fields.used?.booleanValue ?? false,
  };
}

export default function MyApp() {
  const [books, setBooks] = useState<Book[]>(
    (RESPONSE.documents ?? []).map(toBook)
  );

  function cheapestFirst() {
    // 복사본을 만든 뒤 정렬. books.sort()는 state를 직접 바꿔서 화면이 안 바뀔 수 있음
    setBooks((prev) => [...prev].sort((a, b) => a.price - b.price));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Used Bookstore</Text>
      <Button title="Cheapest first" onPress={cheapestFirst} />
      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <Text style={styles.count}>
            {books.length} {books.length === 1 ? "book" : "books"}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.detail}>
              by {item.author} - {item.pages} pages
            </Text>
            <Text style={styles.detail}>
              ${item.price.toFixed(2)} - {item.used ? "Used" : "New"}
            </Text>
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
  title: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
});
```

### 🇰🇷 이 문제에서 새로운 점

- **fields가 아예 없는 문서.** 마지막 문서는 `name`만 있어요. `doc.fields ?? {}`가 없으면 `fields.title` 읽을 때 크래시.
- **정렬은 복사본에.** `[...prev].sort(...)`. `prev.sort()`나 `books.sort()`는 같은 배열을 바꿔서 React가 바뀐 줄 모를 수 있어요. `(a, b) => a.price - b.price`는 작은 값이 앞.
- **단수/복수.** `books.length === 1 ? "book" : "books"`. 지시에 있는 작은 요구도 점수예요.

---

## Q2-B. Campus Concerts

### 확인할 것

- 맨 위 `4 of 4 concerts`, 버튼 `Show available only`.
- Acoustic Lunch는 `Venue TBA - $0.00 - 19+`, `120 tickets left`. DJ Night는 ticketsLeft가 없어서 `Sold out`.
- 버튼을 누르면 `2 of 4 concerts`, 버튼 글자는 `Show all`. 다시 누르면 원래대로.
- EMPTY_RESPONSE면 `0 of 0 concerts`와 `No concerts to show`.

### ✅ 모범답안

```tsx
import { useState } from "react";
import { View, Text, FlatList, Button, StyleSheet } from "react-native";

interface FirestoreDocument {
  name: string;
  fields?: {
    title?: { stringValue: string };
    venue?: { stringValue: string };
    ticketsLeft?: { integerValue: string };
    price?: { doubleValue: number };
    allAges?: { booleanValue: boolean };
  };
}

const RESPONSE: { documents?: FirestoreDocument[] } = {
  documents: [
    {
      name: "projects/su-events-5e2b0/databases/(default)/documents/concerts/a1Rk9TqZmc",
      fields: {
        title: { stringValue: "Jazz Night" },
        venue: { stringValue: "Student Centre" },
        ticketsLeft: { integerValue: "42" },
        price: { doubleValue: 15 },
        allAges: { booleanValue: true },
      },
    },
    {
      name: "projects/su-events-5e2b0/databases/(default)/documents/concerts/Bp7Wd0xLs3",
      fields: {
        title: { stringValue: "Battle of the Bands" },
        venue: { stringValue: "The Pub" },
        ticketsLeft: { integerValue: "0" },
        price: { doubleValue: 10 },
        allAges: { booleanValue: false },
      },
    },
    {
      name: "projects/su-events-5e2b0/databases/(default)/documents/concerts/Ke4Gh8nVy2",
      fields: {
        title: { stringValue: "Acoustic Lunch" },
        ticketsLeft: { integerValue: "120" },
        price: { doubleValue: 0 },
      },
    },
    {
      name: "projects/su-events-5e2b0/databases/(default)/documents/concerts/Ty5Pq1oMw8",
      fields: {
        title: { stringValue: "DJ Night" },
        venue: { stringValue: "Gym" },
        price: { doubleValue: 12.5 },
        allAges: { booleanValue: false },
      },
    },
  ],
};

const EMPTY_RESPONSE: { documents?: FirestoreDocument[] } = {};

interface Concert {
  id: string;
  title: string;
  venue: string;
  ticketsLeft: number;
  price: number;
  allAges: boolean;
}

function toConcert(doc: FirestoreDocument): Concert {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop() ?? "",
    title: fields.title?.stringValue ?? "Untitled",
    venue: fields.venue?.stringValue ?? "Venue TBA",
    ticketsLeft: Number(fields.ticketsLeft?.integerValue ?? 0),
    price: fields.price?.doubleValue ?? 0,
    allAges: fields.allAges?.booleanValue ?? false,
  };
}

export default function MyApp() {
  const [concerts] = useState<Concert[]>((RESPONSE.documents ?? []).map(toConcert));
  const [availableOnly, setAvailableOnly] = useState(false);

  // 원본 state는 그대로 두고, 보여 줄 목록만 계산
  const shown = availableOnly ? concerts.filter((c) => c.ticketsLeft > 0) : concerts;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Campus Concerts</Text>
      <Text style={styles.count}>
        {shown.length} of {concerts.length} concerts
      </Text>
      <Button
        title={availableOnly ? "Show all" : "Show available only"}
        onPress={() => setAvailableOnly((prev) => !prev)}
      />
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No concerts to show</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.detail}>
              {item.venue} - ${item.price.toFixed(2)} - {item.allAges ? "All ages" : "19+"}
            </Text>
            {item.ticketsLeft > 0 ? (
              <Text style={styles.detail}>{item.ticketsLeft} tickets left</Text>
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
  title: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
  soldOut: { fontSize: 14, color: "#C62828" },
  empty: { fontSize: 16, color: "#999", textAlign: "center", marginTop: 40 },
});
```

### 🇰🇷 이 문제에서 새로운 점

- **원본 state는 그대로, 보여 줄 목록은 계산.** `shown = availableOnly ? concerts.filter(...) : concerts`. 걸러낸 결과로 `setConcerts`를 하면 "Show all"로 돌아갈 때 지운 공연이 안 돌아와요. Q2 샘플의 "Remove"와 이 "Show only"의 차이를 구분하기.
- **토글.** `setAvailableOnly((prev) => !prev)`. 이전 값 기반이라 updater 형태.
- **ListEmptyComponent.** 리스트가 비었을 때 리스트 안에 보일 것. ListHeaderComponent와 짝으로 외우기.
- `useState<Concert[]>`의 setter는 이 문제에서 안 쓰니 `const [concerts] = ...`처럼 하나만 꺼내도 돼요.

---

## Q2-C. Cafe Menu

### 확인할 것

- 맨 위 `5 items`. `Oat Latte (V)`, `$5.25 - 190 cal`, Remove 버튼.
- Sparkling Water는 `0 cal`(진짜 0). Soup of the Day는 `calories not listed`. 마지막은 `Unnamed item`, `$3.50 - calories not listed`.
- Turkey Club의 Remove를 누르면 그 줄만 사라지고 `4 items`.

### ✅ 모범답안

```tsx
import { useState } from "react";
import { View, Text, FlatList, Button, StyleSheet } from "react-native";

interface FirestoreDocument {
  name: string;
  fields?: {
    name?: { stringValue: string };
    price?: { doubleValue: number };
    calories?: { integerValue: string };
    vegetarian?: { booleanValue: boolean };
  };
}

const RESPONSE: { documents?: FirestoreDocument[] } = {
  documents: [
    {
      name: "projects/corner-cafe-0f3a9/databases/(default)/documents/menu/Ld2Nq8vXpe",
      fields: {
        name: { stringValue: "Oat Latte" },
        price: { doubleValue: 5.25 },
        calories: { integerValue: "190" },
        vegetarian: { booleanValue: true },
      },
    },
    {
      name: "projects/corner-cafe-0f3a9/databases/(default)/documents/menu/Rg6Tk1mZoa",
      fields: {
        name: { stringValue: "Turkey Club" },
        price: { doubleValue: 11.5 },
        calories: { integerValue: "640" },
        vegetarian: { booleanValue: false },
      },
    },
    {
      name: "projects/corner-cafe-0f3a9/databases/(default)/documents/menu/Pw4Ys9bCuh",
      fields: {
        name: { stringValue: "Sparkling Water" },
        price: { doubleValue: 2 },
        calories: { integerValue: "0" },
        vegetarian: { booleanValue: true },
      },
    },
    {
      name: "projects/corner-cafe-0f3a9/databases/(default)/documents/menu/Hb7Ue3dQjr",
      fields: {
        name: { stringValue: "Soup of the Day" },
        price: { doubleValue: 6.75 },
        vegetarian: { booleanValue: true },
      },
    },
    {
      name: "projects/corner-cafe-0f3a9/databases/(default)/documents/menu/Vc0Ia5fSkn",
      fields: {
        price: { doubleValue: 3.5 },
      },
    },
  ],
};

const EMPTY_RESPONSE: { documents?: FirestoreDocument[] } = {};

interface MenuItem {
  id: string;
  name: string;
  price: number;
  calories: number | null;
  vegetarian: boolean;
}

function toMenuItem(doc: FirestoreDocument): MenuItem {
  const fields = doc.fields ?? {};
  const calories = fields.calories?.integerValue; // string 또는 undefined
  return {
    id: doc.name.split("/").pop() ?? "",
    name: fields.name?.stringValue ?? "Unnamed item",
    price: fields.price?.doubleValue ?? 0,
    calories: calories === undefined ? null : Number(calories),
    vegetarian: fields.vegetarian?.booleanValue ?? false,
  };
}

export default function MyApp() {
  const [items, setItems] = useState<MenuItem[]>((RESPONSE.documents ?? []).map(toMenuItem));

  function remove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Cafe Menu</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<Text style={styles.count}>{items.length} items</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>
              {item.name}
              {item.vegetarian ? " (V)" : ""}
            </Text>
            <Text style={styles.detail}>
              ${item.price.toFixed(2)} -{" "}
              {item.calories === null ? "calories not listed" : `${item.calories} cal`}
            </Text>
            <Button title="Remove" onPress={() => remove(item.id)} />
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
  name: { fontSize: 18, fontWeight: "600" },
  detail: { fontSize: 14, color: "#666" },
});
```

### 🇰🇷 이 문제에서 새로운 점

- **0과 null 구분.** `calories: number | null`. 필드가 없으면 `null`, 있으면 `Number("0")`도 `0`. `Number(x ?? 0)`로 하면 Soup이 `0 cal`이 돼서 지시 위반. 그래서 `calories === undefined ? null : Number(calories)`.
- **화면에서도 null 확인.** `item.calories === null ? "calories not listed" : ...`. `item.calories ? ... : ...`로 쓰면 0도 거짓이라 Sparkling Water가 not listed가 돼요(truthy 함정).
- **줄마다 버튼.** `onPress={() => remove(item.id)}`. 인자가 있으니 화살표 함수로 감싸기. `prev.filter((i) => i.id !== id)`로 그 항목만 빼기.

---
