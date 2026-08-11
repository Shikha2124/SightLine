import React from 'react';
import { View, Text, StyleSheet, FlatList, Image } from 'react-native';
import { useInspection } from '../services/inspectionService.js';

export function EvidenceGallery() {
  const { evidence } = useInspection();

  return (
    <FlatList
      data={evidence}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image source={{ uri: item.thumbnail }} style={styles.image} />
          <View style={styles.meta}> 
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.severity}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No evidence captured yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  row: { justifyContent: 'space-between', marginBottom: 12 },
  card: { width: '48%', backgroundColor: '#111827', borderRadius: 18, overflow: 'hidden', borderColor: '#1f2937', borderWidth: 1 },
  image: { width: '100%', aspectRatio: 1.2 },
  meta: { padding: 10 },
  title: { color: '#e2e8f0', fontWeight: '700', fontSize: 13 },
  subtitle: { color: '#94a3b8', fontSize: 11, marginTop: 4 },
  empty: { color: '#cbd5e1', textAlign: 'center', marginTop: 20 }
});
