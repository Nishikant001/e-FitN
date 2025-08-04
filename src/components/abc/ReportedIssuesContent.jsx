import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import IssueItem from './IssueItem';

function ReportedIssuesContent() {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Issues Reported By Me</Text>
        <Text style={styles.subtitle}>Track the status of issues you've reported in the system.</Text>
        <View style={styles.issuesContainer}>
          <IssueItem 
            title="Image upload feature not working correctly"
            id="ISS-1184"
            status="Open"
            priority="Medium"
            assignee="Sarah Williams"
            created="3 days ago"
          />
          <IssueItem
            title="Notification emails not being sent" 
            id="ISS-1176"
            status="In Progress"
            priority="High"
            assignee="Mike Brown"
            created="4 days ago"
          />
        </View>
      </View>
    );
  }

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    padding: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#000',
  },
  subtitle: {
    color: '#666',
    marginBottom: 16,
  },
  issuesContainer: {
    gap: 16,
  },
});

export default ReportedIssuesContent;