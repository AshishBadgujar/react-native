import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, KeyboardAvoidingView, TouchableOpacity, ScrollView } from 'react-native'
import { TextInput, Button } from 'react-native-paper';
import { mainStyle } from '../styles';
import auth from '@react-native-firebase/auth'
import Icon from 'react-native-vector-icons/AntDesign';

export default function Login({ navigation }) {
    const [email, setemail] = useState('')
    const [password, setpassword] = useState('')

    const userLogin = async () => {
        if (!email || !password) {
            return
        }
        try {
            const result = await auth().signInWithEmailAndPassword(email, password)
        } catch (error) {
            alert(error)
        }
    }
    return (
        <KeyboardAvoidingView behavior="position" style={{ height: "100%" }} >
            <View style={styles.box1}>
                <Image style={styles.img} source={require('../assets/mainLogo2.png')} />
            </View>
            <View style={styles.box2}>
                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={(text) => setemail(text)}
                    mode="outlined"
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={(text) => setpassword(text)}
                    secureTextEntry
                    mode="outlined"
                />
                <Button style={styles.btn2} mode="contained" onPress={() => userLogin()}>login</Button>
                <TouchableOpacity onPress={() => navigation.navigate('signup')} ><Text style={styles.text}>Don't have an account ?</Text></TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    text: {
        color: "#242424",
        margin: 10,
        textAlign: "center"
    },
    img: {
        width: 200,
        height: 200,
        marginTop: 10,
        transform: [{ scaleX: 0.7 }],
    },
    box1: {
        height: "40%",
        alignItems: "center",
        backgroundColor: "#242424",
        transform: [{ scaleX: 1.5 }],
        borderBottomStartRadius: 200,
        borderBottomEndRadius: 200,
        overflow: 'hidden',
        elevation: 5
    },
    box2: {
        height: "60%",
        paddingHorizontal: 30,
        justifyContent: "space-evenly",
        backgroundColor: "#ffff"
    },
    btn2: {
        marginHorizontal: 90,
    }
})