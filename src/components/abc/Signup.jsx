import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient'; // or react-native-linear-gradient

const { width, height } = Dimensions.get('window');

const CustomerSignup = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyId: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address.';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required.';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!formData.companyId.trim()) {
      newErrors.companyId = 'Company ID is required.';
    }
    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setErrors({});
    setIsSubmitting(true);
    setSubmitMessage({ type: '', text: '' });
    
    try {
      // Prepare payload for API
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        companyId: formData.companyId
      };
      
      // Make API call
      const response = await fetch('http://localhost:5000/customer/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
      }
      
      // Success
      setSubmitMessage({ 
        type: 'success', 
        text: 'Signup successful! Redirecting to login...' 
      });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        companyId: ''
      });
      
      // Navigate to login after successful signup
      setTimeout(() => {
        navigation.navigate('CustomerLogin');
      }, 2000);
      
    } catch (error) {
      console.error('Signup error:', error);
      setSubmitMessage({ 
        type: 'error', 
        text: error.message || 'Something went wrong. Please try again.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderInput = (label, name, placeholder, secureTextEntry = false) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          errors[name] ? styles.inputError : null
        ]}
        value={formData[name]}
        onChangeText={(value) => handleChange(name, value)}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor="#9CA3AF"
      />
      {errors[name] && (
        <Text style={styles.errorText}>{errors[name]}</Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <LinearGradient
          colors={['#10B981', '#14B8A6']}
          style={styles.header}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Join Us!</Text>
            <Text style={styles.headerSubtitle}>
              Create an account to start managing your issues efficiently. Stay organized and track your progress effortlessly.
            </Text>
            <Image
              source={{ uri: 'https://via.placeholder.com/300x200' }}
              style={styles.headerImage}
              resizeMode="cover"
            />
          </View>
        </LinearGradient>

        {/* Form Section */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Sign Up</Text>
          <Text style={styles.formSubtitle}>
            Create your account to get started.
          </Text>
          
          {/* Display success or error message */}
          {submitMessage.text ? (
            <View style={[
              styles.messageContainer,
              submitMessage.type === 'success' ? styles.successMessage : styles.errorMessage
            ]}>
              <Text style={[
                styles.messageText,
                submitMessage.type === 'success' ? styles.successText : styles.errorMessageText
              ]}>
                {submitMessage.text}
              </Text>
            </View>
          ) : null}
          
          <View style={styles.form}>
            {renderInput('Company ID', 'companyId', 'Enter company ID')}
            {renderInput('Name', 'name', 'Enter your name')}
            {renderInput('Email', 'email', 'Enter your email')}
            {renderInput('Password', 'password', 'Enter your password', true)}
            {renderInput('Confirm Password', 'confirmPassword', 'Confirm your password', true)}
            
            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <LinearGradient
                colors={['#10B981', '#14B8A6']}
                style={styles.submitButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.submitButtonText}>
                  {isSubmitting ? 'Signing Up...' : 'Sign Up'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          
          <View style={styles.loginLinkContainer}>
            <Text style={styles.loginLinkText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('CustomerLogin')}>
              <Text style={styles.loginLink}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    paddingHorizontal: 20,
    minHeight: height * 0.4,
  },
  headerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  headerTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  headerImage: {
    width: width * 0.7,
    height: 150,
    borderRadius: 12,
  },
  formContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    paddingHorizontal: 32,
    paddingTop: 40,
    paddingBottom: 60,
    minHeight: height * 0.7,
  },
  formTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1F2937',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 24,
  },
  messageContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  successMessage: {
    backgroundColor: '#D1FAE5',
  },
  errorMessage: {
    backgroundColor: '#FEE2E2',
  },
  messageText: {
    textAlign: 'center',
    fontSize: 14,
  },
  successText: {
    color: '#047857',
  },
  errorMessageText: {
    color: '#DC2626',
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  submitButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#6B7280',
  },
  loginLink: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '500',
  },
});

export default CustomerSignup;