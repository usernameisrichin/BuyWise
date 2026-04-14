/**
 * BuyWise — AI-Powered Product Assistant
 * React Native bare workflow entry point
 */

import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet } from 'react-native';
import ChatScreen from './app/screens/ChatScreen';

export default function App() {
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
      <ChatScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#4F46E5',
  },
});
