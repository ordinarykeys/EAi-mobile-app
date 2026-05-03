import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileAgentApp } from "./src/MobileAgentApp";
import { theme } from "./src/theme";

export default function App() {
  return (
    <SafeAreaProvider>
      <View style={styles.root}>
        <MobileAgentApp />
        <StatusBar style="dark" />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
});
