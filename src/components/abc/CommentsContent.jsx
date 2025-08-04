import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

function CommentsContent() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent Comments</Text>
      <Text style={styles.subtitle}>View comments and updates on issues.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5, // For Android shadow
    padding: 24,
    margin: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#000000',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
});

export default CommentsContent;