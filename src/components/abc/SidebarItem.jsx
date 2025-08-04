import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';

function SidebarItem({ icon, text, isExpanded, isActive, onPress, badge }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.button,
        isActive ? styles.buttonActive : styles.buttonInactive
      ]}
    >
      <View style={styles.iconContainer}>
        {icon}
      </View>
      
      {isExpanded && (
        <View style={styles.expandedContent}>
          <Text style={[
            styles.text,
            isActive ? styles.textActive : styles.textInactive
          ]}>
            {text}
          </Text>
          {badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 4,
    borderRadius: 6,
  },
  buttonActive: {
    backgroundColor: '#2563eb', // blue-600
  },
  buttonInactive: {
    backgroundColor: 'transparent',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
    marginLeft: 12,
  },
  text: {
    fontSize: 16,
    flex: 1,
  },
  textActive: {
    color: '#ffffff',
  },
  textInactive: {
    color: '#d1d5db', // gray-300
  },
  badge: {
    backgroundColor: '#ef4444', // red-500
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default SidebarItem;