import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Dimensions,
  Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// You'll need to install react-native-vector-icons or expo-vector-icons
import Icon from 'react-native-vector-icons/Feather';

// Import your content components (you'll need to convert these too)
import DashboardContent from './DashboardContent';
import MyIssuesContent from './MyIssuesContent';
import ReportedIssuesContent from './ReportedIssuesContent';
import CategoriesContent from './CategoriesContent';
import CommentsContent from './CommentsContent';

const { width, height } = Dimensions.get('window');

// SidebarItem Component
const SidebarItem = ({ icon, text, isExpanded, isActive, onClick, badge }) => {
  return (
    <TouchableOpacity
      style={[
        styles.sidebarItem,
        isActive && styles.sidebarItemActive
      ]}
      onPress={onClick}
    >
      <View style={styles.sidebarItemContent}>
        <Icon name={icon} size={20} color={isActive ? '#3B82F6' : '#9CA3AF'} />
        {isExpanded && (
          <Text style={[
            styles.sidebarItemText,
            isActive && styles.sidebarItemTextActive
          ]}>
            {text}
          </Text>
        )}
        {badge && isExpanded && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default function CustomerDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigation = useNavigation();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              navigation.navigate('Login'); // Adjust route name as needed
            } catch (error) {
              console.error('Error clearing storage:', error);
            }
          },
        },
      ]
    );
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard';
      case 'my-issues':
        return 'My Issues';
      case 'reported-issues':
        return 'Reported Issues';
      case 'categories':
        return 'Categories';
      case 'comments':
        return 'Comments';
      default:
        return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardContent />;
      case 'my-issues':
        return <MyIssuesContent />;
      case 'reported-issues':
        return <ReportedIssuesContent />;
      case 'categories':
        return <CategoriesContent />;
      case 'comments':
        return <CommentsContent />;
      default:
        return <DashboardContent />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1F2937" />
      
      <View style={styles.mainContainer}>
        {/* Sidebar */}
        <View style={[
          styles.sidebar,
          { width: isSidebarOpen ? 250 : 60 }
        ]}>
          {/* Sidebar Header */}
          <View style={styles.sidebarHeader}>
            {isSidebarOpen && (
              <Text style={styles.sidebarTitle}>Issue Tracker</Text>
            )}
            <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>
              <Icon 
                name={isSidebarOpen ? 'x' : 'menu'} 
                size={20} 
                color="#FFFFFF" 
              />
            </TouchableOpacity>
          </View>

          {/* Sidebar Content */}
          <ScrollView style={styles.sidebarContent}>
            {isSidebarOpen && (
              <Text style={styles.sidebarSectionTitle}>MAIN MENU</Text>
            )}
            
            <SidebarItem
              icon="home"
              text="Dashboard"
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
            />
            
            <SidebarItem
              icon="clipboard"
              text="My Issues"
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'my-issues'}
              onClick={() => setActiveTab('my-issues')}
              badge="4"
            />
            
            {/* Commented out sections from original code */}
            {/* <SidebarItem
              icon="alert-circle"
              text="Reported Issues"
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'reported-issues'}
              onClick={() => setActiveTab('reported-issues')}
            />
            
            <SidebarItem
              icon="tag"
              text="Categories"
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'categories'}
              onClick={() => setActiveTab('categories')}
            />
            
            <SidebarItem
              icon="message-square"
              text="Comments"
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'comments'}
              onClick={() => setActiveTab('comments')}
              badge="2"
            /> */}
          </ScrollView>

          {/* Logout Button */}
          <View style={styles.sidebarFooter}>
            <SidebarItem
              icon="log-out"
              text="Logout"
              isExpanded={isSidebarOpen}
              onClick={handleLogout}
            />
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {getHeaderTitle()}
            </Text>
          </View>

          {/* Content */}
          <ScrollView style={styles.content}>
            {renderContent()}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  mainContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    backgroundColor: '#1F2937',
    borderRightWidth: 1,
    borderRightColor: '#374151',
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  sidebarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  menuButton: {
    padding: 4,
    borderRadius: 4,
  },
  sidebarContent: {
    flex: 1,
    padding: 16,
  },
  sidebarSectionTitle: {
    fontSize: 10,
    color: '#9CA3AF',
    marginBottom: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  sidebarItem: {
    marginBottom: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  sidebarItemActive: {
    backgroundColor: '#374151',
  },
  sidebarItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  sidebarItemText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#D1D5DB',
    flex: 1,
  },
  sidebarItemTextActive: {
    color: '#3B82F6',
    fontWeight: '500',
  },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 'auto',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  sidebarFooter: {
    borderTopWidth: 1,
    borderTopColor: '#374151',
    padding: 16,
  },
  mainContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    flex: 1,
    padding: 16,
  },
});