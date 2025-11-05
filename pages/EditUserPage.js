import React, { useState } from 'react';
import { Platform, View, Text, TextInput, Button, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import axios from 'axios';

const showMessage = (title, message) => {
  if (Platform.OS === 'web') window.alert(title ? `${title}\n\n${message || ''}` : (message || ''));
  else Alert.alert(title || '', message || '');
};

export default function EditUserPage({ route, navigation }) {
  const { user, onSaved } = route.params || {};
  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [password, setPassword] = useState(''); // added - leave empty to not change
  const [loading, setLoading] = useState(false);

  const API_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://192.168.30.113:8000';
  const USER_URL = `${API_HOST}/registration/api/users/`;

  const handleSave = async () => {
    if (!user?.id) { showMessage('Error', 'Missing user id'); return; }
    setLoading(true);
    // build payload; only include password if provided
    const payload = { first_name: firstName, last_name: lastName, email, gender };
    if (password) payload.password = password;

    try {
      // try PUT first (full update). If backend requires password when present, it's included; if not provided backend keeps existing.
      await axios.put(`${USER_URL}${user.id}/`, payload);
      showMessage('Success', 'User updated successfully');
      if (typeof onSaved === 'function') onSaved();
      navigation.goBack();
    } catch (err) {
      // if server rejects PUT try PATCH
      if (err?.response?.status === 405 || err?.response?.status === 400) {
        try {
          await axios.patch(`${USER_URL}${user.id}/`, payload);
          showMessage('Success', 'User updated successfully (patched)');
          if (typeof onSaved === 'function') onSaved();
          navigation.goBack();
        } catch (e2) {
          console.error('Update error (patch):', e2);
          showMessage('Error', 'Failed to update user (server rejected PUT/PATCH)');
        }
      } else {
        console.error('Update error:', err);
        showMessage('Error', 'Failed to update user');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>No user provided.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>First name</Text>
      <TextInput value={firstName} onChangeText={setFirstName} style={styles.input} />
      <Text style={styles.label}>Last name</Text>
      <TextInput value={lastName} onChangeText={setLastName} style={styles.input} />
      <Text style={styles.label}>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" />
      <Text style={styles.label}>Gender</Text>
      <TextInput value={gender} onChangeText={setGender} style={styles.input} />
      <Text style={styles.label}>Password (leave blank to keep current)</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
        placeholder="Enter new password"
      />
      <View style={styles.buttons}>
        <Button title="Save Changes" onPress={handleSave} disabled={loading} />
        <View style={{ width: 12 }} />
        <Button title="Cancel" color="#888" onPress={() => navigation.goBack()} disabled={loading} />
      </View>
      {loading && <ActivityIndicator style={{ marginTop: 12 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1, backgroundColor: '#fff' },
  label: { marginTop: 8, marginBottom: 4, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10, borderRadius: 6 },
  buttons: { flexDirection: 'row', marginTop: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

});