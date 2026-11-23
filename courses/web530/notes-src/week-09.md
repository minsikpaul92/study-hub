# Week 9. Expo Router 실전: 파일이 곧 화면, 폴더가 곧 네비게이션

> 이 노트 읽는 법: **📘 원문**(영어 그대로) 바로 밑에 **🇰🇷 한글 해설**이 있어요. 이번 주는 교수님의 **Week 9.1 강의 노트**(빈 프로젝트에서 Expo Router를 한 파일씩 쌓아 올리기)와 **Lab 7**(코스노트 Product Shop 따라 만들기)을 다뤄요. Week 8에서 코스노트로 Expo Router 개념을 미리 봤다면, 이번 주는 **직접 만들어 보는 주**예요. Snack에서는 폴더를 못 만들어서 모든 코드는 **내 컴퓨터의 Expo 프로젝트**(`npx expo start` 후 브라우저 `w`)에서 쳐요.

> 🧭 **챕터 읽는 순서**: 챕터마다 맨 앞의 **🧭 먼저 한국어로** 상자(구성과 할 일) → 원문 출처 → 영어 원문 → 🇰🇷 한글 해설이에요. 코드 위에 **⌨️**가 있으면 직접 쳐 볼 코드예요.

## 0. 이번 주 한눈에 보기

**파일 이름 → 주소(route) 규칙 (강의는 `src/app/`, 랩은 `app/`)**

| 파일 | 주소 | 뜻 |
| --- | --- | --- |
| `src/app/index.tsx` | `/` | 그 폴더의 기본 화면 |
| `src/app/about.tsx` | `/about` | 파일을 만들면 화면이 생김 (등록 필요 없음) |
| `src/app/products/[id].tsx` | `/products/2` | 동적 경로, 값은 `useLocalSearchParams()`로 (항상 **문자열**) |
| `src/app/(tabs)/cart.tsx` | `/cart` | 괄호 폴더(route group)는 주소에서 **빠짐** |
| `src/app/_layout.tsx` | 화면 아님 | 같은 폴더 화면들을 `Stack`, `Tabs`, `Slot`으로 감싸는 틀 |

**Week 4 React Navigation ↔ Expo Router (시험 단골 표)**

| 하고 싶은 것 | Week 4 | Week 9 |
| --- | --- | --- |
| 이동 (누르는 것) | `navigation.navigate("Details", { id })` | `<Link href={`/products/${id}`}>` |
| 이동 (코드에서) | `navigation.push("About")` | `router.push("/about")` |
| 뒤로 | `navigation.goBack()` | `router.back()` (먼저 `router.canGoBack()`) |
| 현재 화면 바꿔치기 | `navigation.replace(...)` | `router.replace("/")` 또는 `<Redirect href="/" />` |
| 값 받기 | `route.params.id` | `const { id } = useLocalSearchParams<{ id: string }>()` |
| 데이터로 제목 | `options={({ route }) => ({ title })}` | 화면 안에서 `<Stack.Screen options={{ title }} />` |
| 탭 안에 스택 | 탭 화면 component로 Stack 넘기기 | `(tabs)/products/_layout.tsx` 폴더 하나 |

**함정 모음**
- 화면 파일은 꼭 **`export default`**. 없으면 Expo Router가 못 찾아요.
- 데이터(`data/`), 상태(`store/`)는 `app/` **밖**에. `app/` 안 파일은 전부 화면(route)이 돼요.
- `useLocalSearchParams()`의 `id`는 **항상 string**. 그래서 상품 id도 `"1"`, `"2"` 문자열로 만들어요.
- 상세 화면이 `(tabs)` **밖**이면 탭 바를 덮어요. 탭을 유지하려면 그 탭을 **폴더 + `_layout.tsx`(Stack)**로.
- 탭 안 Stack이 헤더를 그리니 바깥 `Tabs.Screen`에 `headerShown: false` (헤더 두 줄 방지).
- 목록을 폴더로 옮기면 `/`에 아무것도 없어서 **Unmatched Route** → `index.tsx`에 `<Redirect href="/products" />`.
- `anchor: "index"`(`unstable_settings`)가 없으면 `/products/2`를 바로 열었을 때 밑에 목록이 없어 뒤로 가기가 안 돼요.
- `app.json`의 web `"output": "server"`를 `"single"`로. 안 바꾸면 주소를 직접 열 때 **Hydration failed** 경고나 클릭이 안 먹는 화면.
- 파일을 옮긴 뒤 맞는 `href`에 빨간 줄이 남으면 앱 문제가 아니라 경로 타입 파일이 늦은 것. 서버 껐다 켜기.
- 새 프로젝트는 **SDK 58** (`--template default@sdk-58`). Expo Go는 자기 SDK 버전 프로젝트만 열어요.

{{PRACTICE}}

{{TOC}}

@@LEC week-09.1-notes.md
@@S _doc | type
교수님이 Week 9 수업에서 라이브 코딩한 순서예요. 빈 Expo 프로젝트에서 시작해 화면 두 개 → 상품 목록 → 상세(동적 경로) → 탭 → 탭 안 스택 → 장바구니(Jotai)까지 한 단계씩 쌓아요. 아래 ⌨️ 표시된 Step은 내 프로젝트에서 직접 쳐 보세요.
@@S Expo Project Setup | type
할 일: npx create-expo-app@latest shop --template default@sdk-58 → cd shop → npm run reset-project(n) → app.json output을 single로 → npx expo start 후 w
@@S Why Expo Router? | read
Week 4 방식과 무엇이 달라지는지 설명이에요. 객관식 개념 문제로 나오기 좋아요.
@@S Example: Files Become Screens | type
파일 하나 = 화면 하나를 직접 확인하는 첫 예제예요.
@@S Starter Code | read
reset-project가 남겨 준 두 파일(index.tsx, _layout.tsx)을 읽어 보세요.
@@S Step 1 - Add a Screen | type
할 일: src/app/about.tsx 만들고 브라우저 주소를 /about 으로 바꿔 보기
@@S Step 2 - Link to It | type
할 일: index.tsx를 Home 화면으로 바꾸고 <Link href="/about"> 달기
@@S Step 3 - Set the Titles | type
할 일: _layout.tsx에 <Stack.Screen name="index"/"about" options={{ title }} /> 추가
@@S Step 4 - Navigate from Code | type
할 일: router.push("/about") 버튼과 router.back() 버튼 만들기
@@S What to Show | read
주소를 직접 열면 뒤로 가기가 안 되는 상황과 canGoBack 해결법이에요.
@@S Finished Code | read
첫 예제 완성본이에요.
@@S Example: Product Shop | type
상품 목록, 상세, 탭, 장바구니까지 Expo Router 기능을 하나씩 더하는 메인 예제예요.
@@S Starter Code | type
할 일: src/data/products.ts(Product interface + PRODUCTS 4개)와 목록 화면 index.tsx 만들기
@@S Step 1 - A Dynamic Route | type
할 일: src/app/products/[id].tsx 만들고 useLocalSearchParams로 id 받기, 목록 행을 <Link asChild>로 감싸기
@@S Step 2 - Titles from Data | type
할 일: 상세 화면 안에 <Stack.Screen options={{ title: product.name }} /> 넣기
@@S Step 3 - Tabs in a Route Group | type
할 일: (tabs) 폴더 만들고 index.tsx 옮기기, cart.tsx와 Tabs _layout.tsx 만들기, 루트 _layout은 headerShown false
@@S Step 4 - Keep the Tab Bar with a Nested Stack | type
할 일: (tabs)/products 폴더로 index와 [id] 옮기고 Stack _layout(anchor: "index") 만들기, 루트 index.tsx에 Redirect
@@S Step 5 - A Cart Shared Across Tabs | type
할 일: npm install jotai, store/cart.ts의 cartAtom, Add to Cart 버튼, Cart 탭 목록과 tabBarBadge
@@S Finished Code | read
Product Shop 완성본이에요. 막히면 파일 하나씩 비교하세요.
@@S Expo Router and React Navigation | read
Week 4와 1:1 비교표예요. 시험 직전에 꼭 보세요.
@@S Expo Router Checklist | read
교수님 요약이에요.
@@K Expo Project Setup
이번 주부터 Snack을 떠나요. Snack은 `App.js` **한 파일**만 돌리는데, Expo Router는 **폴더 안의 여러 파일**로 네비게이션을 만들기 때문이에요. 코드(컴포넌트, hook, 스타일)는 그대로고 **편집 장소만 VS Code**로 바뀌어요.

명령 세 줄의 뜻:
1. `npx create-expo-app@latest shop --template default@sdk-58`: `shop` 폴더에 기본 템플릿, **SDK 58**. Expo Go 앱이 SDK 58이라 버전이 맞아야 열려요.
2. `cd shop`: 그 폴더로 이동.
3. `npm run reset-project`: 템플릿 데모 화면을 지우고 `src/app/`에 파일 2개만 남겨요. "example로 옮길까?"에 **n**(지우기).

그리고 꼭 할 것: `app.json`의 `"web"` 안 `"output": "server"` → **`"single"`**. `server`는 페이지를 컴퓨터에서 먼저 그려서(server rendering) `/products/2`를 바로 열면 **Hydration failed** 빨간 경고가 떠요. 휴대폰에는 영향 없어요.

실행: `npx expo start` → **w**(브라우저). 브라우저에는 **주소창**이 있어서 "화면마다 주소가 있다"를 직접 확인하기 좋아요. 학교 Wi-Fi에서 휴대폰은 `npx expo start --tunnel`. 저장하면 자동 새로고침, 수동은 **r**.
@@K Why Expo Router?
- Week 4: `NavigationContainer` + `createNativeStackNavigator()` + 화면마다 `Stack.Screen` 등록 + `navigation.navigate("Details", { id })`. 화면이 하나 늘 때마다 **navigator도 고쳐야** 했어요.
- Expo Router: **`app` 폴더의 파일 하나 = 화면 하나, 파일 경로 = 주소**. `src/app/about.tsx` → `/about`. 파일을 만들면 끝.
- `app` 폴더는 프로젝트 맨 위(`app/`, 코스노트와 랩의 tabs 템플릿) 또는 `src/app/`(강의의 default 템플릿) 둘 다 돼요. 규칙은 같아요.
- 내부는 **React Navigation 위에** 만들어져서 Stack, Tabs, 헤더, 뒤로 가기, `options`는 Week 4에서 배운 그대로예요. 바뀐 건 **설정 방법**뿐.
- 모든 화면에 주소가 있으니 링크, **딥 링크**(웹페이지나 알림에서 앱의 `/products/2`로 바로 열기), 웹 버전이 공짜로 생겨요.
- 새 Expo 프로젝트의 기본이 Expo Router이고 파일이 `.tsx`라서 Week 8 TypeScript가 그대로 쓰여요.
@@K Example: Files Become Screens
목표: 화면 두 개 + 스택을 **파일 하나씩** 만들며 "파일 = 화면"을 몸으로 익히기.
@@K Starter Code
- `src/app/index.tsx`: `index`는 "이 폴더의 기본 화면"이라 주소 `/`.
- `src/app/_layout.tsx`: **화면이 아니에요**. 같은 폴더의 화면들을 감싸는 틀이고, 여기서는 `<Stack />`이라 헤더와 뒤로 가기 화살표가 생겨요.
- `NavigationContainer`도, 화면 목록도 없어요. Stack이 **`_layout.tsx` 옆의 파일들을 보고** 화면을 찾아요.
@@K Step 1 - Add a Screen
`src/app/about.tsx`를 만들고 주소를 `http://localhost:8081/about`으로 바꾸면 화면이 있어요. **아무 데도 등록 안 했는데** 생긴 거예요. 파일이 곧 route.

- 헤더 제목이 파일 이름 `about` 그대로 나와요. Step 3에서 고쳐요.
- 화면 파일은 컴포넌트를 반드시 **`export default`**. 이게 Expo Router가 화면을 찾는 방법이에요.
@@K Step 2 - Link to It
`<Link href="/about">`는 웹페이지의 `<a href>`와 같아요. `href`는 가고 싶은 화면의 **경로**.

누르면 주소가 `/about`으로 바뀌고, 스택에 화면이 두 개가 되니 헤더에 **뒤로 가기 화살표**가 생겨요.
@@K Step 3 - Set the Titles
화면 옵션은 **레이아웃**에서 줘요. `<Stack.Screen name="about" options={{ title: "About Us" }} />`

- `name` = 파일 이름에서 `.tsx`를 뺀 것.
- `options`는 Week 4의 `Stack.Screen` options와 똑같아요.
- 옵션을 바꿀 화면만 적으면 돼요. `Stack.Screen`이 없는 파일도 **여전히 화면**이에요(등록이 아니라 설정이니까).
@@K Step 4 - Navigate from Code
- `Link`: 사용자가 **누르는 것**.
- `router`: **함수 안에서**(`onPress` 등) 이동할 때. `import { router } from "expo-router"`.

| expo-router | Week 4 |
| --- | --- |
| `router.push("/about")` | `navigation.push("About")` |
| `router.back()` | `navigation.goBack()` |
| `router.replace("/about")` | `navigation.replace(...)` |

`replace`는 현재 화면을 **바꿔치기**해서 뒤로 가기로 못 돌아와요. 로그인 후 화면처럼 "되돌아가면 안 되는 곳"에 써요. 시험에서 push와 replace 차이 자주 나와요.
@@K What to Show
1. 버튼과 링크 둘 다 `/about`으로 가고, Back으로 Home에 와요.
2. 주소창에 `/about`을 **직접** 쳐서 열면 스택에 화면이 하나뿐이라 화살표가 없고, Go Back을 눌러도 안 돼요. 콘솔: `The action 'GO_BACK' was not handled by any navigator`. 휴대폰에서는 바깥 링크가 앱을 그 화면으로 바로 열 때 생기는 상황이에요.
3. 해결: **`router.canGoBack()`**으로 먼저 확인하고, 없으면 `router.replace("/")`로 홈에.
4. `goBack` 함수를 `AboutScreen` 안 `return` 위에 두고 `onPress={goBack}`.
5. 없는 주소 `/nope` → **Unmatched Route**. **Sitemap** 버튼을 누르면 파일에서 자동으로 만든 전체 경로 목록이 보여요.
@@K Finished Code
`_layout.tsx`(Stack + 제목 2개), `index.tsx`(Link + router.push), `about.tsx`(canGoBack으로 안전한 뒤로 가기) 세 파일이에요. 내 코드와 비교하세요.
@@K Example: Product Shop
코스노트 Introduction to Expo Router의 Product Shop과 **같은 앱**인데, tabs 템플릿 대신 **빈 프로젝트에서** 만들어요. 그래서 템플릿이 숨겨 주던 부분까지 다 보여요. 한 Step에 Expo Router 기능 하나씩.
@@K Starter Code
- `about.tsx`는 지우고 시작.
- 상품 데이터는 **화면이 아니라서** `src/data/products.ts`(`app/` **옆**)에. `app/` 안에 두면 route가 돼 버려요.
- `interface Product { id: string; name: string; price: number; description: string }`: Week 8 TypeScript. id가 **string**인 이유는 Step 1에서 나와요.
- `@/data/products`: `@/`는 `src`를 뜻하는 별칭(alias). 파일을 더 깊은 폴더로 옮겨도 import가 안 깨져요. 이번 예제에서 파일을 두 번 옮겨서 이게 중요해요.
- FlatList와 스타일은 Week 5 그대로. 오늘은 네비게이션만 더해요.
@@K Step 1 - A Dynamic Route
**대괄호 파일 이름 = 자리표시자(placeholder)**. `products/[id].tsx` 하나가 `/products/1`, `/products/2`, ... 모두와 맞아요.

- `const { id } = useLocalSearchParams<{ id: string }>()`: 주소에서 값을 꺼내요. 파일이 `[id]`라서 이름도 `id`. **항상 문자열**이라 상품 id도 문자열로 만든 거예요.
- `<{ id: string }>`은 Week 8 제네릭 타입 표기.
- `PRODUCTS.find(p => p.id === id)`가 없으면(`/products/99`) 에러 메시지 화면. 링크 만들기 **전에** 주소창으로 먼저 테스트하는 게 교수님 순서예요.

목록 행 연결:
```tsx
<Link href={`/products/${item.id}`} asChild>
  <Pressable style={styles.card}>...</Pressable>
</Link>
```
**`asChild`**: Link가 자기 글자 링크를 그리지 않고 **자식(Pressable)에게 누르기를 넘겨요**. 카드 전체가 링크가 되고 스타일도 유지.

Week 4에서는 id가 param으로 따로 갔지만(`navigate("Details", { id })`), 여기서는 **주소의 일부**예요.

빨간 줄이 `href`에 생기는데 코드가 맞다면: Expo가 경로 목록을 타입 파일로 써서 링크를 검사하는데, 서버가 켜진 채로 route 파일을 추가/이동하면 늦게 갱신돼요. **서버 껐다 켜기**.

남은 문제: 헤더에 `products/[id]`가 그대로 보여요.
@@K Step 2 - Titles from Data
- 목록 제목은 레이아웃에서 `name="index"`로.
- 상세 제목은 **어떤 상품이냐에 따라** 달라서 레이아웃이 알 수 없어요. 그래서 화면 **안에서** `<Stack.Screen options={{ title: product.name }} />`.
- `name` 없는 `Stack.Screen` = "**지금 이 화면**"의 옵션. 아무것도 그리지 않고 옵션만 설정해요.
- Week 4에서는 `options={({ route }) => ...}` 함수로 `route.params`를 읽었지만, 여기서는 화면이 이미 product를 갖고 있으니 직접 설정.
@@K Step 3 - Tabs in a Route Group
탭에는 자기 레이아웃이 필요하니 **폴더**가 필요해요.

- `(tabs)` 폴더(괄호 포함)를 만들고 `index.tsx`를 끌어다 넣기. 괄호 = **route group**: 파일 정리와 레이아웃용, **주소에는 이름이 안 나옴**. `(tabs)/index.tsx`는 여전히 `/`.
- `(tabs)/cart.tsx`: 빈 장바구니 화면.
- `(tabs)/_layout.tsx`: `Stack` 대신 **`Tabs`**를 반환. 옆의 파일마다 탭이 돼요.
- `tabBarIcon: ({ color }) => <SymbolView name={{ ios: "bag.fill", android: "shopping_bag", web: "shopping_bag" }} tintColor={color} size={24} />`. 선택된 탭이면 `color`가 강조색. `SymbolView`(expo-symbols)는 플랫폼마다 아이콘 이름이 달라서 셋 다 줘요. Material 이름은 **밑줄**.
- 루트 `_layout.tsx`: 자식이 `(tabs)` 하나. 탭이 자기 헤더를 그리니 `<Stack.Screen name="(tabs)" options={{ headerShown: false }} />`.

확인: 탭을 바꾸면 주소가 `/`, `/cart`. `(tabs)`는 안 보여요.

문제: 상품을 누르면 상세가 **탭 바를 덮어요**. `products/[id].tsx`가 `(tabs)` **밖**이라 루트 스택에 열리기 때문. 결제 화면이라면 이게 맞지만, 상품 구경 중에는 탭이 남아야죠.
@@K Step 4 - Keep the Tab Bar with a Nested Stack
**탭 안에서** 화면을 쌓으려면 그 탭에 **자기 Stack**이 있어야 해요 = 탭을 **폴더 + `_layout.tsx`**로. Week 4의 "탭 안에 중첩된 스택"을 폴더로 쓴 거예요.

```
src/app/
├── _layout.tsx          루트 Stack
├── index.tsx            Redirect → /products
└── (tabs)/
    ├── _layout.tsx      Tabs
    ├── cart.tsx         /cart
    └── products/
        ├── _layout.tsx  Shop 탭의 Stack (anchor: "index")
        ├── index.tsx    /products
        └── [id].tsx     /products/2
```

- 목록 주소가 `/products`가 됐지만 상세는 여전히 `/products/2`라 **Link는 안 바뀜**.
- `export const unstable_settings = { anchor: "index" }`: 이 스택 **맨 아래에 항상 깔릴 화면**. 없으면 `/products/2`를 바로 열 때 목록이 밑에 없어서 뒤로 가기가 없어요.
- `(tabs)/_layout.tsx`에서 첫 탭의 `name`이 `"index"` → **`"products"`**(폴더 이름), 그리고 **`headerShown: false`**(안쪽 Stack이 헤더를 그리니까).
- `/`에 이제 아무것도 없어서 **Unmatched Route** → `src/app/index.tsx`를 **새로** 만들어 `<Redirect href="/products" />`. `_layout.tsx`에 붙여 넣지 말 것(그 파일은 루트 Stack 유지).
- `Redirect`는 그려지자마자 `router.replace`처럼 화면을 바꿔요.

확인: 상세가 밀려 들어와도 탭 바 유지. Cart 갔다 오면 Shop 탭이 **보던 위치를 기억**(탭마다 자기 스택).

참고: 강의는 Redirect를 **루트**(`src/app/index.tsx`)에 두지만, Lab 7/코스노트(tabs 템플릿)는 `(tabs)/index.tsx` + `href: null`로 둬요. 템플릿 루트 레이아웃이 `(tabs)`를 anchor로 고정해서 그래요. 내 프로젝트가 어느 쪽인지 보고 고르세요.
@@K Step 5 - A Cart Shared Across Tabs
다른 탭의 두 화면(상세, Cart)이 **같은 데이터**를 써야 해요 → Week 2 **Jotai**. Expo 프로젝트에서도 Snack과 똑같이 동작해요.

- 서버 끄고 `npm install jotai` 후 다시 시작(패키지 설치는 서버 꺼진 상태에서).
- `src/store/cart.ts`: `export const cartAtom = atom<string[]>([])`. 상태도 화면이 아니라서 `app/` 밖. 담는 건 상품 **id 목록**(같은 상품 두 번이면 두 번).
- 상세: `const setCart = useSetAtom(cartAtom)` → `setCart(prev => [...prev, product.id])`. 새 값이 옛 값에 의존하니 **updater 형태**(useState와 같은 규칙).
- Cart: `const [cart, setCart] = useAtom(cartAtom)`. `cart.map(id => PRODUCTS.find(p => p.id === id)!)`. **`!`**(non-null assertion)는 "반드시 찾아진다"고 TypeScript에 약속. cart에는 PRODUCTS에서 온 id만 들어가니까 안전해요.
- `reduce((sum, item) => sum + item.price, 0)`: 합계.
- `keyExtractor={(item, index) => `${item.id}-${index}`}`: 같은 상품이 여러 번 있을 수 있어서 id만으로는 key가 겹쳐요.
- 레이아웃도 컴포넌트라 atom을 읽을 수 있어요. `(tabs)/_layout.tsx`에서 `useAtomValue(cartAtom)` → `tabBarBadge: cart.length > 0 ? cart.length : undefined`. 0이면 `undefined`로 배지 숨김.
@@K Finished Code
파일 8개 완성본(products.ts, cart.ts, 루트 _layout, 루트 index Redirect, (tabs)/_layout, cart, products/_layout, products/index, products/[id]). 시험 전에 **폴더 트리와 각 파일의 역할**을 말로 설명할 수 있는지 확인하세요.
@@K Expo Router and React Navigation
위 "0. 한눈에 보기"의 비교표와 같은 내용이에요. 특히 이 세 줄이 객관식 단골:
- `NavigationContainer` → 필요 없음 (`_layout.tsx`가 루트)
- `route.params.id` → `useLocalSearchParams()`
- 탭 안 스택 → 탭 폴더 안의 `_layout.tsx`
@@K Expo Router Checklist
교수님 요약 9줄을 한 줄씩 한국어로:
1. 화면은 `app/`에, 데이터, atom, 공용 컴포넌트는 `app/` 밖에.
2. 화면 파일은 `export default`.
3. `index.tsx` = 폴더 기본 화면, `_layout.tsx` = 감싸는 틀(`Stack`/`Tabs`/`Slot`).
4. `[id].tsx` = 동적 경로, `useLocalSearchParams()`, 값은 문자열.
5. `(name)` 폴더 = 주소 안 바뀌는 그룹.
6. 누르는 건 `Link`(+`asChild`), 코드는 `router.push/replace/back`.
7. 고정 옵션은 레이아웃의 `Stack.Screen name="..."`, 데이터에 따른 옵션은 화면 안 `Stack.Screen`.
8. 주소창에 쳐서 확인, Unmatched Route면 파일 이름과 폴더 확인.
9. atom에서도 updater 규칙: `setCart(prev => [...prev, id])`.

@@LAB lab-7.md
@@S _doc | lab
Lab 7은 코스노트 Introduction to Expo Router의 Product Shop을 tabs 템플릿으로 따라 만들고 내 것으로 바꾸는 랩이에요. 다음 주 Firebase 랩이 이 프로젝트에서 이어지니 폴더를 지우지 마세요. 정답 코드 대신 힌트만 적었어요.
@@K _intro
Lab 7은 **Week 8 노트의 코스노트 챕터(Introduction to Expo Router)**를 그대로 따라가는 랩이에요. 강의(위 Product Shop)는 `src/app/` 빈 프로젝트였지만, 랩은 **tabs 템플릿 + 맨 위 `app/` 폴더**예요. 다음 주 Firebase 가이드가 이 구조를 전제로 하니 지난주 `shop` 프로젝트를 이어 쓰지 마세요.
@@K A Note on AI
가이드를 따라가는 랩이라 위험은 "AI가 대신 짜는 것"이 아니라 **읽지 않고 붙여 넣기**예요. 다음 주에 이 앱을 고쳐야 하니 모든 줄을 친구에게 설명할 수 있어야 해요. 막히면 내 파일 + 에러를 붙여 "왜?"를 물어보세요.
@@K Overview
상품 목록, 상세, Settings 탭, 상품을 담은 Jotai atom. 60~75분. Part 1 생성/실행, Part 2~4 가이드 따라가기, Part 5 내 것으로.
@@K Setup
- Node.js(LTS), VS Code, Expo Go.
- Expo Go를 **먼저 업데이트**(SDK 58, iOS 16.4+ / Android 7+). 휴대폰이 안 되면 브라우저(**w**)로도 전부 가능.
@@K Rules
- 파일/폴더 이름을 가이드와 **정확히** 같게(`store/productsAtom.ts`, `app/(tabs)/products/index.tsx`, `[id].tsx`). 다음 주 가이드가 경로로 파일을 가리켜요.
- 상품 목록은 **`productsAtom` 한 곳에만**. 화면이 자기 복사본을 가지면 안 돼요. 다음 주에는 atom만 Firestore에서 읽게 바뀌고 모든 화면이 따라와요(단일 진실 공급원).
- 스타일은 `StyleSheet.create`, 인라인 `style={{ }}` 금지.
@@K Submission
`app`, `store` 폴더와 `app.json`만 zip(**node_modules 제외**, `npm install`로 다시 생김). 스크린샷 3장: 상세(헤더 `Product Details` + 뒤로 화살표 + **탭 바**), Settings 탭(Part 5), VS Code 탐색기 폴더 펼친 모습. 금요일 11:59 PM. 수업 참여 + lab slip 필수.
@@K Part 1 - Create and Run the Project (1 point)
힌트
- 명령은 가이드 그대로: `npx create-expo-app@latest MyRouterApp --template tabs@sdk-58`.
- `app.json` web `"output": "server"` → `"single"` (안 하면 브라우저에서 클릭이 안 먹을 수 있음).
- **아무것도 고치기 전에** 템플릿 앱(탭 2개)이 뜨는지 먼저 확인.
- 학교 Wi-Fi: `--tunnel`(ngrok 설치 yes). 안 되면 시간 버리지 말고 **w**.

내 말로 설명해 보기: `@sdk-58`을 붙이는 이유는?
@@K Part 2 - Tabs and Settings (1 point)
힌트: Week 8 노트 "Configure Tabs", "Update the Settings Screen". `two.tsx` → `settings.tsx`로 이름을 바꾸면 `_layout.tsx`의 `name`도 바꾸기 전까지 두 번째 탭이 깨지는 게 **정상**이에요. 아이콘은 `SymbolView`(cart, gear).
@@K Part 3 - Products from a Jotai Atom (1 point)
힌트
- `npm install jotai`는 **서버를 끄고**.
- 목록은 `useAtomValue(productsAtom)`, 상세는 `useLocalSearchParams()`로 id를 받아 `find`.
- 없는 id는 `Product Not Found` (주소창에 `/product/99`로 테스트).
- Checkpoint의 두 문제(헤더가 `product/[id]`, 탭 바 사라짐)를 **눈으로 확인**만 하고 Part 4에서 고쳐요.

내 말로 설명해 보기: 상세 화면이 왜 탭 바를 덮을까? (힌트: 파일이 `(tabs)` 안에 있나?)
@@K Part 4 - Keep the Tab Bar with a Nested Stack (1 point)
힌트: Week 8 노트 "Resolving the Issues" Step 1~5.
- 상세 헤더 `Product Details` + 뒤로 화살표 → `products/_layout.tsx`의 Stack.
- 탭 바 유지 → 상세가 `(tabs)/products/` 안에.
- Unmatched Route 없음 → `(tabs)/index.tsx`에 `Redirect`.
- 세 번째 탭 버튼 없음 → `<Tabs.Screen name="index" options={{ href: null }} />`.
- 빨간 줄이 남으면 서버 재시작, 화면이 옛날 것이면 **r**.
@@K Part 5 - Make It Yours (1 point)
힌트
- 내 상품 2개를 id `'5'`, `'6'`(문자열!)으로 `productsAtom`에 추가. 다음 주 Firestore로 옮길 상품이니 마음에 드는 걸로.
- Settings: `Built by 내이름`, `Products in the shop: ` + **`useAtomValue(productsAtom).length`**. 숫자를 직접 쓰면 감점. 다른 탭이어도 **같은 atom을 같은 방법으로** 읽으면 돼요.
- `EditScreenInfo` 줄과 import 지우기.
- `productsAtom.ts` 맨 위 주석: 왜 목록, 상세, Settings 숫자가 다 같이 바뀌는지 **내 말로**. (키워드: 하나의 atom, 각 화면은 읽기만, atom이 바뀌면 구독한 컴포넌트가 다시 렌더링.)

@@TEXT
## ✅ Week 9 시험 대비 체크리스트

1. `src/app/about.tsx`의 주소? → `/about`
2. `src/app/(tabs)/cart.tsx`의 주소? → `/cart` (괄호 폴더는 주소에서 빠짐)
3. `src/app/(tabs)/products/[id].tsx`를 `/products/7`로 열었을 때 `id` 값과 타입? → `"7"`, string
4. 화면 파일에 꼭 있어야 하는 것? → `export default` 컴포넌트
5. `_layout.tsx`가 반환할 수 있는 세 가지? → `Stack`, `Tabs`, `Slot`
6. 상품 데이터 파일을 `app/` 안에 두면 안 되는 이유? → `app/` 안의 모든 파일은 route(화면)가 됨
7. `<Link asChild>`의 역할? → Link가 직접 그리지 않고 자식(Pressable)을 누르는 대상으로 사용
8. `router.push`와 `router.replace` 차이? → push는 쌓기(뒤로 가기 가능), replace는 바꿔치기(뒤로 못 감)
9. 주소를 직접 열어 Go Back이 안 될 때 해결? → `router.canGoBack()` 확인 후 아니면 `router.replace("/")`
10. 데이터에 따라 헤더 제목을 바꾸는 법? → 화면 안에서 `<Stack.Screen options={{ title: product.name }} />`
11. 탭 바를 유지한 채 상세 화면을 열려면? → 그 탭을 폴더로 만들고 안에 Stack `_layout.tsx`
12. 탭 안 Stack일 때 헤더 두 줄 방지? → 바깥 `Tabs.Screen`에 `headerShown: false`
13. `unstable_settings = { anchor: "index" }`의 의미? → 이 스택 맨 아래에 항상 index를 깔아서 바로 열어도 뒤로 가기 가능
14. 목록을 폴더로 옮긴 뒤 Unmatched Route가 뜨는 이유와 해결? → `/`에 파일이 없음, `<Redirect href="/products" />`
15. `tabBarBadge`를 숨기려면? → `undefined`
16. `SymbolView` 아이콘 이름을 세 개 주는 이유? → iOS(SF Symbols), Android/Web(Material, 밑줄 이름) 아이콘 세트가 달라서
17. Expo Go에서 프로젝트가 안 열릴 때 가장 먼저 볼 것? → SDK 버전(`@sdk-58`)과 Expo Go 업데이트

## ✍️ 손으로 써 보기

Product Shop의 폴더 트리를 **안 보고** 써 보고, 아래 세 파일을 빈 프로젝트에 직접 쳐 보세요. 다 쳤으면 위 Finished Code와 비교.

1. `src/app/(tabs)/products/_layout.tsx` (anchor 포함)
2. `src/app/(tabs)/products/[id].tsx` (useLocalSearchParams, 없는 id 처리, Stack.Screen 제목, Add to Cart)
3. `src/app/(tabs)/_layout.tsx` (Tabs 2개, headerShown false, tabBarBadge)

<details><summary>1번 정답</summary>

```tsx
import { Stack } from "expo-router";

export const unstable_settings = {
  anchor: "index",
};

export default function ProductsLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Shop" }} />
    </Stack>
  );
}
```

</details>

**보너스**: Cart 화면에 상품마다 "Remove" 버튼을 달아 보세요. 힌트: 같은 상품이 여러 번 있을 수 있으니 id가 아니라 **index**로 지워요. `setCart(prev => prev.filter((_, i) => i !== index))`.
