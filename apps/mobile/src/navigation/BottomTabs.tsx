import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { fonts } from "../theme/typography";
import {
  AfricanWatchScreen,
  CompareScreen,
  DebateScreen,
  HomeScreen,
  MatchesScreen,
} from "../screens";

const Tab = createBottomTabNavigator();

type TabRouteName = "HomeTab" | "Matches" | "Compare" | "Debate" | "Africa";

const ICONS: Record<
  TabRouteName,
  {
    active: keyof typeof Ionicons.glyphMap;
    inactive: keyof typeof Ionicons.glyphMap;
  }
> = {
  HomeTab: { active: "home", inactive: "home-outline" },
  Matches: { active: "football", inactive: "football-outline" },
  Compare: { active: "git-compare", inactive: "git-compare-outline" },
  Debate: { active: "chatbubbles", inactive: "chatbubbles-outline" },
  Africa: { active: "earth", inactive: "earth-outline" },
};

const LABELS: Record<TabRouteName, string> = {
  HomeTab: "Home",
  Matches: "Matches",
  Compare: "Compare",
  Debate: "Debate",
  Africa: "Africa",
};

function TabIcon({
  route,
  focused,
}: {
  route: TabRouteName;
  focused: boolean;
}) {
  const icon = focused ? ICONS[route].active : ICONS[route].inactive;
  const tint = focused ? colors.green : colors.mutedDim;

  return (
    <View style={[styles.tabIconWrap, focused && styles.tabIconWrapActive]}>
      <View style={[styles.iconRail, focused && styles.iconRailActive]}>
        <Ionicons name={icon} size={20} color={tint} />
      </View>
      <Text
        numberOfLines={1}
        style={[styles.tabLabel, focused && styles.tabLabelActive]}
      >
        {LABELS[route]}
      </Text>
    </View>
  );
}

export function BottomTabs() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 10);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: [
          styles.tabBar,
          {
            bottom: bottomInset,
            height: 70,
          },
        ],
        tabBarItemStyle: styles.tabBarItem,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.mutedDim,
        tabBarIcon: ({ focused }) => (
          <TabIcon route={route.name as TabRouteName} focused={focused} />
        ),
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen name="Matches" component={MatchesScreen} />
      <Tab.Screen name="Compare" component={CompareScreen} />
      <Tab.Screen name="Debate" component={DebateScreen} />
      <Tab.Screen name="Africa" component={AfricanWatchScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: 14,
    right: 14,
    backgroundColor: "rgba(11,16,32,0.98)",
    borderColor: colors.cardBorder,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 8,
    paddingTop: 7,
    paddingBottom: 7,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 18,
    ...(Platform.OS === "android" ? { overflow: "hidden" } : null),
  },
  tabBarItem: {
    minHeight: 56,
    borderRadius: 16,
  },
  tabIconWrap: {
    width: 62,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    borderRadius: 16,
  },
  tabIconWrapActive: {
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: colors.greenBorder,
  },
  iconRail: {
    width: 30,
    height: 24,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  iconRailActive: {
    backgroundColor: "rgba(25,229,140,0.08)",
  },
  tabLabel: {
    maxWidth: 56,
    fontFamily: fonts.bodySemibold,
    fontSize: 9,
    color: colors.mutedDim,
    textAlign: "center",
  },
  tabLabelActive: {
    color: colors.text,
  },
});
