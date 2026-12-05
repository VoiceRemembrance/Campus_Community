import React from "react";
import { Tabs } from "expo-router";
import { House, Users, CalendarDays, Search, UserRound } from "lucide-react-native";
import { colors } from "../../../theme/colors";

export default function StudentTabs() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.navy,
      tabBarInactiveTintColor: "#8994A5",
      tabBarStyle: { height: 66, paddingTop: 8, paddingBottom: 8, borderTopColor: "#E8ECF2", backgroundColor: "#FFFFFF" },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
    }}>
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: ({ color, size }) => <House color={color} size={size}/> }}/>
      <Tabs.Screen name="clubs" options={{ title: "Clubs", tabBarIcon: ({ color, size }) => <Users color={color} size={size}/> }}/>
      <Tabs.Screen name="events" options={{ title: "Events", tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size}/> }}/>
      <Tabs.Screen name="search" options={{ title: "Search", tabBarIcon: ({ color, size }) => <Search color={color} size={size}/> }}/>
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <UserRound color={color} size={size}/> }}/>
      <Tabs.Screen name="announcements" options={{ href: null }}/>
      <Tabs.Screen name="resources" options={{ href: null }}/>
      <Tabs.Screen name="discussions" options={{ href: null }}/>
      <Tabs.Screen name="bookmarks" options={{ href: null }}/>
    </Tabs>
  );
}
