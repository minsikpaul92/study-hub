import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols"; // SDK 58 템플릿의 아이콘 (Material 이름은 밑줄)
import { colors } from "@/styles/common";

// Tabs.Screen 의 name 은 파일/폴더 이름과 같아야 한다 (spots 폴더, map.tsx ...)
export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary }}>
      <Tabs.Screen
        name="spots"
        options={{
          title: "Spots",
          headerShown: false, // 안쪽 spots/_layout.tsx 의 Stack 이 헤더를 그린다 (헤더 두 줄 방지)
          tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: "mappin.and.ellipse", android: "location_on", web: "location_on" }} tintColor={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{ title: "Map", tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: "map", android: "map", web: "map" }} tintColor={color} size={size} /> }}
      />
      <Tabs.Screen
        name="saved"
        options={{ title: "Saved", tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: "heart.fill", android: "favorite", web: "favorite" }} tintColor={color} size={size} /> }}
      />
      <Tabs.Screen
        name="about"
        options={{ title: "About", tabBarIcon: ({ color, size }) => <SymbolView name={{ ios: "info.circle", android: "info", web: "info" }} tintColor={color} size={size} /> }}
      />
    </Tabs>
  );
}
