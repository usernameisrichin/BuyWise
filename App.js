import { StatusBar } from 'expo-status-bar';
import ChatScreen from './app/screens/ChatScreen';

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <ChatScreen />
    </>
  );
}
