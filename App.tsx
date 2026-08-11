import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { InspectionProvider } from './src/services/inspectionService';
import { HomeScreen } from './src/screens/HomeScreen';

export default function App() {
  return (
    <InspectionProvider>
      <SafeAreaView style={styles.safeArea}>
        <HomeScreen />
      </SafeAreaView>
    </InspectionProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#020617' }
});
