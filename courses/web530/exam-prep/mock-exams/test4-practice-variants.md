# WEB530 Test 4 변형 연습 문제 (교수님 샘플과 같은 형식, 다른 앱)

> 교수님 공지: 실제 시험은 샘플과 **다른 앱, 다른 요구사항**이에요. 그래서 같은 기술을 다른 데이터로 6번 더 연습해요.
> - Q1 유형(타입 붙이기, 각 12분): Q1-A Library Holds, Q1-B Movie Night Tickets, Q1-C Pet Adoption
> - Q2 유형(Firestore 응답을 리스트로, 각 16분): Q2-A Used Bookstore, Q2-B Campus Concerts, Q2-C Cafe Menu
> 하는 법: https://snack.expo.dev 새 Snack(SDK 54) → `App.js`를 **Rename to App.tsx** → starter를 통째로 붙여 넣기 → Web 미리보기. 타이머를 켜고 풀어요. 끝나면 물결선 0개, `any` 0개.
> 정답과 해설: `test4-practice-variants-answers.md` (모두 `tsc --strict` 에러 0개, react-native-web 렌더 확인)
> 각 Q1 starter는 **원래 앱이 돌아가는 상태**이고, 타입을 붙이면 숨은 버그 하나가 물결선으로 드러나요. 먼저 앱을 써 보고 버그를 눈으로 찾아보세요.

| 문항 | 새로 나오는 함정 |
|---|---|
| Q1-A | 속성 이름 오타, optional prop, Switch 핸들러 `boolean` |
| Q1-B | 문자열 `"0"` 버그, 객체를 받는 함수 prop, `Showtime \| null` state, optional boolean prop |
| Q1-C | `useState([])`의 `never[]`, truthy 문자열 `"no"`, 함수 prop 두 개 |
| Q2-A | `fields`가 아예 없는 문서, 복사본 정렬, 단수/복수 |
| Q2-B | 지우기가 아니라 보여 주기만 걸러내기, 토글, ListEmptyComponent |
| Q2-C | `0`과 `null` 구분(`number \| null`), 줄마다 Remove 버튼 |

---

## Q1-A. Library Holds (7 marks, about 12 minutes)

_App.tsx_

```tsx
/*
  Practice variant Q1-A: Library Holds (7 marks)

  This app already works: search by author, show only the ones you can
  borrow, and place a hold on one. It has no types yet, so the editor
  shows red squiggles. Add the types. Do not change what the app does,
  except for the one fix asked for below. When you finish, App.tsx
  should have no red squiggles and no `any`.

  The data (3 marks)
  - Add a type named Status that allows only "available",
    "checked-out" and "on-hold".
  - Add an interface named Book that describes one item in BOOKS.
    Only checked-out books have a dueDate (a string), so the interface
    has to allow it to be missing. Then give BOOKS the type Book[].
  - Once BOOKS is typed, one book gets a squiggle because a property
    name is misspelled. Fix the spelling so its title shows again.

  BookRow props (2 marks)
  - Add an interface named BookRowProps and use it for BookRow's props.
    onHold is a function that receives the book id (a string) and
    returns nothing. note is optional text shown under the title; only
    some rows pass it.

  State and handlers (2 marks)
  - heldId starts as null, because nothing is on hold. Type it so it
    can hold a book id or null.
  - Give handleSearch's, handleToggle's and placeHold's parameters
    types. (Switch's onValueChange gives a true or false value.)
*/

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

const BOOKS = [
  { id: "b1", title: "The Hobbit", author: "J.R.R. Tolkien", status: "available" },
  { id: "b2", title: "Dune", author: "Frank Herbert", status: "checked-out", dueDate: "Dec 4" },
  { id: "b3", titel: "Station Eleven", author: "Emily St. John Mandel", status: "available" },
  { id: "b4", title: "Educated", author: "Tara Westover", status: "on-hold" },
  { id: "b5", title: "Circe", author: "Madeline Miller", status: "checked-out", dueDate: "Dec 11" },
];

function BookRow({ book, held, onHold, note }) {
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
  const [heldId, setHeldId] = useState(null);

  function handleSearch(text) {
    setSearch(text);
  }

  function handleToggle(value) {
    setAvailableOnly(value);
  }

  function placeHold(id) {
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

---

## Q1-B. Movie Night Tickets (7 marks, about 12 minutes)

_App.tsx_

```tsx
/*
  Practice variant Q1-B: Movie Night Tickets (7 marks)

  This app already works: pick a rating, choose how many tickets, and
  add a showtime to your order. It has no types yet, so the editor shows
  red squiggles. Add the types. Do not change what the app does, except
  for the one fix asked for below. When you finish, App.tsx should have
  no red squiggles and no `any`.

  The data (3 marks)
  - Add a type named Rating that allows only "G", "PG", "14A" and "18A".
  - Add an interface named Showtime that describes one item in
    SHOWTIMES. Some showtimes have no seatsLeft, because the theatre has
    not opened them yet, so the interface has to allow that. Then give
    SHOWTIMES the type Showtime[].
  - Once SHOWTIMES is typed, one showtime gets a squiggle: its
    seatsLeft is text, not a number. That is why Alien says
    "0 seats left" but still lets you add it. Make it a number.

  ShowtimeCard props (2 marks)
  - Add an interface named ShowtimeCardProps and use it for
    ShowtimeCard's props. onAdd is a function that receives the
    showtime (a Showtime) and returns nothing. highlight is optional:
    when it is missing the card is not highlighted.

  State and handlers (2 marks)
  - lastAdded starts as null. Type it so it can hold a Showtime or null.
  - rating must only ever be "all" or a Rating. Type the rating state
    that way, and type RATINGS to match.
  - Give handleQuantity's and addToOrder's parameters types.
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

const SHOWTIMES = [
  { id: "s1", movie: "Paddington 3", rating: "G", time: "1:00 PM", price: 9.5, seatsLeft: 20 },
  { id: "s2", movie: "Arrival", rating: "PG", time: "4:15 PM", price: 12, seatsLeft: 3 },
  { id: "s3", movie: "Dune: Part Two", rating: "14A", time: "7:00 PM", price: 13.5 },
  { id: "s4", movie: "Alien", rating: "18A", time: "9:45 PM", price: 12, seatsLeft: "0" },
];

const RATINGS = ["all", "G", "PG", "14A", "18A"];

function ShowtimeCard({ showtime, highlight, onAdd }) {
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
  const [rating, setRating] = useState("all");
  const [quantity, setQuantity] = useState(1);
  const [total, setTotal] = useState(0);
  const [lastAdded, setLastAdded] = useState(null);

  function handleQuantity(text) {
    const n = Number(text);
    setQuantity(Number.isInteger(n) && n > 0 ? n : 1);
  }

  function addToOrder(showtime) {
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

---

## Q1-C. Pet Adoption (7 marks, about 12 minutes)

_App.tsx_

```tsx
/*
  Practice variant Q1-C: Pet Adoption (7 marks)

  This app already works: filter the pets by species, star your
  favourites, and pick one to adopt. It has no types yet, so the editor
  shows red squiggles. Add the types. Do not change what the app does,
  except for the one fix asked for below. When you finish, App.tsx
  should have no red squiggles and no `any`.

  The data (3 marks)
  - Add a type named Species that allows only "dog", "cat" and "rabbit".
  - Add an interface named Pet that describes one item in PETS. The
    shelter does not always know a pet's age, so the interface has to
    allow age to be missing. Then give PETS the type Pet[].
  - Once PETS is typed, one pet gets a squiggle: vaccinated is the text
    "no" instead of true or false, and that is why the app says the pet
    is vaccinated. Fix it so it is false.

  PetCard props (2 marks)
  - Add an interface named PetCardProps and use it for PetCard's props.
    onToggleFavourite and onAdopt each receive the pet id (a string)
    and return nothing. badge is optional text.

  State and handlers (2 marks)
  - favourites starts as an empty array. Type it as an array of pet ids.
  - adoptingId starts as null. Type it so it can hold a pet id or null.
  - species must only ever be "all" or a Species. Type that state and
    SPECIES to match.
  - Give toggleFavourite's and adopt's parameters types.
*/

import { useState } from "react";
import { View, Text, Pressable, Button, ScrollView, StyleSheet } from "react-native";

const PETS = [
  { id: "p1", name: "Biscuit", species: "dog", age: 3, vaccinated: true },
  { id: "p2", name: "Mochi", species: "cat", vaccinated: true },
  { id: "p3", name: "Clover", species: "rabbit", age: 1, vaccinated: "no" },
  { id: "p4", name: "Shadow", species: "cat", age: 7, vaccinated: true },
  { id: "p5", name: "Pepper", species: "dog", vaccinated: false },
];

const SPECIES = ["all", "dog", "cat", "rabbit"];

function PetCard({ pet, favourite, onToggleFavourite, onAdopt, badge }) {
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
  const [species, setSpecies] = useState("all");
  const [favourites, setFavourites] = useState([]);
  const [adoptingId, setAdoptingId] = useState(null);

  function toggleFavourite(id) {
    setFavourites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  function adopt(id) {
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

---

## Q2-A. Used Bookstore (7 marks, about 16 minutes)

_App.tsx_

```tsx
/*
  Practice variant Q2-A: Used Bookstore (7 marks)

  A bookstore keeps its books in a Cloud Firestore collection named
  books. RESPONSE below is a copy of what Firestore sent back for a GET
  on that collection. Your app turns it into a list. No styling is
  needed: every style you need is at the bottom.

  Plain books (4 marks)
  - Add an interface named Book: id, title, author, pages, price and
    used. pages and price are numbers, and used is true or false.
  - Write a function toBook(doc: FirestoreDocument): Book:
      - id is the document id (the end of the document's name).
      - pages must be a number.
      - One document has no author and no pages: show "Unknown author"
        and 0 pages. The last document has no fields at all: it must
        show as "Untitled" and not crash.

  The list (2 marks)
  - Show the books in a FlatList, with the id as the key. Each row:
        Dune
        by Frank Herbert - 412 pages
        $8.50 - Used          (or New; always two decimals)
  - At the top of the list, as part of the list, show "5 books"
    (styles.count). For exactly one book it says "1 book". Check
    EMPTY_RESPONSE shows "0 books" without crashing, then change back.

  Sort (1 mark)
  - Keep the books in state, typed as an array of Book. A
    "Cheapest first" button above the list sorts the books by price,
    lowest first. Do not change the state array in place.

  When you finish, App.tsx should have no red squiggles and no `any`.
*/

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

export default function MyApp() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Used Bookstore</Text>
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

---

## Q2-B. Campus Concerts (7 marks, about 16 minutes)

_App.tsx_

```tsx
/*
  Practice variant Q2-B: Campus Concerts (7 marks)

  The student union keeps its concerts in a Cloud Firestore collection
  named concerts. RESPONSE below is a copy of what Firestore sent back
  for a GET on that collection. Your app turns it into a list. No
  styling is needed: every style you need is at the bottom.

  Plain concerts (4 marks)
  - Add an interface named Concert: id, title, venue, ticketsLeft,
    price and allAges. ticketsLeft and price are numbers, and allAges is
    true or false.
  - Write a function toConcert(doc: FirestoreDocument): Concert:
      - id is the document id.
      - ticketsLeft must be a number.
      - One concert has no venue yet: show "Venue TBA". A missing
        ticketsLeft means 0, and a missing allAges means false.

  The list (2 marks)
  - Show the concerts in a FlatList, with the id as the key. Each row:
        Jazz Night
        Student Centre - $15.00 - All ages     (or 19+)
        42 tickets left                         (or Sold out when 0)
  - When the list is empty, show "No concerts to show" (styles.empty)
    inside the list.

  Available only (1 mark)
  - Keep the concerts in state, typed as an array of Concert. A button
    above the list switches between showing every concert and only the
    ones with tickets left. Its title is "Show available only" or
    "Show all". Above the button, show "2 of 4 concerts"
    (styles.count): how many are showing, out of how many there are.

  When you finish, App.tsx should have no red squiggles and no `any`.
*/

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

export default function MyApp() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Campus Concerts</Text>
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

---

## Q2-C. Cafe Menu (7 marks, about 16 minutes)

_App.tsx_

```tsx
/*
  Practice variant Q2-C: Cafe Menu (7 marks)

  A cafe keeps its menu in a Cloud Firestore collection named menu.
  RESPONSE below is a copy of what Firestore sent back for a GET on that
  collection. Your app turns it into a list. No styling is needed.

  Plain menu items (4 marks)
  - Add an interface named MenuItem: id, name, price, calories and
    vegetarian. price is a number and vegetarian is true or false.
    Some items have no calorie count yet. Do not use 0 for those,
    because 0 calories is a real value: calories is a number or null.
  - Write a function toMenuItem(doc: FirestoreDocument): MenuItem:
      - id is the document id.
      - calories must be a number, or null when the field is missing.
      - A missing name shows as "Unnamed item".

  The list (2 marks)
  - Show the items in a FlatList, with the id as the key. Each row:
        Oat Latte (V)            ((V) only when vegetarian)
        $5.25 - 190 cal          (or "calories not listed" when null)
        and a "Remove" button.
  - At the top of the list, as part of the list, show "5 items"
    (styles.count).

  Remove (1 mark)
  - Keep the items in state, typed as an array of MenuItem. Each row's
    "Remove" button removes only that item, so the count goes down.

  When you finish, App.tsx should have no red squiggles and no `any`.
*/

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

export default function MyApp() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Cafe Menu</Text>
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

---
