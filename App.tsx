import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import HomeScreen from './screens/homeScreen';
import { useState } from 'react';
import SettingsScreen from './screens/SettingsScreen';

export default function App() {
  const [screen, setScreen] = useState<"home" | "settings">("home");

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <StatusBar
          style="dark"
        />

        {/* Navigation */}
        <View style={styles.navigation}>
          <TouchableOpacity
            onPress={() => setScreen("home")}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.navText,
                screen === "home" && styles.activeNav,
              ]}
            >
              Home
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setScreen("settings")}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.navText,
                screen === "settings" && styles.activeNav,
              ]}
            >
              Settings ⚙️
            </Text>
          </TouchableOpacity>
        </View>

        {/* Screen Content */}
        <View style={styles.content}>
          {screen === "home" ? (
            <HomeScreen />
          ) : (
            <SettingsScreen />
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    padding: 16,
  },
  content: {
    flex: 1,
    width: '100%',
  },
  navText: {
    fontSize: 16,
  },
  activeNav: {
    fontWeight: 'bold',
    color: '#007AFF',
  },
});
