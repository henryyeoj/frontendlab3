import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";

export default function Homepage({ navigation }) {
    return (
       <View style={styles.container}>
           <Text style={styles.title}>Welcome</Text>
           <View style={styles.buttonContainer}>
               <Button 
               title="Register" 
               onPress={() => navigation?.navigate?.('Register')}/>
           </View>
           <View style={styles.buttonContainer}>
               <Button
               title="View Users"
               onPress={() => navigation?.navigate?.('UserList')}/>
           </View>
           <View style={styles.buttonContainer}>
               <Button
               title="Review"
               onPress={() => navigation?.navigate?.('Review')}/>
           </View>
       </View>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  buttonContainer: { width: '80%', marginVertical: 8 },
});