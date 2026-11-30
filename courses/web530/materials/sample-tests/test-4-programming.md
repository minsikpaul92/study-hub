Source: https://github.com/nick-romanidis/web530-2267-nsa (sample-test-questions/test-4-programming.md)

# WEB530 Test 4 – Practice Programming Questions

These are practice questions for Test 4. The test has **two programming questions**, and there is one practice question for each. They practise the **same skills at about the same difficulty**:

- **Question 1** adds TypeScript types to an app that already works: a union of allowed values, state that can be `null`, an interface for a component's props (including an optional prop and a function prop), typed event handlers, and fixing a bug the type checker finds.
- **Question 2** turns a copy of a Cloud Firestore response into a list: an interface for the plain data, a function that unwraps one Firestore document (the id, each wrapped value, whole numbers that arrive as strings, missing fields), state typed as an array, and a `FlatList`.

The test questions ask for different things than these, in different apps, so don't memorise these answers. If you can explain every line of your answers here, you're ready.

**How the test works.** Each test question comes with its own starter Snack, already set up, with the file already named `App.tsx`. The instructions are in a comment at the top of `App.tsx`, the same as in the starters below, so you can work without switching tabs. When you finish, you copy `App.tsx` into the answer box. The **Web** preview is enough for both questions.

The rest of the test (short answer and multiple choice) covers Expo Router and Firebase too, but you'll write those answers in Blackboard, not in Snack.

Total: 14 marks. Suggested time: about 28 minutes for both.

## Before you start

- Do each question in its own Snack. Open https://snack.expo.dev and keep it on SDK 54, the default. You don't need to change `package.json`: both questions only use `react` and `react-native`.
- Rename `App.js` to `App.tsx`: in the file list, open the three-dot menu next to `App.js` and choose **Rename to App.tsx**.
- Replace everything in `App.tsx` with that question's starter.
- Use the **Web** preview.
- Red squiggles in the editor are TypeScript errors. Hover over one to read it. The app still runs while they're there, so look at the editor, not the preview, to know when you're done. The "No errors" message at the bottom only counts errors that stop the app, not type errors.
- Use the course notes at https://seneca-ictoer.github.io/WEB530/ and the Week 8 (TypeScript) and Week 10 (Firebase) notes.
- On the test you will not be able to log in to Expo or save the Snack, so practise working in an unsaved Snack and copying `App.tsx` somewhere safe every few minutes.

---

## Question 1 – Gym Class Booking (7 marks, about 12 minutes)

A gym's class list: search, filter by level and book a class. The app already works, but it has no types yet. Everything you need to do is in the comment at the top of `App.tsx`.

### Starter

_App.tsx_

```tsx
/*
  WEB530 Test 4 practice - Question 1: Gym Class Booking (7 marks)

  This app already works: search the classes, filter them by level and
  book one. It is a TypeScript file with no types in it, so the editor
  shows red squiggles. Add the types. Do not change what the app does,
  except for the one fix asked for below. When you finish, App.tsx
  should have no red squiggles and no `any`.

  The data (3 marks)
  - Add a type named Level that allows only "beginner", "intermediate"
    and "advanced".
  - Add an interface named GymClass that describes one item in CLASSES.
    Some classes have no spotsLeft, because they have no limit, so the
    interface has to allow that. Then give CLASSES the type GymClass[].
  - Once CLASSES is typed, one class gets a squiggle because its level
    is not allowed. That class is for experienced boxers: change its
    level to "advanced".

  ClassCard props (1 mark)
  - Add an interface named ClassCardProps and use it for ClassCard's
    props. onBook is a function that receives the class id (a string)
    and returns nothing.

  State and handlers (3 marks)
  - bookedId starts as null, because nothing is booked. Type it so it
    can hold a class id or null.
  - filter must only ever be "all" or a Level. Type the filter state
    that way, and type FILTERS to match.
  - Give handleSearch's and book's parameters types.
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

const CLASSES = [
  { id: "c1", name: "Morning Yoga", level: "beginner", spotsLeft: 4 },
  { id: "c2", name: "Spin", level: "intermediate", spotsLeft: 0 },
  { id: "c3", name: "Open Swim", level: "beginner" },
  { id: "c4", name: "Boxing", level: "expert", spotsLeft: 6 },
  { id: "c5", name: "Pilates", level: "intermediate", spotsLeft: 2 },
  { id: "c6", name: "Circuit Training", level: "advanced" },
];

const FILTERS = ["all", "beginner", "intermediate", "advanced"];

function ClassCard({ gymClass, booked, onBook }) {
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
  const [filter, setFilter] = useState("all");
  const [bookedId, setBookedId] = useState(null);

  function handleSearch(text) {
    setSearch(text);
  }

  function book(id) {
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

### Checking your work

- Before you add any types, try the app so you know what it does: type `yo` in the search box and only **Morning Yoga** shows. Tap **beginner** and only the two beginner classes show. **Spin** says **Full**, and **Open Swim** says `No limit`. Book **Pilates**, and the message says `Booked: Pilates`.
- When you finish, there are **no red squiggles anywhere in the file**. Scroll from top to bottom to check.
- Boxing now shows `advanced - 6 spots left`, and everything else behaves exactly as before.
- Prove your types are doing their job. Make each of these mistakes, check that a squiggle appears, then undo it:
  - Change a class's level in `CLASSES` to `"expert"`.
  - Remove `spotsLeft` from **Morning Yoga**. There should be **no** squiggle, because `spotsLeft` is optional. Put it back.
  - Add `"everything"` to `FILTERS`.
  - Change `book`'s parameter to `id: number`.

---

## Question 2 – Plant Shop (7 marks, about 16 minutes)

A plant shop's stock, from a copy of what Firestore sent back. Everything you need to do is in the comment at the top of `App.tsx`.

### Starter

_App.tsx_

```tsx
/*
  WEB530 Test 4 practice - Question 2: Plant Shop (7 marks)

  A plant shop keeps its plants in a Cloud Firestore collection named
  plants. You cannot reach Firebase here, so RESPONSE below is a copy of
  what Firestore sent back for a GET on that collection. Your app turns
  it into a list. The Web preview is enough. No styling is needed: every
  style you need is at the bottom.

  Careful: each document has a name (its path, which ends with the
  document id) AND a field called name (the plant's name). They are not
  the same thing.

  Plain plants (4 marks)
  - Add an interface named Plant: id, name, price, stock and indoor.
    price and stock are numbers, and indoor is true or false.
  - Write a function toPlant(doc: FirestoreDocument): Plant:
      - id is the document id.
      - stock must be a number.
      - The last document has no name and no stock. It must show as
        "Unnamed plant", sold out. Any other missing field should not
        crash the app either.

  The list (2 marks)
  - Show the plants in a FlatList, with the id as the key. Each row
    shows three lines, for example:
        Monstera
        $34.99 - Indoor          (or Outdoor; always two decimals)
        12 in stock              (or Sold out when stock is 0)
  - At the top of the list, as part of the list, show how many plants
    there are, for example "4 plants" (styles.count). Use EMPTY_RESPONSE
    instead of RESPONSE to check that it says "0 plants" and nothing
    crashes, then change it back.

  Remove sold out (1 mark)
  - Keep the plants in state, typed as an array of Plant. A
    "Remove sold out" button above the list removes every sold-out
    plant, so the count goes down.

  When you finish, App.tsx should have no red squiggles and no `any`.
*/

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

export default function MyApp() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Plant Shop</Text>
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

### Checking your work

- Under **Plant Shop** and the **Remove sold out** button, the list starts with `4 plants`.
- The first row reads `Monstera`, `$34.99 - Indoor`, `12 in stock`. **Lavender**'s price shows as `$12.00`.
- **Snake Plant** and the last row both say `Sold out`. The last row is `Unnamed plant`, `$9.99 - Outdoor`.
- Press **Remove sold out**. Only **Monstera** and **Lavender** are left, and the count says `2 plants`.
- Change `RESPONSE` to `EMPTY_RESPONSE` where you use it. The app shows `0 plants` and doesn't crash. Change it back.
- There are no red squiggles, and the browser console has no warning about a missing `key`.
- Add `console.log(plants[0].id);` above your `return` for a moment. The browser console should print `aT6vN1qLp8`, not the whole `projects/...` path. Remove it when you're done.
