import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ExploreServicesScreen from "../screens/ExploreServicesScreen";
import HomeScreen from "../screens/HomeScreen";
import BookingStack from "./BookingStack";

export type BookingFlowSelection = {
  id: string;
  title: string;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  ExploreServices: undefined;
  BookingFlow: { selectedService?: BookingFlowSelection } | undefined;
};

type HomeStackProps = {
  onOpenLogin: () => void;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStack({ onOpenLogin }: HomeStackProps) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="HomeMain">
        {({ navigation }) => (
          <HomeScreen
            onOpenLogin={onOpenLogin}
            onOpenExploreServices={() => navigation.navigate("ExploreServices")}
            onOpenBooking={(selectedService) => navigation.navigate("BookingFlow", { selectedService })}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="ExploreServices" component={ExploreServicesScreen} />
      <Stack.Screen name="BookingFlow" component={BookingStack} />
    </Stack.Navigator>
  );
}
