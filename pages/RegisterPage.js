import React, { useState } from 'react';
import { View, Text, TextInput, Button, Platform, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import axios from 'axios';

const showMessage = (title, message) => {
  if (Platform.OS === 'web') window.alert(title ? `${title}\n\n${message || ''}` : (message || ''));
  else Alert.alert(title || '', message || '');
};

export default function RegisterPage({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState(''); // added
  const [loading, setLoading] = useState(false);

  // Use port 8000 to match your Django server logs; Android emulator uses 10.0.2.2
  const API_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://192.168.30.113:8000';
  const REGISTER_URL = `${API_HOST}/registration/api/register/`;
  const USERS_URL = `${API_HOST}/registration/api/users/`;

  const handleRegister = async () => {
    if (!password) { showMessage('Error', 'Password is required'); return; }
    setLoading(true);
    const payload = { first_name: firstName, last_name: lastName, email, gender, password };

    try {
      await axios.post(REGISTER_URL, payload, { headers: { 'Content-Type': 'application/json' } });
      showMessage('Success', 'User registered');
      navigation?.navigate?.('UserList');
      return;
    } catch (err) {
      console.warn('Register primary endpoint error:', err?.response?.status || err.message);
      // fallback to users/ if server expects POST there
      try {
        await axios.post(USERS_URL, payload, { headers: { 'Content-Type': 'application/json' } });
        showMessage('Success', 'User registered (via users endpoint)');
        navigation?.navigate?.('UserList');
        return;
      } catch (e2) {
        console.error('Register fallback error:', e2);
        const serverMsg = e2?.response?.data ? JSON.stringify(e2.response.data) : (e2?.message || 'No details');
        showMessage('Error', 'Failed to register user. ' + serverMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>
      <Text>First name</Text>
      <TextInput value={firstName} onChangeText={setFirstName} style={styles.input} />
      <Text>Last name</Text>
      <TextInput value={lastName} onChangeText={setLastName} style={styles.input} />
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.input} />
      <Text>Gender</Text>
      <TextInput value={gender} onChangeText={setGender} style={styles.input} />
      <Text>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
        placeholder="Enter password"
      />
      <View style={styles.buttons}>
        <Button title="Register" onPress={handleRegister} disabled={loading} />
        <View style={{ width: 12 }} />
        <Button title="Cancel" color="#888" onPress={() => navigation.goBack()} disabled={loading} />
      </View>
      {loading && <ActivityIndicator style={{ marginTop: 12 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10, borderRadius: 6 },
  buttons: { flexDirection: 'row', marginTop: 12 },
});