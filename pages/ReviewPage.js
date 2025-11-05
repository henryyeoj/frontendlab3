import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import axios from 'axios';

export default function ReviewPage({ route, navigation }) {
    const { formData } = route.params;

    const handleSubmit = async () => {
        try {
            const response = await axios.post('http://192.168.30.113:8083/registration/api/register/', formData

            );
        }catch (error) {
            console.error(error.response?.data || error.message);
        }

    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Review</Text>
            <Text style={{ marginBottom: 12 }}>This is the review page. Add review content here.</Text>
            <Text>Review Successful!</Text>
            <Text>First Name: {formData.first_name}</Text>
            <Text>Last Name: {formData.last_name}</Text>
            <Text>Email: {formData.email}</Text>    
            <Text>Gender: {formData.gender}</Text>
            <Text>Password: {formData.password}</Text>

        <View>
        <Button title="Go Back to Edit" onPress={() => navigation. goBack()} />
        </View>
        <View>
        <Button title="Submit" onPress={handleSubmit} />
        </View>
        </View>

    );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
});





