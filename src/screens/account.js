import React from 'react'
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native'
import { mainStyle } from '../styles';
import { TextInput, Button } from 'react-native-paper';
import Antd from 'react-native-vector-icons/AntDesign'
import firestore from '@react-native-firebase/firestore'
import auth from '@react-native-firebase/auth';

export default function Account({ profile }) {
    const handleLogout = () => {
        firestore().collection('user').doc(profile.uid)
            .update({ status: new Date().toString() })
            .then(() => {
                auth().signOut()
            })
    }
    return (
        <>
            <View style={styles.box1}>
                <Image source={{ uri: profile.pic }} style={styles.img} />
            </View>
            <View style={styles.box2}>
                <View style={{ flexDirection: "row" }}>
                    <Antd name="user" size={30} color="#892cdc" />
                    <Text style={styles.text}>{profile.name}</Text>
                </View>
                <View style={{ flexDirection: "row" }}>
                    <Antd name="mail" size={30} color="#892cdc" />
                    <Text style={styles.text}>
                        {profile.email}
                    </Text>
                </View>
                <Button style={styles.btn2} mode="outlined" onPress={() => handleLogout()}>logout</Button>
                <TouchableOpacity onPress={() => console.log("delete")}><Text style={{ color: "red" }}>Delete my account</Text></TouchableOpacity>
            </View>
        </>
    )
}

const styles = StyleSheet.create({
    img: {
        width: 200,
        height: 200,
        borderRadius: 100,
        transform: [{ scaleX: 0.7 }],

    },
    text: {
        fontSize: 18,
        color: "#242424",
        marginLeft: 10
    },
    btn2: {
        marginHorizontal: 90,
        borderColor: "#892cdc",
        borderWidth: 1,
    },
    container: {
        flex: 1,
        padding: 20,
        alignItems: "center",
        justifyContent: "space-evenly"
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
        backgroundColor: "#ffff",
        alignItems: "center",
    },
})
