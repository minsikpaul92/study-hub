# WEB530 Test 4 추가 코딩 연습 (예전 모의시험 Section 3)

> 2026-11-30: 교수님 공지로 실제 Test 4 형식이 확정돼서(프로그래밍 2문항 + 짧은 서술 + 객관식), 모의시험 본문은 그 형식으로 바꿨어요. 예전 모의시험에 있던 짧은 코딩 7문항은 버리기 아까워서 여기로 옮겼어요.
> 실제 시험과 다른 점: Expo Router(SC3, SC4)와 Firebase(SC6)는 시험에서 **짧은 서술 안의 몇 줄 코드**로만 나와요. 여기처럼 파일 전체를 쓰는 연습은 이해를 깊게 하는 용도예요.
> 정답과 해설: `test4-extra-coding-drills-answers.md`

## Short Coding 연습

> 실제 시험처럼 지시사항은 starter 맨 위 주석에 있어요. 코드가 하는 **행동(behaviour)**이 채점 기준이에요.
> Snack 문항(SC1, SC2, SC5, SC7): https://snack.expo.dev 를 열고 SDK 54(기본값) 그대로 두세요. SC1, SC2, SC5는 파일 목록에서 `App.js`의 메뉴(점 세 개)로 **Rename to App.tsx** 한 뒤 starter를 붙여 넣으세요. package.json은 건드리지 않아도 돼요(react-native만 씀). SC7만 `jotai`가 필요해요(아래 안내).
> 파일 쓰기 문항(SC3, SC4, SC6): 답안 칸에 파일 이름과 코드를 쓰는 형식이에요. 손으로(또는 메모장에) 먼저 쓰고, 그 다음 Week 9 / Week 10 프로젝트에 넣어서 돌려 보세요.
> **빈칸을 비워 두지 마세요.** Test 1, 2에서 가장 많이 잃은 점수가 빈 답안이었어요. 확실하지 않아도 아는 만큼 쓰면 부분 점수가 있어요.

---

### SC1. Typed Habit Tracker (5 marks, Week 8, Snack App.tsx)

```tsx
/*
  WEB530 Mock Test 4 - SC1: Habit Tracker (5 marks)

  Rename App.js to App.tsx first. The app runs, but the editor has
  red squiggles, and two buttons do nothing. Fix it so there are NO
  squiggles and every button works. Do not use `any`.

  Typed props (2 marks)
  - Write an interface named HabitCardProps for HabitCard.
    name and done are required. streak is optional.
  - Use it on HabitCard's props. When streak is left out, the card
    shows "0 day streak".

  Typed state and handlers (2 marks)
  - habits starts as an empty array of strings. lastDone starts as
    null and later holds a habit name. Give both useState calls the
    right type.
  - handleChange is a named handler: give its parameter a type.
    addHabit returns nothing: give it the return type that says so.

  Wire the buttons (1 mark)
  - The "Add" button calls addHabit.
  - Tapping a HabitCard sets lastDone to that habit's name.
    (Hint: the card needs an onPress prop in its interface too.)
*/

import { useState } from "react";
import { View, Text, TextInput, Button, Pressable, StyleSheet } from "react-native";

function HabitCard({ name, done, streak, onPress }) {
  return (
    <Pressable style={[styles.card, done && styles.done]} onPress={onPress}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.streak}>{streak} day streak</Text>
    </Pressable>
  );
}

export default function MyApp() {
  const [text, setText] = useState("");
  const [habits, setHabits] = useState([]);
  const [lastDone, setLastDone] = useState(null);

  function handleChange(value) {
    setText(value);
  }

  function addHabit() {
    if (text.trim() === "") return;
    setHabits((prev) => [...prev, text.trim()]);
    setText("");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Habits</Text>
      <TextInput style={styles.input} value={text} onChangeText={handleChange} placeholder="New habit" />
      <Button title="Add" />
      {habits.map((habit) => (
        <HabitCard key={habit} name={habit} done={habit === lastDone} />
      ))}
      <Text style={styles.message}>{lastDone ? `Done today: ${lastDone}` : "Tap a habit when you finish it"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20, gap: 8 },
  title: { fontSize: 28, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12 },
  card: { padding: 16, borderRadius: 8, backgroundColor: "#E3F2FD" },
  done: { backgroundColor: "#C8E6C9" },
  name: { fontSize: 18, fontWeight: "600" },
  streak: { fontSize: 14, color: "#555" },
  message: { marginTop: 12, color: "#555" },
});
```

**Checking your work**
- No red squiggles anywhere in `App.tsx`. Hover over `habits`: it says `string[]`, not `never[]`.
- Type `Read`, press **Add**. A card `Read` appears with `0 day streak`.
- Tap the card. It turns green and the message says `Done today: Read`.
- Change `<HabitCard ... />` to leave out `name`. A squiggle appears (`Property 'name' is missing`). Put it back.

---

### SC2. Typed API Data with a Status (5 marks, Weeks 5 and 8, Snack App.tsx)

```tsx
/*
  WEB530 Mock Test 4 - SC2: Albums (5 marks)

  The app loads albums from URL. It works only when nothing goes
  wrong, and nothing is typed. Do not use `any`.

  Describe the data (2 marks)
  - Write an interface Album with only the fields the screen uses
    (open the URL in a browser tab to see them: id is a number).
  - Type the albums state, the json in the fetch chain, and the item
    in renderItem with it.

  Three states (2 marks)
  - Replace the loading boolean with a type named Status that can only
    be "loading", "ready" or "error", and a state that uses it.
  - If the server answers with an error (change "albums" in the URL
    to "albumsx" to test: the server answers 404), show
    "Could not load the albums." in styles.error, in the middle of the
    screen (styles.center). fetch does not treat a 404 as a failure
    on its own.

  Keys (1 mark)
  - Every row needs a key. keyExtractor must return a string.
*/

import { useState, useEffect } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native";

const URL = "https://jsonplaceholder.typicode.com/albums?userId=1";

export default function MyApp() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(URL)
      .then((res) => res.json())
      .then((json) => setAlbums(json))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={albums}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  row: { padding: 16, borderBottomWidth: 1, borderColor: "#ddd" },
  title: { fontSize: 16 },
  error: { color: "red", fontSize: 16 },
});
```

**Checking your work**
- A spinner shows, then 10 albums. The first is `quidem molestiae enim`.
- Change `albums` to `albumsx` in the URL. The red error message shows in the middle. If you see an empty list instead, look at `res.ok` again. Change it back.
- Change one `setStatus("ready")` to `setStatus("done")`. A squiggle appears. Put it back.
- No warning about a missing `key` in the console.

---

### SC3. Recipe Box with Expo Router (6 marks, Week 9, write the files)

The project already has the files below. Write the code for the files marked **(you write)** and the missing lines in the others. Test it in your Week 9 project (copy `src/data/recipes.ts` from below).

```
src/
├── app/
│   ├── _layout.tsx                 (given, below)
│   ├── index.tsx                   (you write: Part D)
│   └── (tabs)/
│       ├── _layout.tsx             (given: a Tabs layout with a "recipes" tab and an "about" tab)
│       ├── about.tsx               (given)
│       └── recipes/
│           ├── _layout.tsx         (given, below)
│           ├── index.tsx           (starter below: Part A)
│           └── [id].tsx            (you write: Parts B and C)
└── data/
    └── recipes.ts                  (given, below)
```

_src/data/recipes.ts_

```ts
export interface Recipe {
  id: string;
  name: string;
  minutes: number;
  steps: string[];
}

export const RECIPES: Recipe[] = [
  { id: "1", name: "Pancakes", minutes: 20, steps: ["Mix", "Rest 5 minutes", "Fry"] },
  { id: "2", name: "Tomato Soup", minutes: 35, steps: ["Chop", "Simmer", "Blend"] },
  { id: "3", name: "Fried Rice", minutes: 15, steps: ["Heat the pan", "Fry the rice", "Add soy sauce"] },
];
```

_src/app/_layout.tsx_ (given)

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
```

_src/app/(tabs)/recipes/_layout.tsx_ (given)

```tsx
import { Stack } from "expo-router";

export const unstable_settings = { anchor: "index" };

export default function RecipesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Recipes" }} />
    </Stack>
  );
}
```

_src/app/(tabs)/recipes/index.tsx_ (starter)

```tsx
import { FlatList, Pressable, StyleSheet, Text } from "react-native";
import { RECIPES } from "@/data/recipes";

export default function RecipesScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={RECIPES}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Pressable style={styles.card}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.minutes}>{item.minutes} min</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 12, marginBottom: 12 },
  name: { fontSize: 16, fontWeight: "600" },
  minutes: { fontSize: 14, color: "#8e8e93", marginTop: 4 },
});
```

**Part A (1 mark).** Make every card a link to that recipe's details screen. The whole card, with its styles, must be the link. Do not use `router.push` for this.

**Part B (2 marks).** Write `src/app/(tabs)/recipes/[id].tsx`. It reads the id from the address, finds the recipe in `RECIPES`, and shows its name, `"{minutes} minutes"`, and each step on its own line, numbered (`1. Mix`). If there is no recipe with that id (try `/recipes/99`), it shows `No recipe with id 99` instead of crashing. Type the params.

**Part C (1 mark).** The header of the details screen shows the recipe's name, not `[id]`.

**Part D (2 marks).** Opening the app at `/` shows Unmatched Route, because nothing lives at `/` any more. Write `src/app/index.tsx` so `/` sends the user to the recipes list. Then write one sentence: `src/app/(tabs)/recipes/index.tsx` is an `index` file, so why is it not already the screen at `/`?

**Checking your work**
- The app opens on **Recipes**, with the tab bar.
- Tap **Tomato Soup**: the details slide in, the header says `Tomato Soup`, the tab bar stays, and Back returns to the list.
- Type `/recipes/99` in the address bar: `No recipe with id 99`.
- Type `/recipes/2` in a fresh tab: the details show, and there is a back arrow (that is what `anchor` does).

---

### SC4. Favourites Shared Across Tabs (5 marks, Weeks 2 and 9, Jotai in Expo Router)

Use the Recipe Box from SC3. Recipes can be saved as favourites on the details screen, and the **Favourites** tab lists them. The `onPress` and atom wiring is the whole point of this question.

**Part A (1 mark).** Write `src/store/favourites.ts` with an atom named `favouritesAtom` that holds the ids of the favourite recipes. It starts empty. Give it a type.

**Part B (2 marks).** In `src/app/(tabs)/recipes/[id].tsx`, add a button under the steps. Its title is `Save to Favourites` when the recipe is not a favourite, and `Remove from Favourites` when it is. Pressing it adds or removes this recipe's id. Use the updater form. Write the imports, the hook line and the `Button`.

**Part C (1 mark).** Write `src/app/(tabs)/favourites.tsx`. It lists the names of the favourite recipes in a `FlatList`, or shows `No favourites yet.` when there are none. It has a `Clear` button under the list that removes them all.

**Part D (1 mark).** In `src/app/(tabs)/_layout.tsx`, the Favourites tab shows a badge with the number of favourites, and no badge when there are none. Write the imports, the hook line and the `options` for that tab.

**Checking your work**
- Save Pancakes and Fried Rice. The Favourites tab badge says `2`, and the tab lists both.
- Open Pancakes again: the button says `Remove from Favourites`. Press it. The badge says `1`.
- Press **Clear**: the list says `No favourites yet.` and the badge is gone.

---

### SC5. Unwrap Firestore Documents (6 marks, Week 10, Snack App.tsx, no network needed)

```tsx
/*
  WEB530 Mock Test 4 - SC5: Watch List (6 marks)

  SAMPLE is exactly what Firestore sends for GET .../documents/movies.
  The screen must only ever see plain Movie objects. Do not use `any`.
  No styling is needed.

  Describe the data (1 mark)
  - Write an interface Movie: id (string), title (string), year
    (number), watched (boolean).

  Unwrap (3 marks)
  - Write a function toMovie that turns one Firestore document into a
    Movie:
      - the id is the last part of `name`, after the final "/"
      - year must be a number, not a string
      - a missing field gets a default ("Untitled", 0, false), so one
        bad document does not crash the list (the third document has
        no `watched` field)
  - Write a function toMovies(data) that returns the Movie array.
    An empty collection comes back as {} with no documents array: it
    must return [] for that. To test, change `toMovies(SAMPLE)` to
    `toMovies(EMPTY)`.

  Wrap (1 mark)
  - Write toFields(movie) that does the reverse for a new movie
    (title, year, watched), in the shape Firestore expects in a POST
    body. Log JSON.stringify({ fields: toFields(...) }) once to check.

  Show it (1 mark)
  - Show the movies in the FlatList: "{title} ({year})", and "Watched"
    after it for watched movies. Each row's key is the movie id.
*/

import { View, Text, FlatList, StyleSheet } from "react-native";

const SAMPLE = {
  documents: [
    {
      name: "projects/watch-list-1a2b3/databases/(default)/documents/movies/k3J9qPz",
      fields: {
        title: { stringValue: "Arrival" },
        year: { integerValue: "2016" },
        watched: { booleanValue: true },
      },
      createTime: "2026-11-20T10:00:00.000000Z",
      updateTime: "2026-11-20T10:00:00.000000Z",
    },
    {
      name: "projects/watch-list-1a2b3/databases/(default)/documents/movies/Zx81mLw",
      fields: {
        title: { stringValue: "Spirited Away" },
        year: { integerValue: "2001" },
        watched: { booleanValue: false },
      },
      createTime: "2026-11-20T10:01:00.000000Z",
      updateTime: "2026-11-20T10:01:00.000000Z",
    },
    {
      name: "projects/watch-list-1a2b3/databases/(default)/documents/movies/Qa55tRe",
      fields: {
        title: { stringValue: "Past Lives" },
        year: { integerValue: "2023" },
      },
      createTime: "2026-11-20T10:02:00.000000Z",
      updateTime: "2026-11-20T10:02:00.000000Z",
    },
  ],
};

const EMPTY = {};

// Write Movie, toMovie, toMovies and toFields here.

export default function MyApp() {
  const movies = []; // use toMovies(SAMPLE)

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Watch List</Text>
      <FlatList
        data={movies}
        renderItem={() => <Text style={styles.row}>?</Text>}
        ListEmptyComponent={<Text style={styles.row}>No movies yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  heading: { fontSize: 24, fontWeight: "700", marginBottom: 12 },
  row: { fontSize: 16, paddingVertical: 10, borderBottomWidth: 1, borderColor: "#ddd" },
});
```

**Checking your work**
- Three rows: `Arrival (2016) Watched`, `Spirited Away (2001)`, `Past Lives (2023)`.
- Change a row to show `{item.year + 1}`. It shows `2017`, not `20161`. Change it back.
- Use `toMovies(EMPTY)`: the list says `No movies yet.` and nothing crashes.
- The console shows `{"fields":{"title":{"stringValue":"Dune"},"year":{"integerValue":"2021"},"watched":{"booleanValue":false}}}` for `toFields({ title: "Dune", year: 2021, watched: false })`.

---

### SC6. Firestore Writes and Sign-In (6 marks, Week 10, fill in the blanks)

Each blank `____` is worth half a mark (12 blanks). Write the whole line for each blank in your answer, not only the missing word.

_src/firebase/movies.ts_

```ts
import { FIRESTORE_URL } from "./config";

// POST to the collection. Firestore picks the id and sends the new document back.
export async function addMovie(movie: NewMovie, idToken: string): Promise<Movie> {
  const res = await fetch(`${FIRESTORE_URL}/____1____`, {
    method: "____2____",
    headers: {
      "Content-Type": "application/json",
      Authorization: `____3____`,
    },
    body: ____4____,
  });
  if (____5____) throw new Error(`HTTP ${res.status}`);
  return toMovie(await res.json());
}

// DELETE one document.
export async function deleteMovie(id: string, idToken: string): Promise<void> {
  const res = await fetch(`${FIRESTORE_URL}/____6____`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}
```

_src/firebase/auth.ts_

```ts
import { API_KEY, AUTH_URL } from "./config";

export interface User {
  email: string;
  idToken: string;
}

export async function signIn(email: string, password: string): Promise<User> {
  const res = await fetch(`${AUTH_URL}:____7____?key=${API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, ____8____ }),
  });
  const data = await res.json();
  // On failure Firebase says why, for example INVALID_LOGIN_CREDENTIALS.
  if (!res.ok) throw new Error(____9____);
  return { email: data.email, idToken: data.idToken };
}
```

_src/app/_layout.tsx_

```tsx
import { Stack } from "expo-router";
import { useAtomValue } from "jotai";
import { userAtom } from "@/store/user";

export default function RootLayout() {
  const user = ____10____;

  return (
    <Stack>
      <Stack.Protected guard={____11____}>
        <Stack.Screen name="index" options={{ title: "Watch List" }} />
        <Stack.Screen name="add" options={{ title: "Add a Movie" }} />
      </Stack.Protected>
      <Stack.Protected guard={____12____}>
        <Stack.Screen name="sign-in" options={{ title: "Sign In" }} />
      </Stack.Protected>
    </Stack>
  );
}
```

---

### SC7. Fix the Bugs: Weeks 2 to 6 Review (4 marks, Snack App.js)

> Snack의 `package.json`에 `"jotai": "*"`를 dependencies에 추가하세요. 이 문항은 `App.js` 그대로(JavaScript)예요.

```jsx
/*
  WEB530 Mock Test 4 - SC7: Snack Counter (4 marks)

  A shared snack counter. Each row has a + button. The total at the
  top reads the same atom. There are four bugs. Fix each one (1 mark
  each) and add a short comment above each fix that says what was
  wrong. Do not change the styles.

  What it should do
  - Tapping + on a row adds 1 to that snack's count, and the row and
    the total update right away.
  - The app does not freeze or loop when it opens.
  - No warning about missing keys in the console.
  - The Reset button sets every count back to 0.
*/

import { View, Text, Button, FlatList, Pressable, StyleSheet } from 'react-native';
import { atom, useAtom, useAtomValue } from 'jotai';

const countsAtom = atom({ chips: 0, cookies: 0, fruit: 0 });

const SNACKS = [
  { code: 'chips', name: 'Chips' },
  { code: 'cookies', name: 'Cookies' },
  { code: 'fruit', name: 'Fruit' },
];

function Total() {
  const counts = useAtomValue(countsAtom);
  const total = counts.chips + counts.cookies + counts.fruit;
  return <Text style={styles.total}>Total: {total}</Text>;
}

export default function MyApp() {
  const [counts, setCounts] = useAtom(countsAtom);

  function addOne(code) {
    counts[code] = counts[code] + 1;
    setCounts(counts);
  }

  return (
    <View style={styles.container}>
      <Total />
      <FlatList
        data={SNACKS}
        renderItem={(item) => (
          <View style={styles.row}>
            <Text style={styles.name}>
              {item.name}: {counts[item.code]}
            </Text>
            <Pressable style={styles.plus} onPress={addOne(item.code)}>
              <Text style={styles.plusText}>+</Text>
            </Pressable>
          </View>
        )}
      />
      <Button title="Reset" onPress={() => setCounts({ chips: 0, cookies: 0, fruit: 0 })} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  total: { fontSize: 24, fontWeight: '700', marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#ddd' },
  name: { flex: 1, fontSize: 18 },
  plus: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1976D2', alignItems: 'center', justifyContent: 'center' },
  plusText: { color: 'white', fontSize: 22 },
});
```

> 힌트: 버그는 (1) 구조분해, (2) onPress 연결, (3) 상태 직접 변경, (4) FlatList의 key 쪽에 하나씩 있어요. 실제 시험에는 이런 힌트가 없어요.

---

끝. 다 풀었으면 `test4-mock-week8-10-answers.md`로 채점하세요.

