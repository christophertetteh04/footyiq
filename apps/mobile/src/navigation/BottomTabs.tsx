import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { fonts } from "../theme/typography";
import { HomeScreen } from "../screens/HomeScreen";
import { MatchesScreen } from "../screens/MatchesScreen";
import { CompareScreen } from "../screens/CompareScreen";
import { DebateScreen } from "../screens/DebateScreen";
import { AfricanWatchScreen } from "../screens/AfricanWatchScreen";

const Tab = createBottomTabNavigator();

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  HomeTab: "home",
  Matches: "trophy",
  Compare: "people",
  Debate: "chatbubbles",
  Africa: "globe",
};

const LABELS: Record<string, string> = {
  HomeTab: "Home",
  Matches: "Matches",
  Compare: "Compare",
  Debate: "Debate",
  Africa: "Africa",
};

function TabIcon({ route, focused }: { route: string; focused: boolean }) {
  return (
    <View style={styles.tabIconWrap}>
      <Ionicons name={ICONS[route]} size={19} color={focused ? colors.amber : colors.muted} />
      <Text style={[styles.tabLabel, { color: focused ? colors.amber : colors.muted }]}>{LABELS[route]}</Text>
    </View>
  );
}

export function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ focused }) => <TabIcon route={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: "Home" }} />
      {/* Note: tabBarIcon reads route.name, so relabeled screens still need the ICONS map key to match */}
      <Tab.Screen name="Matches" component={MatchesScreen} />
      <Tab.Screen name="Compare" component={CompareScreen} />
      <Tab.Screen name="Debate" component={DebateScreen} />
      <Tab.Screen name="Africa" component={AfricanWatchScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "rgba(14,22,19,0.95)",
    borderTopColor: colors.cardBorder,
    borderTopWidth: 1,
    height: 78,
    paddingTop: 10,
  },
  tabIconWrap: { alignItems: "center", gap: 4 },
  tabLabel: { fontFamily: fonts.bodyMedium, fontSize: 9 },
});
