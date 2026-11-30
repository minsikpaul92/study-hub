# WEB530 Test 4 추가 코딩 연습 정답과 해설

> 문제: `test4-extra-coding-drills.md`. 모범답안은 TypeScript 검사기(`tsc --strict`)로 에러 0개 확인.

## Short Coding 연습 정답

> 채점은 "코드가 똑같은가"가 아니라 **"설명된 행동이 되는가"**예요. 아래 답은 하나의 정답일 뿐이에요.

### SC1. Typed Habit Tracker (5점)

**✅ 모범답안** (바뀐 부분만. 나머지와 styles는 starter 그대로)

```tsx
interface HabitCardProps {
  name: string;
  done: boolean;
  streak?: number;
  onPress: () => void;
}

function HabitCard({ name, done, streak = 0, onPress }: HabitCardProps) {
  return (
    <Pressable style={[styles.card, done && styles.done]} onPress={onPress}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.streak}>{streak} day streak</Text>
    </Pressable>
  );
}

export default function MyApp() {
  const [text, setText] = useState("");
  const [habits, setHabits] = useState<string[]>([]);
  const [lastDone, setLastDone] = useState<string | null>(null);

  function handleChange(value: string) {
    setText(value);
  }

  function addHabit(): void {
    if (text.trim() === "") return;
    setHabits((prev) => [...prev, text.trim()]);
    setText("");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Habits</Text>
      <TextInput style={styles.input} value={text} onChangeText={handleChange} placeholder="New habit" />
      <Button title="Add" onPress={addHabit} />
      {habits.map((habit) => (
        <HabitCard
          key={habit}
          name={habit}
          done={habit === lastDone}
          onPress={() => setLastDone(habit)}
        />
      ))}
      <Text style={styles.message}>{lastDone ? `Done today: ${lastDone}` : "Tap a habit when you finish it"}</Text>
    </View>
  );
}
```

**채점 기준**
| Part | 점수 | 확인할 것 |
|---|---|---|
| Typed props | 2 | interface 이름 `HabitCardProps`, `streak?` 선택, `onPress: () => void` 포함(1). 매개변수에 `: HabitCardProps`, `streak = 0` 기본값(1) |
| Typed state, handlers | 2 | `useState<string[]>([])`, `useState<string \| null>(null)`(1). `value: string`, `addHabit(): void`(1) |
| Wire the buttons | 1 | `onPress={addHabit}` (괄호 없이!), 카드에 `onPress={() => setLastDone(habit)}` |

**해설**
- `onPress={addHabit}`은 함수를 **넘기는** 것, `onPress={addHabit()}`은 지금 **실행**하는 것. 인자가 없으면 이름만, 인자가 있으면 화살표 함수.
- `onPress: () => void`는 "아무것도 안 받고 아무것도 안 돌려주는 함수"라는 타입이에요. 카드가 부모에게 "눌렸어요"만 알려 주고, **무엇을 할지는 부모가** 정해요(Week 1 props, Week 2 state 끌어올리기).
- 흔한 실수: interface에 `onPress`를 안 넣고 매개변수에서만 구조분해하면 `Property 'onPress' does not exist on type 'HabitCardProps'` 물결선이 남아요.
- 어디에 나와 있나: W8 "Typed Props", "Typed State and Events" (Finished Code와 거의 같은 구조)

### SC2. Typed API Data with a Status (5점)

**✅ 모범답안**

```tsx
interface Album {
  id: number;
  title: string;
}

type Status = "loading" | "ready" | "error";

export default function MyApp() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    fetch(URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: Album[]) => {
        setAlbums(json);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (status === "error") {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Could not load the albums.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={albums}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }: { item: Album }) => (
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
          </View>
        )}
      />
    </View>
  );
}
```

**채점 기준**
| Part | 점수 | 확인할 것 |
|---|---|---|
| Describe the data | 2 | `interface Album` (쓰는 필드만, `id: number`)(1). state, `json: Album[]`, renderItem `{ item: Album }` 세 곳 모두(1) |
| Three states | 2 | `type Status` 유니온 + `useState<Status>("loading")`(1). `if (!res.ok) throw`, `.catch` → `"error"`, 에러 화면(1) |
| Keys | 1 | `keyExtractor={(item) => item.id.toString()}` |

**해설**
- `.finally(() => setLoading(false))`를 지웠어요. 이제 "끝났다"는 `"ready"` 또는 `"error"`로 표시되니까 따로 필요 없어요.
- `userId=1`이라 `albumId`나 `userId`는 화면에서 안 쓰니까 interface에 안 넣어도 돼요. "Only the fields this screen uses."
- 흔한 실수: `res.ok` 확인을 빼면 404 본문 `{}`가 파싱돼서 **빈 목록**이 나와요. 에러 화면이 안 떠요.
- 어디에 나와 있나: W8 "Example: Typed API Data" Finished Code, W5 "Fetching List Data > Handle Errors"

### SC3. Recipe Box with Expo Router (6점)

**✅ Part A** `src/app/(tabs)/recipes/index.tsx` (바뀐 부분)

```tsx
import { FlatList, Pressable, StyleSheet, Text } from "react-native";
import { Link } from "expo-router";
import { RECIPES } from "@/data/recipes";

// ...
renderItem={({ item }) => (
  <Link href={`/recipes/${item.id}`} asChild>
    <Pressable style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.minutes}>{item.minutes} min</Text>
    </Pressable>
  </Link>
)}
```

**✅ Part B, C** `src/app/(tabs)/recipes/[id].tsx` (SC4의 즐겨찾기 버튼이 들어가기 전 버전)

```tsx
import { StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { RECIPES } from "@/data/recipes";

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = RECIPES.find((r) => r.id === id);

  if (!recipe) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>No recipe with id {id}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: recipe.name }} />
      <Text style={styles.name}>{recipe.name}</Text>
      <Text style={styles.minutes}>{recipe.minutes} minutes</Text>
      {recipe.steps.map((step, index) => (
        <Text key={index} style={styles.step}>
          {index + 1}. {step}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 8 },
  name: { fontSize: 24, fontWeight: "700" },
  minutes: { fontSize: 16, color: "#8e8e93", marginBottom: 8 },
  step: { fontSize: 16 },
  error: { fontSize: 18, color: "#ff3b30" },
});
```

**✅ Part D** `src/app/index.tsx` (새 파일)

```tsx
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/recipes" />;
}
```

한 문장: `recipes/index.tsx`는 **`recipes` 폴더의** 기본 화면이라 주소가 `/recipes`예요. 괄호 폴더 `(tabs)`만 주소에서 빠지고 `recipes`는 빠지지 않으니까, `/`에는 아무 화면도 없어요.

**채점 기준**
| Part | 점수 | 확인할 것 |
|---|---|---|
| A | 1 | `Link` import, 템플릿 문자열 `` `/recipes/${item.id}` ``, `asChild`로 Pressable 감싸기 |
| B | 2 | `useLocalSearchParams<{ id: string }>()` + `find`(1). 없는 id 처리 + 단계 번호 목록(1) |
| C | 1 | 화면 안의 `<Stack.Screen options={{ title: recipe.name }} />` (if 문 **뒤**, recipe가 있을 때) |
| D | 2 | `Redirect href="/recipes"`(1). 이유 문장(1) |

**해설**
- `Stack.Screen`을 `if (!recipe)` 앞에 두면 `recipe.name`에서 타입 에러(`recipe` is possibly undefined). 그래서 찾은 다음에 둬요.
- 단계 목록은 짧고 고정이라 `map` + `key={index}`로 충분해요. 행이 많은 목록이면 FlatList(Week 5).
- `Redirect`는 그려지자마자 `router.replace`처럼 화면을 바꿔요.
- 어디에 나와 있나: W9 "Example: Product Shop" Step 1, 2, 4 (Finished Code의 `products/[id].tsx`, `src/app/index.tsx`), Lab 7

### SC4. Favourites Shared Across Tabs (5점)

**✅ Part A** `src/store/favourites.ts`

```ts
import { atom } from "jotai";

// The ids of the favourite recipes.
export const favouritesAtom = atom<string[]>([]);
```

**✅ Part B** `src/app/(tabs)/recipes/[id].tsx`에 추가

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
import { useAtom } from "jotai";
import { favouritesAtom } from "@/store/favourites";

// RecipeScreen 안, recipe를 찾은 줄 아래
const [favourites, setFavourites] = useAtom(favouritesAtom);

// if (!recipe) { ... } 뒤
const isFavourite = favourites.includes(recipe.id);

function toggleFavourite() {
  if (isFavourite) {
    setFavourites((prev) => prev.filter((f) => f !== id));
  } else {
    setFavourites((prev) => [...prev, id]);
  }
}

// 단계 목록 아래
<Button
  title={isFavourite ? "Remove from Favourites" : "Save to Favourites"}
  onPress={toggleFavourite}
/>
```

**✅ Part C** `src/app/(tabs)/favourites.tsx`

```tsx
import { Button, FlatList, StyleSheet, Text } from "react-native";
import { useAtom } from "jotai";
import { RECIPES } from "@/data/recipes";
import { favouritesAtom } from "@/store/favourites";

export default function FavouritesScreen() {
  const [favourites, setFavourites] = useAtom(favouritesAtom);
  const items = RECIPES.filter((r) => favourites.includes(r.id));

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <Text style={styles.row}>{item.name}</Text>}
      ListEmptyComponent={<Text style={styles.empty}>No favourites yet.</Text>}
      ListFooterComponent={<Button title="Clear" onPress={() => setFavourites([])} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  row: { fontSize: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: "#ddd" },
  empty: { textAlign: "center", color: "#8e8e93", marginVertical: 24 },
});
```

**✅ Part D** `src/app/(tabs)/_layout.tsx`

```tsx
import { useAtomValue } from "jotai";
import { favouritesAtom } from "@/store/favourites";

export default function TabsLayout() {
  const favourites = useAtomValue(favouritesAtom);
  // ...
  <Tabs.Screen
    name="favourites"
    options={{
      title: "Favourites",
      tabBarBadge: favourites.length > 0 ? favourites.length : undefined,
    }}
  />
```

**채점 기준**
| Part | 점수 | 확인할 것 |
|---|---|---|
| A | 1 | `atom<string[]>([])`, export, `src/store/` (app 밖) |
| B | 2 | `useAtom`(값과 setter 둘 다 필요)(1). 제목 조건 + 추가/삭제 모두 **updater 형태** `(prev) => ...`(1) |
| C | 1 | atom 읽어서 목록, ListEmptyComponent, `onPress={() => setFavourites([])}` |
| D | 1 | 레이아웃에서 `useAtomValue`, `tabBarBadge`가 0이면 `undefined` |

**해설: 어떤 훅을 고를까** (Paul의 약점 정리)
| 필요한 것 | 훅 | 예 |
|---|---|---|
| 값만 읽기 | `useAtomValue(atom)` | 탭 배지 |
| 바꾸기만 | `useSetAtom(atom)` | Week 9 "Add to Cart" 버튼 |
| 둘 다 | `const [v, setV] = useAtom(atom)` | 즐겨찾기 토글, Clear |
- 배지에 `0`을 넘기면 빨간 `0` 배지가 떠요. 그래서 `undefined`.
- 흔한 실수: `favourites.push(id); setFavourites(favourites);` 같은 직접 변경. 같은 배열이라 Jotai가 "안 바뀌었네" 하고 화면을 안 바꿔요. 항상 새 배열.
- 어디에 나와 있나: W9 "Step 5 - A Cart Shared Across Tabs" (cartAtom, useSetAtom, useAtom, tabBarBadge)

### SC5. Unwrap Firestore Documents (6점)

**✅ 모범답안** (SAMPLE, EMPTY, styles는 starter 그대로)

```tsx
interface Movie {
  id: string;
  title: string;
  year: number;
  watched: boolean;
}

interface NewMovie {
  title: string;
  year: number;
  watched: boolean;
}

// What Firestore sends for one document.
interface FirestoreDocument {
  name: string;
  fields?: {
    title?: { stringValue: string };
    year?: { integerValue: string };
    watched?: { booleanValue: boolean };
  };
}

function toMovie(doc: FirestoreDocument): Movie {
  const fields = doc.fields ?? {};
  return {
    id: doc.name.split("/").pop()!,
    title: fields.title?.stringValue ?? "Untitled",
    year: Number(fields.year?.integerValue ?? 0),
    watched: fields.watched?.booleanValue ?? false,
  };
}

function toMovies(data: { documents?: FirestoreDocument[] }): Movie[] {
  const docs = data.documents ?? [];
  return docs.map(toMovie);
}

function toFields(movie: NewMovie) {
  return {
    title: { stringValue: movie.title },
    year: { integerValue: String(movie.year) },
    watched: { booleanValue: movie.watched },
  };
}

console.log(JSON.stringify({ fields: toFields({ title: "Dune", year: 2021, watched: false }) }));

export default function MyApp() {
  const movies = toMovies(SAMPLE);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Watch List</Text>
      <FlatList
        data={movies}
        keyExtractor={(item) => item.id}
        renderItem={({ item }: { item: Movie }) => (
          <Text style={styles.row}>
            {item.title} ({item.year}){item.watched ? " Watched" : ""}
          </Text>
        )}
        ListEmptyComponent={<Text style={styles.row}>No movies yet.</Text>}
      />
    </View>
  );
}
```

**채점 기준**
| Part | 점수 | 확인할 것 |
|---|---|---|
| Describe | 1 | `interface Movie` 네 필드, 타입 정확 |
| Unwrap | 3 | id를 `split("/").pop()`(1). `Number(...)`와 기본값 `??`(1). `toMovies`가 `documents ?? []`로 `{}` 처리(1) |
| Wrap | 1 | `{ stringValue }`, `{ integerValue: String(...) }`, `{ booleanValue }` |
| Show | 1 | 행 문구, `keyExtractor`가 movie id |

**해설**
- 정수만 문자열로 와요. **boolean은 진짜 boolean**(`booleanValue: true`)이라 변환이 필요 없어요. 보낼 때도 정수만 `String()`으로 바꿔요.
- `fields?`와 각 필드의 `?`는 콘솔에서 손으로 만든 문서에 필드가 빠질 수 있어서예요. 세 번째 문서(`watched` 없음)가 그 경우. `?? false`가 없으면 `watched`가 `undefined`가 돼서 Movie 타입과 안 맞아요.
- `!`(non-null assertion): `pop()`은 빈 배열이면 `undefined`를 돌려줄 수 있어서 타입이 `string | undefined`예요. name에는 항상 `/`가 있으니 "확실히 있다"고 알려 주는 거예요.
- 어디에 나와 있나: W10 "Step 1" (문서 JSON 모양, Three things to notice), "Step 2" (FirestoreDocument, toBook, getBooks), "Adding and Deleting > Step 1" (toFields)

### SC6. Firestore Writes and Sign-In 빈칸 (6점, 빈칸당 0.5점)

| 빈칸 | ✅ 정답 | 왜 |
|---|---|---|
| 1 | **`movies`** | 만들기(POST)는 **컬렉션** URL로 |
| 2 | **`POST`** | Create = POST |
| 3 | **`Bearer ${idToken}`** | 로그인 토큰을 보내야 규칙(`request.auth`)을 통과 |
| 4 | **`JSON.stringify({ fields: toFields(movie) })`** | Firestore는 `{ fields: {...} }` 감싼 모양을 원함. 객체 그대로 넣으면 안 되고 문자열로 |
| 5 | **`!res.ok`** | fetch는 4xx/5xx에서 reject 안 함 |
| 6 | **`movies/${id}`** | 삭제는 **문서** URL |
| 7 | **`signInWithPassword`** | 가입은 `signUp`, 로그인은 `signInWithPassword` |
| 8 | **`returnSecureToken: true`** | 응답에 idToken을 달라는 뜻 |
| 9 | **`data.error.message`** | 실패 이유(`INVALID_LOGIN_CREDENTIALS` 등)가 여기 |
| 10 | **`useAtomValue(userAtom)`** | 레이아웃은 읽기만 하니까 |
| 11 | **`user !== null`** | 로그인한 사람만 목록과 추가 화면 |
| 12 | **`user === null`** | 로그인 안 한 사람만 sign-in 화면 |

**해설**
- 빈칸 4에서 `body: toFields(movie)`만 쓰면 두 군데가 틀려요: `fields`로 한 번 더 감싸야 하고, `JSON.stringify`로 문자열로 바꿔야 해요.
- 빈칸 9는 `res.ok` 확인 **전에** `res.json()`을 읽는 이유이기도 해요. 실패해도 본문에 이유가 들어 있거든요.
- 빈칸 11, 12를 반대로 쓰면 로그인한 사람이 sign-in 화면에 갇혀요.
- 어디에 나와 있나: W10 "Signing In > Step 1, Step 3", "Adding and Deleting > Step 1, Step 2"

### SC7. Fix the Bugs, Weeks 2 to 6 (4점)

**✅ 모범답안** (바뀐 부분)

```jsx
export default function MyApp() {
  const [counts, setCounts] = useAtom(countsAtom);

  function addOne(code) {
    // Bug 3: the old code changed the atom's object directly and passed the same object back,
    // so Jotai saw no change. Make a new object with the spread operator.
    setCounts((prev) => ({ ...prev, [code]: prev[code] + 1 }));
  }

  return (
    <View style={styles.container}>
      <Total />
      <FlatList
        data={SNACKS}
        // Bug 4: the rows have no id or key field, so FlatList needs a keyExtractor.
        keyExtractor={(item) => item.code}
        extraData={counts}
        // Bug 1: renderItem gets an object { item, index }, so item must be destructured.
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>
              {item.name}: {counts[item.code]}
            </Text>
            {/* Bug 2: addOne(item.code) ran during render. Pass a function instead. */}
            <Pressable style={styles.plus} onPress={() => addOne(item.code)}>
              <Text style={styles.plusText}>+</Text>
            </Pressable>
          </View>
        )}
      />
      <Button title="Reset" onPress={() => setCounts({ chips: 0, cookies: 0, fruit: 0 })} />
    </View>
  );
}
```

**채점 기준**: 버그 하나당 1점(고친 코드 + 무엇이 틀렸는지 주석).

**해설**
1. **구조분해 누락** `renderItem={(item) => ...}`: `item`이 사실 `{ item, index, separators }` 객체라서 `item.name`이 `undefined`. 행에 `: undefined`만 보여요.
2. **onPress 연결** `onPress={addOne(item.code)}`: 렌더링할 때 바로 실행돼요. 탭해도 아무 일 없음. 화살표 함수로 감싸기.
3. **상태 직접 변경** `counts[code] = ...; setCounts(counts)`: 같은 객체를 다시 넣으니 Jotai가 바뀐 걸 몰라요(참조 비교). 스프레드로 새 객체 + **계산된 키** `[code]`. 이전 값에 의존하니 updater 형태.
4. **key**: FlatList는 `item.key`, 그 다음 `item.id`를 찾는데 이 데이터는 `code`라서 key 경고. `keyExtractor`로 문자열을 돌려줘요.
- 보너스: `extraData={counts}`. 행이 데이터 밖의 state(counts)에 의존하니까 Week 6 규칙대로 넣어요. (없어도 이 앱은 동작하지만 교수님 채점 기준에 들어간 적이 있어요. Test 3 샘플 Q2 마지막 확인 항목.)
- 어디에 나와 있나: Week 2 Jotai/State(course-notes `B-Components/hooks.md`, Week 2.2 notes), W5 FlatList keyExtractor, W6 "Selectable rows" extraData

---

