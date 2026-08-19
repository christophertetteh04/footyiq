import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";

export type RootStackParamList = {
  Tabs: undefined;
  MatchInsight: { matchId: string };
  Profile: undefined;
};

export type RootNav = NativeStackNavigationProp<RootStackParamList>;
export type MatchInsightRoute = RouteProp<RootStackParamList, "MatchInsight">;
