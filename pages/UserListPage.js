import React, { useState, useEffect } from 'react';
import { Platform, View, Text, FlatList, Button, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import axios from 'axios';

const showMessage = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(title ? `${title}\n\n${message || ''}` : (message || ''));
  } else {
    Alert.alert(title || '', message || '');
  }
};

const confirmDialog = (message, onConfirm) => {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
  } else {
    Alert.alert('Confirm', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'OK', onPress: onConfirm },
    ]);
  }
};

export default function UserListPage({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://192.168.30.113:8083';
  const USERS_URL = `${API_HOST}/registration/api/users/`;

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(USERS_URL);
      const d = res.data;
      if (Array.isArray(d)) setUsers(d);
      else if (d && Array.isArray(d.results)) setUsers(d.results);
      else {
        const arr = d && Object.values(d).find(v => Array.isArray(v));
        setUsers(arr || []);
      }
    } catch (err) {
      console.error('Failed fetching users:', err);
      setError(err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = (id) => {
    if (!id) { showMessage('Error', 'Missing user id'); return; }
    confirmDialog('Are you sure you want to delete this user?', async () => {
      try {
        await axios.delete(`${USERS_URL}${id}/`);
        // refresh list
        await fetchUsers();
        showMessage('Success', 'User deleted successfully');
      } catch (err) {
        console.error('Delete error:', err);
        showMessage('Error', 'Failed to delete user');
      }
    });
  };

  const handleEdit = (user) => {
    if (!user) { showMessage('Error', 'No user to edit'); return; }
    navigation?.navigate?.('EditUser', { user, onSaved: fetchUsers });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2b17a5" />
        <Text style={{ marginTop: 8 }}>Loading users...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>View all Users</Text>

      <FlatList
        data={users}
        keyExtractor={item => (item && item.id ? String(item.id) : Math.random().toString())}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{(item?.last_name || '') + ' ' + (item?.first_name || '')}</Text>
            <Text>Email: {item?.email || '—'}</Text>
            <Text>Gender: {item?.gender || '—'}</Text>
            {/* password removed — no longer displayed */}
            <View style={styles.row}>
              <Button title="Edit" color="#49a43e" onPress={() => handleEdit(item)} />
              <Button title="Delete" color="#f14545" onPress={() => handleDelete(item?.id)} />
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={{ alignItems: 'center', marginTop: 24 }}>
            <Text>No users found.</Text>
            <Button title="Retry" onPress={fetchUsers} />
            {error && <Text style={{ color: 'red', marginTop: 8 }}>{String(error.message || error)}</Text>}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  card: { padding: 10, marginBottom: 10, backgroundColor: '#f2f2f2', borderRadius: 8 },
  name: { fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});