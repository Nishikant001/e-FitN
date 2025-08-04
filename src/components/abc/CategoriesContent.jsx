import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

function CategoriesContent() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Issue Categories</Text>
      <Text style={styles.description}>Manage and view issues by category.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 24,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    // Shadow for Android
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#000000',
  },
  description: {
    fontSize: 16,
    color: '#6b7280',
  },
});

export default CategoriesContent;