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


**⌨️ 직접 쳐 볼 것 (이 순서대로)**

어디 칸을 누르면 그 코드로 바로 가요. 코드 위에도 ⌨️ 표시가 있어요.

| # | 어디 | 무엇을 |
| --- | --- | --- |
| 1 | [Expo Project Setup](#practice-1) | npx create-expo-app@latest shop --template default@sdk-58 → cd shop → npm run reset-project(n) → app.json output을 single로 → npx expo start 후 w |
| 2 | [Example: Files Become Screens › Step 1 - Add a Screen](#practice-2) | src/app/about.tsx 만들고 브라우저 주소를 /about 으로 바꿔 보기 |
| 3 | [Example: Files Become Screens › Step 2 - Link to It](#practice-3) | index.tsx를 Home 화면으로 바꾸고 <Link href="/about"> 달기 |
| 4 | [Example: Files Become Screens › Step 3 - Set the Titles](#practice-4) | _layout.tsx에 <Stack.Screen name="index"/"about" options={{ title }} /> 추가 |
| 5 | [Example: Files Become Screens › Step 4 - Navigate from Code](#practice-5) | router.push("/about") 버튼과 router.back() 버튼 만들기 |
| 6 | [Example: Product Shop › Starter Code](#practice-6) | src/data/products.ts(Product interface + PRODUCTS 4개)와 목록 화면 index.tsx 만들기 |
| 7 | [Example: Product Shop › Step 1 - A Dynamic Route](#practice-7) | src/app/products/[id].tsx 만들고 useLocalSearchParams로 id 받기, 목록 행을 <Link asChild>로 감싸기 |
| 8 | [Example: Product Shop › Step 2 - Titles from Data](#practice-8) | 상세 화면 안에 <Stack.Screen options={{ title: product.name }} /> 넣기 |
| 9 | [Example: Product Shop › Step 3 - Tabs in a Route Group](#practice-9) | (tabs) 폴더 만들고 index.tsx 옮기기, cart.tsx와 Tabs _layout.tsx 만들기, 루트 _layout은 headerShown false |
| 10 | [Example: Product Shop › Step 4 - Keep the Tab Bar with a Nested Stack](#practice-10) | (tabs)/products 폴더로 index와 [id] 옮기고 Stack _layout(anchor: "index") 만들기, 루트 index.tsx에 Redirect |
| 11 | [Example: Product Shop › Step 5 - A Cart Shared Across Tabs](#practice-11) | npm install jotai, store/cart.ts의 cartAtom, Add to Cart 버튼, Cart 탭 목록과 tabBarBadge |

나머지 👀 표시는 읽고 이해만 하면 돼요. 같은 개념을 위 예제에서 이미 타이핑해요.



## 목차

- 1. 💻 인클래스 예제: Week 9.1 - Notes and Examples
- 2. 🧪 Lab: Lab 7 - Product Shop with Expo Router
- ✅ Week 9 시험 대비 체크리스트
- ✍️ 손으로 써 보기


---

## 1. 💻 인클래스 예제: Week 9.1 - Notes and Examples

<div class="sum" data-kind="type">

**🧭 먼저 한국어로** · ⌨️ Snack에서 직접 쳐 보기

교수님이 Week 9 수업에서 라이브 코딩한 순서예요. 빈 Expo 프로젝트에서 시작해 화면 두 개 → 상품 목록 → 상세(동적 경로) → 탭 → 탭 안 스택 → 장바구니(Jotai)까지 한 단계씩 쌓아요. 아래 ⌨️ 표시된 Step은 내 프로젝트에서 직접 쳐 보세요.

**이 챕터 구성**

- ⌨️ **[Expo Project Setup](#practice-1)**:  (⌨️ npx create-expo-app@latest shop --template default@sdk-58 → cd shop → npm run reset-project(n) → app.json output을 single로 → npx expo start 후 w)
- 👀 **Why Expo Router?**: Week 4 방식과 무엇이 달라지는지 설명이에요. 객관식 개념 문제로 나오기 좋아요.
- ⌨️ **Example: Files Become Screens**: 파일 하나 = 화면 하나를 직접 확인하는 첫 예제예요.
- 👀 **Example: Files Become Screens › Starter Code**: reset-project가 남겨 준 두 파일(index.tsx, _layout.tsx)을 읽어 보세요.
- ⌨️ **[Example: Files Become Screens › Step 1 - Add a Screen](#practice-2)**:  (⌨️ src/app/about.tsx 만들고 브라우저 주소를 /about 으로 바꿔 보기)
- ⌨️ **[Example: Files Become Screens › Step 2 - Link to It](#practice-3)**:  (⌨️ index.tsx를 Home 화면으로 바꾸고 <Link href="/about"> 달기)
- ⌨️ **[Example: Files Become Screens › Step 3 - Set the Titles](#practice-4)**:  (⌨️ _layout.tsx에 <Stack.Screen name="index"/"about" options={{ title }} /> 추가)
- ⌨️ **[Example: Files Become Screens › Step 4 - Navigate from Code](#practice-5)**:  (⌨️ router.push("/about") 버튼과 router.back() 버튼 만들기)
- 👀 **Example: Files Become Screens › What to Show**: 주소를 직접 열면 뒤로 가기가 안 되는 상황과 canGoBack 해결법이에요.
- 👀 **Example: Files Become Screens › Finished Code**: 첫 예제 완성본이에요.
- ⌨️ **Example: Product Shop**: 상품 목록, 상세, 탭, 장바구니까지 Expo Router 기능을 하나씩 더하는 메인 예제예요.
- ⌨️ **[Example: Product Shop › Starter Code](#practice-6)**:  (⌨️ src/data/products.ts(Product interface + PRODUCTS 4개)와 목록 화면 index.tsx 만들기)
- ⌨️ **[Example: Product Shop › Step 1 - A Dynamic Route](#practice-7)**:  (⌨️ src/app/products/[id].tsx 만들고 useLocalSearchParams로 id 받기, 목록 행을 <Link asChild>로 감싸기)
- ⌨️ **[Example: Product Shop › Step 2 - Titles from Data](#practice-8)**:  (⌨️ 상세 화면 안에 <Stack.Screen options={{ title: product.name }} /> 넣기)
- ⌨️ **[Example: Product Shop › Step 3 - Tabs in a Route Group](#practice-9)**:  (⌨️ (tabs) 폴더 만들고 index.tsx 옮기기, cart.tsx와 Tabs _layout.tsx 만들기, 루트 _layout은 headerShown false)
- ⌨️ **[Example: Product Shop › Step 4 - Keep the Tab Bar with a Nested Stack](#practice-10)**:  (⌨️ (tabs)/products 폴더로 index와 [id] 옮기고 Stack _layout(anchor: "index") 만들기, 루트 index.tsx에 Redirect)
- ⌨️ **[Example: Product Shop › Step 5 - A Cart Shared Across Tabs](#practice-11)**:  (⌨️ npm install jotai, store/cart.ts의 cartAtom, Add to Cart 버튼, Cart 탭 목록과 tabBarBadge)
- 👀 **Example: Product Shop › Finished Code**: Product Shop 완성본이에요. 막히면 파일 하나씩 비교하세요.
- 👀 **Expo Router and React Navigation**: Week 4와 1:1 비교표예요. 시험 직전에 꼭 보세요.
- 👀 **Expo Router Checklist**: 교수님 요약이에요.

</div>

> 원문 출처: github.com/nick-romanidis/web530-2267-nsa  week-09.1-notes.md

<div class="pt" id="practice-1"></div>

### 💻 Expo Project Setup

This week we leave Snack. Expo Router builds the navigation from a folder of screen files, and Snack only runs a single `App.js`, so these examples need a real Expo project on your computer. Your React Native code does not change: the same components, hooks and styles, in files you edit in VS Code.

- Before class: install Node.js (LTS), VS Code and the Expo Go app on your phone. The [Setup Tools & Dev Environment](https://seneca-ictoer.github.io/WEB530/Z-Guides/tool-dev-setup) guide has the steps.
- In VS Code, open an empty folder, open a terminal (**Terminal**, **New Terminal**) and create the project. This takes a minute or two.

```bash
npx create-expo-app@latest shop --template default@sdk-58
cd shop
npm run reset-project
```

- `default@sdk-58` picks the default template on Expo SDK 58, the version the Expo Go app in the App Store and Google Play runs. Expo Go only opens projects made for its own SDK version, so the two have to match.
- `reset-project` clears out the template's demo screens and leaves an empty `src/app/` folder with two files. It asks whether to move the demo files to `/example`: answer **n** to delete them. We will write every screen ourselves.
- Open `app.json`, find the `"web"` section and change `"output": "server"` to `"output": "single"`. With `server`, the browser preview draws each page on your computer first, and opening an address like `/products/2` directly shows a red **Hydration failed** warning. `single` is the plain browser app and is fine for everything this week. It changes nothing on phones.
- Start the development server and leave it running.

```bash
npx expo start
```

- Press **w** to open the app in the browser. Most of this week's demos happen there, because the browser has an address bar and Expo Router gives every screen an address.
- To run it on your phone, scan the QR code in the terminal: with the Expo Go app on Android, with the Camera app on iOS. On the college Wi-Fi, stop the server (**Ctrl+C**) and start it with `npx expo start --tunnel` instead. If it asks to install `@expo/ngrok`, say yes.
- Save a file and the app reloads, like Snack. Press **r** in the terminal to reload by hand.
- Update Expo Go from the App Store or Google Play before class. SDK 58 needs iOS 16.4 or later (iPhone 8 and newer) or Android 7 or later. If your phone cannot run it, use the browser (**w**): every example this week works there.

**🇰🇷 한글 해설**

이번 주부터 Snack을 떠나요. Snack은 `App.js` **한 파일**만 돌리는데, Expo Router는 **폴더 안의 여러 파일**로 네비게이션을 만들기 때문이에요. 코드(컴포넌트, hook, 스타일)는 그대로고 **편집 장소만 VS Code**로 바뀌어요.

명령 세 줄의 뜻:
1. `npx create-expo-app@latest shop --template default@sdk-58`: `shop` 폴더에 기본 템플릿, **SDK 58**. Expo Go 앱이 SDK 58이라 버전이 맞아야 열려요.
2. `cd shop`: 그 폴더로 이동.
3. `npm run reset-project`: 템플릿 데모 화면을 지우고 `src/app/`에 파일 2개만 남겨요. "example로 옮길까?"에 **n**(지우기).

그리고 꼭 할 것: `app.json`의 `"web"` 안 `"output": "server"` → **`"single"`**. `server`는 페이지를 컴퓨터에서 먼저 그려서(server rendering) `/products/2`를 바로 열면 **Hydration failed** 빨간 경고가 떠요. 휴대폰에는 영향 없어요.

실행: `npx expo start` → **w**(브라우저). 브라우저에는 **주소창**이 있어서 "화면마다 주소가 있다"를 직접 확인하기 좋아요. 학교 Wi-Fi에서 휴대폰은 `npx expo start --tunnel`. 저장하면 자동 새로고침, 수동은 **r**.

### 💻 Why Expo Router?

- In Week 4 we built navigation in code: a `NavigationContainer`, `createNativeStackNavigator()`, a `Stack.Screen` for every screen, and `navigation.navigate("Details", { id })` to move between them. Every new screen meant editing the navigator too.
- Expo Router replaces that setup with folders. **Every file in the `app` folder is a screen, and its path is its address**: `src/app/about.tsx` is the screen `/about`. Add a file and the screen exists.
- Expo Router looks for `app` either at the top of the project or inside `src`. This template uses `src/app/`, and keeps the rest of your code (data, state, components) elsewhere in `src/`. The Docusaurus guide uses the tabs template, which has `app/` at the top. Same rules, different folder.
- It is built on React Navigation. Stacks, tabs, headers, back buttons and `options` all work the way you learned in Week 4. Only the setup changes.
- Every screen having an address means links, deep links (opening the app straight to `/products/2` from a web page or notification) and the web version come for free.
- New Expo projects use Expo Router by default, and the files are `.tsx`, so everything from Week 8 applies.

**🇰🇷 한글 해설**

- Week 4: `NavigationContainer` + `createNativeStackNavigator()` + 화면마다 `Stack.Screen` 등록 + `navigation.navigate("Details", { id })`. 화면이 하나 늘 때마다 **navigator도 고쳐야** 했어요.
- Expo Router: **`app` 폴더의 파일 하나 = 화면 하나, 파일 경로 = 주소**. `src/app/about.tsx` → `/about`. 파일을 만들면 끝.
- `app` 폴더는 프로젝트 맨 위(`app/`, 코스노트와 랩의 tabs 템플릿) 또는 `src/app/`(강의의 default 템플릿) 둘 다 돼요. 규칙은 같아요.
- 내부는 **React Navigation 위에** 만들어져서 Stack, Tabs, 헤더, 뒤로 가기, `options`는 Week 4에서 배운 그대로예요. 바뀐 건 **설정 방법**뿐.
- 모든 화면에 주소가 있으니 링크, **딥 링크**(웹페이지나 알림에서 앱의 `/products/2`로 바로 열기), 웹 버전이 공짜로 생겨요.
- 새 Expo 프로젝트의 기본이 Expo Router이고 파일이 `.tsx`라서 Week 8 TypeScript가 그대로 쓰여요.

### 💻 Example: Files Become Screens

- Two screens and a stack, built one file at a time. Do this in the project you just created.

**🇰🇷 한글 해설**

목표: 화면 두 개 + 스택을 **파일 하나씩** 만들며 "파일 = 화면"을 몸으로 익히기.

#### 💻 Starter Code

- `reset-project` left these two files in `src/app/`. Run the app (press **w**) and you see the one screen.
- `src/app/index.tsx` is the first screen. `index` means "the default screen of this folder", so it is the address `/`.

```tsx
import { Text, View, StyleSheet } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Edit src/app/index.tsx to edit this screen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
```

▶ **[Snack에서 바로 실행하기](https://snack.expo.dev/?name=WEB530%20W9%20Example%3A%20Files%20Become%20Screens%20-%20Starter%20Code&platform=web&sdkVersion=54.0.0&code=import%20%7B%20Text%2C%20View%2C%20StyleSheet%20%7D%20from%20%22react-native%22%3B%0A%0Aexport%20default%20function%20Index%28%29%20%7B%0A%20%20return%20%28%0A%20%20%20%20%3CView%20style%3D%7Bstyles.container%7D%3E%0A%20%20%20%20%20%20%3CText%3EEdit%20src%2Fapp%2Findex.tsx%20to%20edit%20this%20screen.%3C%2FText%3E%0A%20%20%20%20%3C%2FView%3E%0A%20%20%29%3B%0A%7D%0A%0Aconst%20styles%20%3D%20StyleSheet.create%28%7B%0A%20%20container%3A%20%7B%0A%20%20%20%20flex%3A%201%2C%0A%20%20%20%20alignItems%3A%20%22center%22%2C%0A%20%20%20%20justifyContent%3A%20%22center%22%2C%0A%20%20%7D%2C%0A%7D%29%3B%0A)** (SDK 54, 필요한 패키지 자동 포함) <button class="snack-embed" type="button">👀 여기서 결과 보기</button>

- `src/app/_layout.tsx` is not a screen. It wraps every screen in its folder, and here it puts them in a stack, so you get a header and a back arrow.

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
```

- There is no `NavigationContainer` and no list of screens. The stack finds its screens by looking at the files next to `_layout.tsx`.

**🇰🇷 한글 해설**

- `src/app/index.tsx`: `index`는 "이 폴더의 기본 화면"이라 주소 `/`.
- `src/app/_layout.tsx`: **화면이 아니에요**. 같은 폴더의 화면들을 감싸는 틀이고, 여기서는 `<Stack />`이라 헤더와 뒤로 가기 화살표가 생겨요.
- `NavigationContainer`도, 화면 목록도 없어요. Stack이 **`_layout.tsx` 옆의 파일들을 보고** 화면을 찾아요.

#### 💻 Step 1 - Add a Screen

- In VS Code, right-click the `app` folder inside `src`, choose **New File** and name it `about.tsx`. Paste this into it.


<p class="typeit" id="practice-2">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/app/about.tsx 만들고 브라우저 주소를 /about 으로 바꿔 보기</p>

```tsx
import { StyleSheet, Text, View } from "react-native";

export default function AboutScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>About</Text>
      <Text>This screen is the file src/app/about.tsx.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { fontSize: 28, fontWeight: "700" },
});
```

▶ **[Snack에서 바로 실행하기](https://snack.expo.dev/?name=WEB530%20W9%20Example%3A%20Files%20Become%20Screens%20-%20Step%201%20-%20Add%20a%20Scr&platform=web&sdkVersion=54.0.0&code=import%20%7B%20StyleSheet%2C%20Text%2C%20View%20%7D%20from%20%22react-native%22%3B%0A%0Aexport%20default%20function%20AboutScreen%28%29%20%7B%0A%20%20return%20%28%0A%20%20%20%20%3CView%20style%3D%7Bstyles.container%7D%3E%0A%20%20%20%20%20%20%3CText%20style%3D%7Bstyles.title%7D%3EAbout%3C%2FText%3E%0A%20%20%20%20%20%20%3CText%3EThis%20screen%20is%20the%20file%20src%2Fapp%2Fabout.tsx.%3C%2FText%3E%0A%20%20%20%20%3C%2FView%3E%0A%20%20%29%3B%0A%7D%0A%0Aconst%20styles%20%3D%20StyleSheet.create%28%7B%0A%20%20container%3A%20%7B%20flex%3A%201%2C%20alignItems%3A%20%22center%22%2C%20justifyContent%3A%20%22center%22%2C%20gap%3A%2016%20%7D%2C%0A%20%20title%3A%20%7B%20fontSize%3A%2028%2C%20fontWeight%3A%20%22700%22%20%7D%2C%0A%7D%29%3B%0A)** (SDK 54, 필요한 패키지 자동 포함) <button class="snack-embed" type="button">👀 여기서 결과 보기</button>

- In the browser, change the address to `http://localhost:8081/about`. The screen is there. You did not register it anywhere: the file is the route.
- The header says `about`, the file name. We fix that in Step 3.
- A screen file must `export default` its component. That is how Expo Router finds it.

**🇰🇷 한글 해설**

`src/app/about.tsx`를 만들고 주소를 `http://localhost:8081/about`으로 바꾸면 화면이 있어요. **아무 데도 등록 안 했는데** 생긴 거예요. 파일이 곧 route.

- 헤더 제목이 파일 이름 `about` 그대로 나와요. Step 3에서 고쳐요.
- 화면 파일은 컴포넌트를 반드시 **`export default`**. 이게 Expo Router가 화면을 찾는 방법이에요.

#### 💻 Step 2 - Link to It

- Replace `src/app/index.tsx` with a Home screen that links to About.


<p class="typeit" id="practice-3">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: index.tsx를 Home 화면으로 바꾸고 &lt;Link href=&quot;/about&quot;&gt; 달기</p>

```tsx
import { StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Link href="/about" style={styles.link}>
        About (Link)
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  link: { fontSize: 18, color: "#007AFF" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- Click the link. The address changes to `/about` and the header gets a back arrow, because the stack now has two screens in it.
- `Link` works like an `<a href>` on a web page. `href` is the path of the screen you want.

**🇰🇷 한글 해설**

`<Link href="/about">`는 웹페이지의 `<a href>`와 같아요. `href`는 가고 싶은 화면의 **경로**.

누르면 주소가 `/about`으로 바뀌고, 스택에 화면이 두 개가 되니 헤더에 **뒤로 가기 화살표**가 생겨요.

#### 💻 Step 3 - Set the Titles

- Screen options go in the layout. Replace `src/app/_layout.tsx`:


<p class="typeit" id="practice-4">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: _layout.tsx에 &lt;Stack.Screen name=&quot;index&quot;/&quot;about&quot; options={{ title }} /&gt; 추가</p>

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Home" }} />
      <Stack.Screen name="about" options={{ title: "About Us" }} />
    </Stack>
  );
}
```

- `name` is the file name without `.tsx`. `options` are the same options you used on `Stack.Screen` in Week 4.
- You only need a `Stack.Screen` for screens whose options you want to change. A file without one is still a screen.

**🇰🇷 한글 해설**

화면 옵션은 **레이아웃**에서 줘요. `<Stack.Screen name="about" options={{ title: "About Us" }} />`

- `name` = 파일 이름에서 `.tsx`를 뺀 것.
- `options`는 Week 4의 `Stack.Screen` options와 똑같아요.
- 옵션을 바꿀 화면만 적으면 돼요. `Stack.Screen`이 없는 파일도 **여전히 화면**이에요(등록이 아니라 설정이니까).

#### 💻 Step 4 - Navigate from Code

- `Link` is for something the user taps. To navigate from inside a function, such as an `onPress`, use `router`.
- In `src/app/index.tsx`, add `Button` to the `react-native` import and `router` to the `expo-router` import, then add a button under the link.


<p class="typeit" id="practice-5">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: router.push(&quot;/about&quot;) 버튼과 router.back() 버튼 만들기</p>

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
import { Link, router } from "expo-router";
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<Button title="About (router.push)" onPress={() => router.push("/about")} />
```

- In `src/app/about.tsx`, add a Go Back button the same way.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<Button title="Go Back" onPress={() => router.back()} />
```

- `router.push("/about")` is Week 4's `navigation.push("About")` with a path instead of a screen name. `router.back()` is `navigation.goBack()`.
- `router.replace("/about")` swaps the current screen instead of adding one, so Back skips it. You will see it after a login screen: once you are in, Back should not return to the login.

**🇰🇷 한글 해설**

- `Link`: 사용자가 **누르는 것**.
- `router`: **함수 안에서**(`onPress` 등) 이동할 때. `import { router } from "expo-router"`.

| expo-router | Week 4 |
| --- | --- |
| `router.push("/about")` | `navigation.push("About")` |
| `router.back()` | `navigation.goBack()` |
| `router.replace("/about")` | `navigation.replace(...)` |

`replace`는 현재 화면을 **바꿔치기**해서 뒤로 가기로 못 돌아와요. 로그인 후 화면처럼 "되돌아가면 안 되는 곳"에 써요. 시험에서 push와 replace 차이 자주 나와요.

#### 💻 What to Show

1. Click the button and the link. Both reach `/about`, and Back returns to Home.
2. Now open `http://localhost:8081/about` directly (type it in the address bar and press Enter). There is no back arrow, because the stack only has this one screen. Press **Go Back**: nothing happens, and the browser console says `The action 'GO_BACK' was not handled by any navigator`. On a phone this happens when a link from outside opens the app straight to a screen.
3. Fix it by checking first. `router.canGoBack()` is true when there is a screen to go back to.

```tsx
function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace("/");
  }
}
```

4. Put the function inside `AboutScreen`, above the `return`, and change the button to `onPress={goBack}`. Open `/about` directly again: Go Back now takes you Home.
5. Change the address to `/nope`. Expo Router shows **Unmatched Route** for a path with no file. Click **Sitemap** on that page: it lists every route in the app, generated from your files.

**🇰🇷 한글 해설**

1. 버튼과 링크 둘 다 `/about`으로 가고, Back으로 Home에 와요.
2. 주소창에 `/about`을 **직접** 쳐서 열면 스택에 화면이 하나뿐이라 화살표가 없고, Go Back을 눌러도 안 돼요. 콘솔: `The action 'GO_BACK' was not handled by any navigator`. 휴대폰에서는 바깥 링크가 앱을 그 화면으로 바로 열 때 생기는 상황이에요.
3. 해결: **`router.canGoBack()`**으로 먼저 확인하고, 없으면 `router.replace("/")`로 홈에.
4. `goBack` 함수를 `AboutScreen` 안 `return` 위에 두고 `onPress={goBack}`.
5. 없는 주소 `/nope` → **Unmatched Route**. **Sitemap** 버튼을 누르면 파일에서 자동으로 만든 전체 경로 목록이 보여요.

#### 💻 Finished Code

- Compare with these if something does not work.
- `src/app/_layout.tsx`

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Home" }} />
      <Stack.Screen name="about" options={{ title: "About Us" }} />
    </Stack>
  );
}
```

- `src/app/index.tsx`

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
import { Link, router } from "expo-router";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Link href="/about" style={styles.link}>
        About (Link)
      </Link>
      <Button title="About (router.push)" onPress={() => router.push("/about")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  link: { fontSize: 18, color: "#007AFF" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/about.tsx`

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

export default function AboutScreen() {
  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>About</Text>
      <Text>This screen is the file src/app/about.tsx.</Text>
      <Button title="Go Back" onPress={goBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  title: { fontSize: 28, fontWeight: "700" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

**🇰🇷 한글 해설**

`_layout.tsx`(Stack + 제목 2개), `index.tsx`(Link + router.push), `about.tsx`(canGoBack으로 안전한 뒤로 가기) 세 파일이에요. 내 코드와 비교하세요.

### 💻 Example: Product Shop

- A small shop: a product list, a details screen for each product, a tab bar, and a cart. Each step adds one Expo Router feature. It is the same app as the [Introduction to Expo Router](https://seneca-ictoer.github.io/WEB530/H-Expo/expo-router) page, built from an empty project instead of the tabs template.

**🇰🇷 한글 해설**

코스노트 Introduction to Expo Router의 Product Shop과 **같은 앱**인데, tabs 템플릿 대신 **빈 프로젝트에서** 만들어요. 그래서 템플릿이 숨겨 주던 부분까지 다 보여요. 한 Step에 Expo Router 기능 하나씩.

#### 💻 Starter Code

- Keep working in the same project. Delete `src/app/about.tsx`.
- The product data is not a screen, so it goes in `src/`, **next to** `app/`, not inside it. Anything in `src/app/` becomes a route. In `src`, create a folder `data` and a file `src/data/products.ts`.


<p class="typeit" id="practice-6">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/data/products.ts(Product interface + PRODUCTS 4개)와 목록 화면 index.tsx 만들기</p>

```ts
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Wireless Headphones",
    price: 299.99,
    description: "Noise cancelling, with a 30-hour battery.",
  },
  {
    id: "2",
    name: "Mechanical Keyboard",
    price: 129.99,
    description: "Tactile switches and a detachable USB-C cable.",
  },
  {
    id: "3",
    name: "Ergonomic Mouse",
    price: 79.99,
    description: "Shaped to keep your wrist straight on long days.",
  },
  {
    id: "4",
    name: "4K Monitor",
    price: 449.99,
    description: "27 inches, with a stand that tilts and swivels.",
  },
];
```

- Replace `src/app/_layout.tsx` with a plain stack again.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
```

- Replace `src/app/index.tsx` with the product list. The rows do nothing yet.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { PRODUCTS } from "@/data/products";

export default function ShopScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={PRODUCTS}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Pressable style={styles.card}>
          <View style={styles.info}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          </View>
          <Text style={styles.arrow}>View</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600" },
  price: { fontSize: 14, color: "#007AFF", marginTop: 4 },
  arrow: { color: "#8e8e93", fontWeight: "600" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `@/data/products` means "`data/products` inside `src`". The template sets up `@/` so an import still works after you move a file into a deeper folder, which we are about to do twice.
- The list and its styles are Week 5 material. Today we only add navigation.

**🇰🇷 한글 해설**

- `about.tsx`는 지우고 시작.
- 상품 데이터는 **화면이 아니라서** `src/data/products.ts`(`app/` **옆**)에. `app/` 안에 두면 route가 돼 버려요.
- `interface Product { id: string; name: string; price: number; description: string }`: Week 8 TypeScript. id가 **string**인 이유는 Step 1에서 나와요.
- `@/data/products`: `@/`는 `src`를 뜻하는 별칭(alias). 파일을 더 깊은 폴더로 옮겨도 import가 안 깨져요. 이번 예제에서 파일을 두 번 옮겨서 이게 중요해요.
- FlatList와 스타일은 Week 5 그대로. 오늘은 네비게이션만 더해요.

#### 💻 Step 1 - A Dynamic Route

- One details screen has to show any product. A file name in square brackets is a placeholder: `[id].tsx` matches `/products/1`, `/products/2` and anything else in that spot.
- In `src/app`, create a folder `products`, and in it a file `[id].tsx` (with the brackets).


<p class="typeit" id="practice-7">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: src/app/products/[id].tsx 만들고 useLocalSearchParams로 id 받기, 목록 행을 &lt;Link asChild&gt;로 감싸기</p>

```tsx
import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { PRODUCTS } from "@/data/products";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>No product with id {id}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sku}>Product {product.id}</Text>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      <Text style={styles.description}>{product.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  sku: { fontSize: 12, color: "#8e8e93", fontWeight: "700", marginBottom: 8 },
  name: { fontSize: 24, fontWeight: "700", marginBottom: 6 },
  price: { fontSize: 20, color: "#007AFF", marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 22 },
  error: { fontSize: 18, color: "#ff3b30" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `useLocalSearchParams()` returns the values from the address. The file is `[id].tsx`, so the value is called `id`. It is always a string, which is why the products use string ids.
- The `<{ id: string }>` is the Week 8 type annotation, telling TypeScript what is in the params.
- Try it before writing any link: change the address to `/products/2`, then `/products/99`. One file, every product, and a message for an id that does not exist.
- Now make the rows link there. In `src/app/index.tsx`, import `Link` and wrap the `Pressable` in it.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Link } from "expo-router";
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
renderItem={({ item }) => (
  <Link href={`/products/${item.id}`} asChild>
    <Pressable style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
      </View>
      <Text style={styles.arrow}>View</Text>
    </Pressable>
  </Link>
)}
```

- `asChild` tells `Link` not to draw its own text link, but to hand the press to its child. The whole card becomes the link and keeps its styles.
- In Week 4 the id travelled as a param: `navigation.navigate("Details", { id })`. Here it is part of the address.
- If VS Code puts a red squiggle under the `href` even though the code is right, the app is fine and the editor is out of date. Expo writes the list of routes into a type file so TypeScript can check every link, and the list falls behind when you add, move or rename route files while `npx expo start` is running. Stop the server (**Ctrl+C**) and start it again, and the squiggle goes away. Expect this any time you add, move or rename a file in `src/app/`.
- Tap a product. The details work, but the header says `products/[id]`.

**🇰🇷 한글 해설**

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

#### 💻 Step 2 - Titles from Data

- Give the list a title in `src/app/_layout.tsx`.


<p class="typeit" id="practice-8">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: 상세 화면 안에 &lt;Stack.Screen options={{ title: product.name }} /&gt; 넣기</p>

```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Shop" }} />
    </Stack>
  );
}
```

- The details title depends on which product is showing, so the layout cannot know it. A screen can set its own options by rendering a `Stack.Screen` inside itself. In `src/app/products/[id].tsx`, import `Stack` and add the line at the top of the details view.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Stack, useLocalSearchParams } from "expo-router";
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<View style={styles.container}>
  <Stack.Screen options={{ title: product.name }} />
  <Text style={styles.sku}>Product {product.id}</Text>
```

- `Stack.Screen` without a `name` means "this screen". It draws nothing. It only sets the options. In Week 4 an `options` function read `route.params` to build a title. Here the screen already has the product, so it sets the title itself.

**🇰🇷 한글 해설**

- 목록 제목은 레이아웃에서 `name="index"`로.
- 상세 제목은 **어떤 상품이냐에 따라** 달라서 레이아웃이 알 수 없어요. 그래서 화면 **안에서** `<Stack.Screen options={{ title: product.name }} />`.
- `name` 없는 `Stack.Screen` = "**지금 이 화면**"의 옵션. 아무것도 그리지 않고 옵션만 설정해요.
- Week 4에서는 `options={({ route }) => ...}` 함수로 `route.params`를 읽었지만, 여기서는 화면이 이미 product를 갖고 있으니 직접 설정.

#### 💻 Step 3 - Tabs in a Route Group

- Add a Cart tab next to the shop. Tabs need a layout of their own, so they need a folder.
- In `src/app`, create a folder named `(tabs)`, with the parentheses. Drag `src/app/index.tsx` into it.
- Parentheses make a **route group**: the folder organizes files and gets its own layout, but its name is left out of the address. `src/app/(tabs)/index.tsx` is still `/`.
- In `src/app/(tabs)`, create `cart.tsx`.


<p class="typeit" id="practice-9">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: (tabs) 폴더 만들고 index.tsx 옮기기, cart.tsx와 Tabs _layout.tsx 만들기, 루트 _layout은 headerShown false</p>

```tsx
import { StyleSheet, Text, View } from "react-native";

export default function CartScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.empty}>Your cart is empty.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { fontSize: 16, color: "#8e8e93" },
});
```

▶ **[Snack에서 바로 실행하기](https://snack.expo.dev/?name=WEB530%20W9%20Example%3A%20Product%20Shop%20-%20Step%203%20-%20Tabs%20in%20a%20Route%20G&platform=web&sdkVersion=54.0.0&code=import%20%7B%20StyleSheet%2C%20Text%2C%20View%20%7D%20from%20%22react-native%22%3B%0A%0Aexport%20default%20function%20CartScreen%28%29%20%7B%0A%20%20return%20%28%0A%20%20%20%20%3CView%20style%3D%7Bstyles.container%7D%3E%0A%20%20%20%20%20%20%3CText%20style%3D%7Bstyles.empty%7D%3EYour%20cart%20is%20empty.%3C%2FText%3E%0A%20%20%20%20%3C%2FView%3E%0A%20%20%29%3B%0A%7D%0A%0Aconst%20styles%20%3D%20StyleSheet.create%28%7B%0A%20%20container%3A%20%7B%20flex%3A%201%2C%20alignItems%3A%20%22center%22%2C%20justifyContent%3A%20%22center%22%20%7D%2C%0A%20%20empty%3A%20%7B%20fontSize%3A%2016%2C%20color%3A%20%22%238e8e93%22%20%7D%2C%0A%7D%29%3B%0A)** (SDK 54, 필요한 패키지 자동 포함) <button class="snack-embed" type="button">👀 여기서 결과 보기</button>

- In `src/app/(tabs)`, create `_layout.tsx`. This layout returns `Tabs` instead of `Stack`, and every file next to it becomes a tab.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: "Shop",
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: "bag.fill", android: "shopping_bag", web: "shopping_bag" }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: "cart.fill", android: "shopping_cart", web: "shopping_cart" }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  );
}
```

- `tabBarIcon` draws each tab's icon. It receives the tab's current `color`, which is highlighted when the tab is selected.
- `SymbolView` (from `expo-symbols`, already in the project) shows each platform's own icons, so it takes one name per platform: an SF Symbol for iOS, and a Material Symbols name for Android and the web. Material names use underscores: `shopping_bag`, `shopping_cart`.
- The root layout now has one child, the `(tabs)` group. Replace `src/app/_layout.tsx`. The tabs draw their own header, so hide the stack's to avoid two.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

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

- Switch tabs and watch the address: `/` and `/cart`. No `(tabs)` in either.
- Tap a product. The details screen still works, but it covers the tab bar: `src/app/products/[id].tsx` is outside `(tabs)`, so it opens in the root stack, on top of the tabs. Sometimes that is what you want (a checkout screen, say). For browsing, the tab bar should stay.

**🇰🇷 한글 해설**

탭에는 자기 레이아웃이 필요하니 **폴더**가 필요해요.

- `(tabs)` 폴더(괄호 포함)를 만들고 `index.tsx`를 끌어다 넣기. 괄호 = **route group**: 파일 정리와 레이아웃용, **주소에는 이름이 안 나옴**. `(tabs)/index.tsx`는 여전히 `/`.
- `(tabs)/cart.tsx`: 빈 장바구니 화면.
- `(tabs)/_layout.tsx`: `Stack` 대신 **`Tabs`**를 반환. 옆의 파일마다 탭이 돼요.
- `tabBarIcon: ({ color }) => <SymbolView name={{ ios: "bag.fill", android: "shopping_bag", web: "shopping_bag" }} tintColor={color} size={24} />`. 선택된 탭이면 `color`가 강조색. `SymbolView`(expo-symbols)는 플랫폼마다 아이콘 이름이 달라서 셋 다 줘요. Material 이름은 **밑줄**.
- 루트 `_layout.tsx`: 자식이 `(tabs)` 하나. 탭이 자기 헤더를 그리니 `<Stack.Screen name="(tabs)" options={{ headerShown: false }} />`.

확인: 탭을 바꾸면 주소가 `/`, `/cart`. `(tabs)`는 안 보여요.

문제: 상품을 누르면 상세가 **탭 바를 덮어요**. `products/[id].tsx`가 `(tabs)` **밖**이라 루트 스택에 열리기 때문. 결제 화면이라면 이게 맞지만, 상품 구경 중에는 탭이 남아야죠.

#### 💻 Step 4 - Keep the Tab Bar with a Nested Stack

- To push a screen **inside** a tab, the tab needs its own stack, so the shop tab becomes a folder with its own `_layout.tsx`. This is the Week 4 pattern of a stack nested in a tab, written as folders.
- In `src/app/(tabs)`, create a folder `products`. Drag `src/app/(tabs)/index.tsx` and `src/app/products/[id].tsx` into it, then delete the empty `src/app/products` folder. You should now have:


<p class="typeit" id="practice-10">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: (tabs)/products 폴더로 index와 [id] 옮기고 Stack _layout(anchor: &quot;index&quot;) 만들기, 루트 index.tsx에 Redirect</p>

```jsx
src/app/
├── _layout.tsx
└── (tabs)/
    ├── _layout.tsx
    ├── cart.tsx
    └── products/
        ├── index.tsx
        └── [id].tsx
```

- The list is now `src/app/(tabs)/products/index.tsx`, the address `/products`. The details are still `/products/2`, so the `Link` in the list does not change.
- In `src/app/(tabs)/products`, create `_layout.tsx` with the shop tab's stack.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Stack } from "expo-router";

// Opening /products/2 directly still puts the list underneath, so Back works.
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

- `anchor` names the screen that should always sit at the bottom of this stack. Without it, opening `/products/2` directly shows the details with no list underneath and no back arrow.
- In `src/app/(tabs)/_layout.tsx`, the first tab is now the `products` folder, not the `index` file. Change its `name` and hide the tab's header, because the stack inside draws one.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<Tabs.Screen
  name="products"
  options={{
    title: "Shop",
    headerShown: false,
    tabBarIcon: ({ color }) => (
      <SymbolView
        name={{ ios: "bag.fill", android: "shopping_bag", web: "shopping_bag" }}
        tintColor={color}
        size={24}
      />
    ),
  }}
/>
```

- Nothing lives at `/` any more, so opening the app would show Unmatched Route. Create a **new file** named `index.tsx` directly in `src/app`, next to `_layout.tsx`, that sends the user to the shop. Do not paste this into `_layout.tsx`: that file keeps the root `Stack` from Step 3.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/products" />;
}
```

- `Redirect` replaces the current screen with another, like `router.replace`, as soon as it renders.
- Tap a product: the details slide in and the tab bar stays. Switch to Cart and back: the shop tab remembers where you were, because each tab keeps its own stack.
- If a red squiggle appears under a correct `href` after these moves, restart the server (see the tip in Step 1).

**🇰🇷 한글 해설**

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

#### 💻 Step 5 - A Cart Shared Across Tabs

- If there is time: put products in the cart from the details screen and show them in the Cart tab. Two screens in different tabs need the same data, which is the Week 2 job for Jotai. Atoms work in an Expo project exactly as they did in Snack.
- Stop the server, install Jotai, and start it again.

```bash
npm install jotai
npx expo start
```

- State is not a screen either, so it goes in `src/`, next to `app/`. Create a folder `store` in `src` and a file `src/store/cart.ts`.


<p class="typeit" id="practice-11">⌨️ <b>이 코드는 Snack에서 직접 쳐 보세요</b>: npm install jotai, store/cart.ts의 cartAtom, Add to Cart 버튼, Cart 탭 목록과 tabBarBadge</p>

```ts
import { atom } from "jotai";

// The ids of the products in the cart. Adding the same product twice adds it twice.
export const cartAtom = atom<string[]>([]);
```

- In `src/app/(tabs)/products/[id].tsx`, add an **Add to Cart** button. First, change the `react-native` import on the first line so it includes `Button`:


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
```

- Then add these three imports under the existing ones:


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { useSetAtom } from "jotai";
import { PRODUCTS } from "@/data/products";
import { cartAtom } from "@/store/cart";
```

- Inside `ProductScreen`, add the atom setter under the line that finds the product:


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
const product = PRODUCTS.find((p) => p.id === id);
const setCart = useSetAtom(cartAtom);
```

- And add the button under the description:


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
<Text style={styles.description}>{product.description}</Text>
<Button title="Add to Cart" onPress={() => setCart((prev) => [...prev, product.id])} />
```

- The new cart depends on the old one, so it uses the updater form, the same rule as `useState`.
- Replace `src/app/(tabs)/cart.tsx` with a screen that reads the atom.


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { useAtom } from "jotai";
import { PRODUCTS } from "@/data/products";
import { cartAtom } from "@/store/cart";

export default function CartScreen() {
  const [cart, setCart] = useAtom(cartAtom);

  const items = cart.map((id) => PRODUCTS.find((p) => p.id === id)!);
  const total = items.reduce((sum, item) => sum + item.price, 0);

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Your cart is empty.</Text>
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.name}>{item.name}</Text>
          <Text>${item.price.toFixed(2)}</Text>
        </View>
      )}
      ListFooterComponent={
        <View style={styles.footer}>
          <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
          <Button title="Empty Cart" onPress={() => setCart([])} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { fontSize: 16, color: "#8e8e93" },
  list: { padding: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  name: { fontWeight: "600" },
  footer: { marginTop: 16, gap: 12 },
  total: { fontSize: 18, fontWeight: "700" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- The `!` after `find(...)` tells TypeScript the product will be found. The cart only ever holds ids that came from `PRODUCTS`.
- Layouts are components too, so they can read atoms. Show the cart count on the Cart tab. In `src/app/(tabs)/_layout.tsx`:


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
import { useAtomValue } from "jotai";
import { cartAtom } from "@/store/cart";
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
export default function TabsLayout() {
  const cart = useAtomValue(cartAtom);
```


<p class="typeit sm">⌨️ 이 부분도 직접 쳐 보세요</p>

```tsx
title: "Cart",
tabBarBadge: cart.length > 0 ? cart.length : undefined,
```

- Add the same product twice and a different one once. The badge says 3, the Cart tab lists all three with the total, and **Empty Cart** clears the list and the badge.

**🇰🇷 한글 해설**

다른 탭의 두 화면(상세, Cart)이 **같은 데이터**를 써야 해요 → Week 2 **Jotai**. Expo 프로젝트에서도 Snack과 똑같이 동작해요.

- 서버 끄고 `npm install jotai` 후 다시 시작(패키지 설치는 서버 꺼진 상태에서).
- `src/store/cart.ts`: `export const cartAtom = atom<string[]>([])`. 상태도 화면이 아니라서 `app/` 밖. 담는 건 상품 **id 목록**(같은 상품 두 번이면 두 번).
- 상세: `const setCart = useSetAtom(cartAtom)` → `setCart(prev => [...prev, product.id])`. 새 값이 옛 값에 의존하니 **updater 형태**(useState와 같은 규칙).
- Cart: `const [cart, setCart] = useAtom(cartAtom)`. `cart.map(id => PRODUCTS.find(p => p.id === id)!)`. **`!`**(non-null assertion)는 "반드시 찾아진다"고 TypeScript에 약속. cart에는 PRODUCTS에서 온 id만 들어가니까 안전해요.
- `reduce((sum, item) => sum + item.price, 0)`: 합계.
- `keyExtractor={(item, index) => `${item.id}-${index}`}`: 같은 상품이 여러 번 있을 수 있어서 id만으로는 key가 겹쳐요.
- 레이아웃도 컴포넌트라 atom을 읽을 수 있어요. `(tabs)/_layout.tsx`에서 `useAtomValue(cartAtom)` → `tabBarBadge: cart.length > 0 ? cart.length : undefined`. 0이면 `undefined`로 배지 숨김.

#### 💻 Finished Code

- Compare with these if something does not work.
- `src/data/products.ts`

```ts
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Wireless Headphones",
    price: 299.99,
    description: "Noise cancelling, with a 30-hour battery.",
  },
  {
    id: "2",
    name: "Mechanical Keyboard",
    price: 129.99,
    description: "Tactile switches and a detachable USB-C cable.",
  },
  {
    id: "3",
    name: "Ergonomic Mouse",
    price: 79.99,
    description: "Shaped to keep your wrist straight on long days.",
  },
  {
    id: "4",
    name: "4K Monitor",
    price: 449.99,
    description: "27 inches, with a stand that tilts and swivels.",
  },
];
```

- `src/store/cart.ts`

```ts
import { atom } from "jotai";

// The ids of the products in the cart. Adding the same product twice adds it twice.
export const cartAtom = atom<string[]>([]);
```

- `src/app/_layout.tsx`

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

- `src/app/index.tsx`

```tsx
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/products" />;
}
```

- `src/app/(tabs)/_layout.tsx`

```tsx
import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useAtomValue } from "jotai";
import { cartAtom } from "@/store/cart";

export default function TabsLayout() {
  const cart = useAtomValue(cartAtom);

  return (
    <Tabs>
      <Tabs.Screen
        name="products"
        options={{
          title: "Shop",
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: "bag.fill", android: "shopping_bag", web: "shopping_bag" }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarBadge: cart.length > 0 ? cart.length : undefined,
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: "cart.fill", android: "shopping_cart", web: "shopping_cart" }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  );
}
```

- `src/app/(tabs)/cart.tsx`

```tsx
import { Button, FlatList, StyleSheet, Text, View } from "react-native";
import { useAtom } from "jotai";
import { PRODUCTS } from "@/data/products";
import { cartAtom } from "@/store/cart";

export default function CartScreen() {
  const [cart, setCart] = useAtom(cartAtom);

  const items = cart.map((id) => PRODUCTS.find((p) => p.id === id)!);
  const total = items.reduce((sum, item) => sum + item.price, 0);

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Your cart is empty.</Text>
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.name}>{item.name}</Text>
          <Text>${item.price.toFixed(2)}</Text>
        </View>
      )}
      ListFooterComponent={
        <View style={styles.footer}>
          <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
          <Button title="Empty Cart" onPress={() => setCart([])} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { fontSize: 16, color: "#8e8e93" },
  list: { padding: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  name: { fontWeight: "600" },
  footer: { marginTop: 16, gap: 12 },
  total: { fontSize: 18, fontWeight: "700" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/(tabs)/products/_layout.tsx`

```tsx
import { Stack } from "expo-router";

// Opening /products/2 directly still puts the list underneath, so Back works.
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

- `src/app/(tabs)/products/index.tsx`

```tsx
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { PRODUCTS } from "@/data/products";

export default function ShopScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={PRODUCTS}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <Link href={`/products/${item.id}`} asChild>
          <Pressable style={styles.card}>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            </View>
            <Text style={styles.arrow}>View</Text>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600" },
  price: { fontSize: 14, color: "#007AFF", marginTop: 4 },
  arrow: { color: "#8e8e93", fontWeight: "600" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

- `src/app/(tabs)/products/[id].tsx`

```tsx
import { Button, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { useSetAtom } from "jotai";
import { PRODUCTS } from "@/data/products";
import { cartAtom } from "@/store/cart";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = PRODUCTS.find((p) => p.id === id);
  const setCart = useSetAtom(cartAtom);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>No product with id {id}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: product.name }} />
      <Text style={styles.sku}>Product {product.id}</Text>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>${product.price.toFixed(2)}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <Button title="Add to Cart" onPress={() => setCart((prev) => [...prev, product.id])} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  sku: { fontSize: 12, color: "#8e8e93", fontWeight: "700", marginBottom: 8 },
  name: { fontSize: 24, fontWeight: "700", marginBottom: 6 },
  price: { fontSize: 20, color: "#007AFF", marginBottom: 16 },
  description: { fontSize: 16, lineHeight: 22, marginBottom: 24 },
  error: { fontSize: 18, color: "#ff3b30" },
});
```

▶ 이 코드는 다른 파일(또는 Expo Router의 app 폴더 구조)이 필요해서 Snack 한 파일로는 실행되지 않아요. VS Code 로컬 Expo 프로젝트에서 해당 파일에 붙여 넣어 실행하세요.

**🇰🇷 한글 해설**

파일 8개 완성본(products.ts, cart.ts, 루트 _layout, 루트 index Redirect, (tabs)/_layout, cart, products/_layout, products/index, products/[id]). 시험 전에 **폴더 트리와 각 파일의 역할**을 말로 설명할 수 있는지 확인하세요.

### 💻 Expo Router and React Navigation

| Week 4 (React Navigation)                        | Expo Router                                          |
| :----------------------------------------------- | :--------------------------------------------------- |
| `NavigationContainer` around the app             | Not needed. `src/app/_layout.tsx` is the root            |
| `createNativeStackNavigator()` and `Stack.Navigator` | A `_layout.tsx` that returns `<Stack />`         |
| `<Stack.Screen name="Details" component={...} />` | A file: `src/app/details.tsx`                           |
| `navigation.navigate("Details", { id })`          | `` router.push(`/products/${id}`) `` or `<Link href=...>` |
| `route.params.id`                                 | `useLocalSearchParams()`                            |
| `navigation.goBack()`                             | `router.back()`                                     |
| `options={({ route }) => ({ title: ... })}`      | `<Stack.Screen options={{ title }} />` inside the screen |
| A stack nested in a tab                           | A folder with its own `_layout.tsx` inside the tabs folder |

**🇰🇷 한글 해설**

위 "0. 한눈에 보기"의 비교표와 같은 내용이에요. 특히 이 세 줄이 객관식 단골:
- `NavigationContainer` → 필요 없음 (`_layout.tsx`가 루트)
- `route.params.id` → `useLocalSearchParams()`
- 탭 안 스택 → 탭 폴더 안의 `_layout.tsx`

### 💻 Expo Router Checklist

- Screens go in `src/app/`. Everything else (data, atoms, shared components) goes elsewhere in `src/`, or it becomes a route.
- Every screen file needs `export default`.
- `index.tsx` is the default screen of its folder. `_layout.tsx` wraps the screens in its folder and returns `Stack`, `Tabs` or `Slot`.
- `[id].tsx` is a dynamic route. Read the value with `useLocalSearchParams()`, and remember it is a string.
- `(name)` folders group screens under one layout without changing the address.
- Use `Link` for things the user taps (`asChild` to make a `Pressable` the link) and `router.push`, `router.replace` and `router.back` from code.
- Set static options in the layout's `Stack.Screen name="..."`, and data-driven ones with a `Stack.Screen` inside the screen.
- Check a route in the browser by typing its address. If an address shows Unmatched Route, check the file name and folder.
- Keep the Week 2 updater rule in atoms too: `setCart((prev) => [...prev, id])`.

**🇰🇷 한글 해설**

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


---

## 2. 🧪 Lab: Lab 7 - Product Shop with Expo Router

<div class="sum" data-kind="lab">

**🧭 먼저 한국어로** · 🧪 혼자 풀어 보기

Lab 7은 코스노트 Introduction to Expo Router의 Product Shop을 tabs 템플릿으로 따라 만들고 내 것으로 바꾸는 랩이에요. 다음 주 Firebase 랩이 이 프로젝트에서 이어지니 폴더를 지우지 마세요. 정답 코드 대신 힌트만 적었어요.

**이 챕터 구성**

- ⏭️ **A Note on AI**: 가이드를 따라가는 랩이라 위험은 "AI가 대신 짜는 것"이 아니라 읽지 않고 붙여 넣기예요.
- 👀 **Overview**: 상품 목록, 상세, Settings 탭, 상품을 담은 Jotai atom.
- 👀 **Setup**: Node.js(LTS), VS Code, Expo Go.
- 🧪 **Rules**: 파일/폴더 이름을 가이드와 정확히 같게(`store/productsAtom.ts`, `app/(tabs)/products/index.tsx`, `[id].tsx`).
- ⏭️ **Submission**: `app`, `store` 폴더와 `app.json`만 zip(node_modules 제외, `npm install`로 다시 생김).
- 🧪 **Part 1 - Create and Run the Project (1 point)**: 명령은 가이드 그대로: `npx create-expo-app@latest MyRouterApp --template tabs@sdk-58`.
- 🧪 **Part 2 - Tabs and Settings (1 point)**: 힌트: Week 8 노트 "Configure Tabs", "Update the Settings Screen".
- 🧪 **Part 3 - Products from a Jotai Atom (1 point)**: `npm install jotai`는 서버를 끄고.
- 🧪 **Part 4 - Keep the Tab Bar with a Nested Stack (1 point)**: 힌트: Week 8 노트 "Resolving the Issues" Step 1~5.
- 🧪 **Part 5 - Make It Yours (1 point)**: 내 상품 2개를 id `'5'`, `'6'`(문자열!)으로 `productsAtom`에 추가.

</div>

> 원문 출처: github.com/nick-romanidis/web530-2267-nsa  lab-7.md

**🇰🇷 들어가기 전에**

Lab 7은 **Week 8 노트의 코스노트 챕터(Introduction to Expo Router)**를 그대로 따라가는 랩이에요. 강의(위 Product Shop)는 `src/app/` 빈 프로젝트였지만, 랩은 **tabs 템플릿 + 맨 위 `app/` 폴더**예요. 다음 주 Firebase 가이드가 이 구조를 전제로 하니 지난주 `shop` 프로젝트를 이어 쓰지 마세요.

### 🧪 A Note on AI

AI assistants are welcome in this course, but use them to get unstuck, not to do the work. Most of this lab follows a guide, so the risk is not that AI writes your code. The risk is pasting every block without reading it and ending up with an app you cannot explain. Read each block before you paste it, and when something breaks, paste **your** file and the error and ask why, rather than asking for a fixed file. Never keep code you could not explain line by line to a classmate. Next week you change this app, and you can only change code you understand.

**🇰🇷 한글 해설**

가이드를 따라가는 랩이라 위험은 "AI가 대신 짜는 것"이 아니라 **읽지 않고 붙여 넣기**예요. 다음 주에 이 앱을 고쳐야 하니 모든 줄을 친구에게 설명할 수 있어야 해요. 막히면 내 파일 + 에러를 붙여 "왜?"를 물어보세요.

### 🧪 Overview

You build the **Product Shop** from the [Introduction to Expo Router](https://seneca-ictoer.github.io/WEB530/H-Expo/expo-router) page in the course notes: a product list, a details screen for each product, a Settings tab, and a Jotai atom that holds the products. Plan for about 60 to 75 minutes.

- Part 1 creates the project and runs it.
- Parts 2 to 4 follow the guide, section by section.
- Part 5 makes the shop yours.

**Keep this project.** Next week's lab starts from this exact project and moves the product list into a Firebase database. Do not delete the folder, and bring it to class next week on the computer you use in class.

Last week in class you built a similar shop from an empty project, with a `src/app/` folder. This lab is a **new project from the tabs template**, with the `app/` folder at the top of the project, because that is the project next week's Firebase guide expects. Do not continue last week's `shop` project.

**🇰🇷 한글 해설**

상품 목록, 상세, Settings 탭, 상품을 담은 Jotai atom. 60~75분. Part 1 생성/실행, Part 2~4 가이드 따라가기, Part 5 내 것으로.

### 🧪 Setup

- You need Node.js (LTS), VS Code, and the Expo Go app on your phone, as last week. The [Setup Tools & Dev Environment](https://seneca-ictoer.github.io/WEB530/Z-Guides/tool-dev-setup) guide has the steps.
- Update Expo Go from the App Store or Google Play before you start. The project uses Expo SDK 58, and Expo Go only opens projects made for its own SDK version. SDK 58 needs iOS 16.4 or later (iPhone 8 and newer) or Android 7 or later.
- If your phone cannot run it, use the browser preview (press **w**). Every part of this lab works there.

**🇰🇷 한글 해설**

- Node.js(LTS), VS Code, Expo Go.
- Expo Go를 **먼저 업데이트**(SDK 58, iOS 16.4+ / Android 7+). 휴대폰이 안 되면 브라우저(**w**)로도 전부 가능.

### 🧪 Rules

- Use the file and folder names from the guide exactly: `store/productsAtom.ts`, `app/(tabs)/products/index.tsx`, `app/(tabs)/products/[id].tsx`, and so on. Next week's guide tells you which file to open by its path.
- The product list lives in **one** place: `productsAtom`. No screen keeps its own copy of the products. Next week only the atom changes where the products come from, and every screen that reads it follows.
- Styles go in each file's `StyleSheet.create`, as in the guide. No inline `style={{ ... }}` objects.

**🇰🇷 한글 해설**

- 파일/폴더 이름을 가이드와 **정확히** 같게(`store/productsAtom.ts`, `app/(tabs)/products/index.tsx`, `[id].tsx`). 다음 주 가이드가 경로로 파일을 가리켜요.
- 상품 목록은 **`productsAtom` 한 곳에만**. 화면이 자기 복사본을 가지면 안 돼요. 다음 주에는 atom만 Firestore에서 읽게 바뀌고 모든 화면이 따라와요(단일 진실 공급원).
- 스타일은 `StyleSheet.create`, 인라인 `style={{ }}` 금지.

### 🧪 Submission

- Submit to the `Lab 7` assessment in Blackboard:
  1. A zip of your code. In File Explorer (or Finder), open your project folder, select the `app` folder, the `store` folder and `app.json`, and compress them into one zip. Do **not** zip `node_modules`: it is hundreds of megabytes, and `npm install` rebuilds it.
  2. Three screenshots, from your phone or the browser:
     - A product's details screen, showing the header `Product Details` with a back arrow **and** the tab bar at the bottom.
     - The Settings tab from Part 5.
     - VS Code's Explorer with the `app`, `app/(tabs)`, `app/(tabs)/products` and `store` folders expanded.
- The lab is due Friday at 11:59 PM.
- Only students who participate in class and hand in a lab slip can receive marks for this lab, even though it is due after class. If you miss the class, you still need to complete the app before next week's lab, because that lab builds on it.

**🇰🇷 한글 해설**

`app`, `store` 폴더와 `app.json`만 zip(**node_modules 제외**, `npm install`로 다시 생김). 스크린샷 3장: 상세(헤더 `Product Details` + 뒤로 화살표 + **탭 바**), Settings 탭(Part 5), VS Code 탐색기 폴더 펼친 모습. 금요일 11:59 PM. 수업 참여 + lab slip 필수.

### 🧪 Part 1 - Create and Run the Project (1 point)

Follow **Setting Up Expo Router** and **Running Your New App** in the guide.

- Create the project with the tabs template, exactly as the guide shows: `npx create-expo-app@latest MyRouterApp --template tabs@sdk-58`. You may use another name than `MyRouterApp`.
- Open `app.json`, find the `"web"` section and change `"output": "server"` to `"output": "single"`. Without this, the browser preview can show a page that ignores every click.
- Start the server and open the template's app on your phone or in the browser before you change anything. You should see the template's starter app with two tabs.

Hint: On the college Wi-Fi your phone usually needs `npx expo start --tunnel`. If it asks to install `@expo/ngrok`, say yes. If the tunnel will not start after a couple of tries, do not lose the class to it: press **w** and work in the browser.

**🇰🇷 한글 해설**

힌트
- 명령은 가이드 그대로: `npx create-expo-app@latest MyRouterApp --template tabs@sdk-58`.
- `app.json` web `"output": "server"` → `"single"` (안 하면 브라우저에서 클릭이 안 먹을 수 있음).
- **아무것도 고치기 전에** 템플릿 앱(탭 2개)이 뜨는지 먼저 확인.
- 학교 Wi-Fi: `--tunnel`(ngrok 설치 yes). 안 되면 시간 버리지 말고 **w**.

내 말로 설명해 보기: `@sdk-58`을 붙이는 이유는?

### 🧪 Part 2 - Tabs and Settings (1 point)

Follow **Configure Tabs** and **Update the Settings Screen**.

- The tabs read **Products** (cart icon) and **Settings** (gear icon).
- The Settings tab shows the title `Settings`.

Hint: Renaming `two.tsx` to `settings.tsx` breaks the second tab until `_layout.tsx` uses the new name. That is expected, and the guide fixes it in the next steps.

**🇰🇷 한글 해설**

힌트: Week 8 노트 "Configure Tabs", "Update the Settings Screen". `two.tsx` → `settings.tsx`로 이름을 바꾸면 `_layout.tsx`의 `name`도 바꾸기 전까지 두 번째 탭이 깨지는 게 **정상**이에요. 아이콘은 `SymbolView`(cart, gear).

### 🧪 Part 3 - Products from a Jotai Atom (1 point)

Follow **Install Jotai and Configure a Product List**, **Update Tab One - Make it the Product Shop** and **Create the Dynamic Product Details Screen**.

- The Products tab lists the four products from `productsAtom`, with their prices.
- Tapping a product opens its details: name, price and description.
- An id that does not exist shows `Product Not Found` instead of crashing. Test it in the browser by changing the address to `/product/99`.

Stop the server before `npm install jotai` and start it again afterwards.

At the **Checkpoint**, notice the two problems the guide describes: the header says `product/[id]`, and the tab bar disappears on the details screen. You fix both in Part 4.

**🇰🇷 한글 해설**

힌트
- `npm install jotai`는 **서버를 끄고**.
- 목록은 `useAtomValue(productsAtom)`, 상세는 `useLocalSearchParams()`로 id를 받아 `find`.
- 없는 id는 `Product Not Found` (주소창에 `/product/99`로 테스트).
- Checkpoint의 두 문제(헤더가 `product/[id]`, 탭 바 사라짐)를 **눈으로 확인**만 하고 Part 4에서 고쳐요.

내 말로 설명해 보기: 상세 화면이 왜 탭 바를 덮을까? (힌트: 파일이 `(tabs)` 안에 있나?)

### 🧪 Part 4 - Keep the Tab Bar with a Nested Stack (1 point)

Follow **Resolving the Issues: Building a Tab-Nested Stack**, Steps 1 to 5.

- The details screen's header reads `Product Details`, with a back arrow that returns to the list.
- The tab bar stays visible on the details screen.
- The app opens on the product list, not on an **Unmatched Route** screen.
- There is no third tab button for the redirect file.
- Your `app/` folder matches the finished tree at the end of Step 5.

Hint: Moving files while the server is running can leave a red squiggle under a correct `href`. Stop the server (**Ctrl+C**) and start it again. If the app itself shows an old screen, press **r** to reload.

**🇰🇷 한글 해설**

힌트: Week 8 노트 "Resolving the Issues" Step 1~5.
- 상세 헤더 `Product Details` + 뒤로 화살표 → `products/_layout.tsx`의 Stack.
- 탭 바 유지 → 상세가 `(tabs)/products/` 안에.
- Unmatched Route 없음 → `(tabs)/index.tsx`에 `Redirect`.
- 세 번째 탭 버튼 없음 → `<Tabs.Screen name="index" options={{ href: null }} />`.
- 빨간 줄이 남으면 서버 재시작, 화면이 옛날 것이면 **r**.

### 🧪 Part 5 - Make It Yours (1 point)

- Add **two products of your own** to `productsAtom`, with ids `'5'` and `'6'` and your own name, price and description. They appear in the list and their details screens work. Next week the product list moves out of this file and into a Firebase database, so pick products you would like to see there.
- Replace the template text on the Settings screen. Under the `Settings` title, show:
  - `Built by` and your name.
  - `Products in the shop:` and the number of products, read from `productsAtom` with `useAtomValue`. With your two products added, it reads `Products in the shop: 6`. Do not type the number: it must come from the atom.
- Remove the `EditScreenInfo` line and its import from `settings.tsx`, so the screen shows only your content.
- At the top of `store/productsAtom.ts`, add a comment explaining, in your own words, why the Products list, the details screen and the Settings count all update when you add a product here, even though none of them has its own copy of the list.

Hint: Settings is in a different tab from the product list, but it reads the same atom in the same way the list does. The count needs one hook call and `.length`.

**🇰🇷 한글 해설**

힌트
- 내 상품 2개를 id `'5'`, `'6'`(문자열!)으로 `productsAtom`에 추가. 다음 주 Firestore로 옮길 상품이니 마음에 드는 걸로.
- Settings: `Built by 내이름`, `Products in the shop: ` + **`useAtomValue(productsAtom).length`**. 숫자를 직접 쓰면 감점. 다른 탭이어도 **같은 atom을 같은 방법으로** 읽으면 돼요.
- `EditScreenInfo` 줄과 import 지우기.
- `productsAtom.ts` 맨 위 주석: 왜 목록, 상세, Settings 숫자가 다 같이 바뀌는지 **내 말로**. (키워드: 하나의 atom, 각 화면은 읽기만, atom이 바뀌면 구독한 컴포넌트가 다시 렌더링.)


---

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
