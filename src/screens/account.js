import React, { useState } from 'react'
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { launchImageLibrary } from 'react-native-image-picker'
import { Button, FAB, ActivityIndicator } from 'react-native-paper';
import Antd from 'react-native-vector-icons/AntDesign'
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage'
import auth from '@react-native-firebase/auth';

export default function Account({ profile }) {
    const [loading, setloading] = useState(false)
    const [image, setimage] = useState(profile.pic)
    const imagePicker = () => {
        setloading(true)
        launchImageLibrary({ quality: 0.5 }, (fileobj) => {
            if (fileobj.didCancel) {
                setloading(false)
                return
            } else {
                const uploadTask = storage().ref().child(`/userProfile/${Date.now()}`).putFile(fileobj.uri)
                uploadTask.on('state_changed',
                    (snapshot) => {
                        var progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        if (progress == 100) {
                            setloading(false)
                        }
                    },
                    (error) => {
                        alert("Failed")
                    },
                    () => {
                        uploadTask.snapshot.ref.getDownloadURL().then((downloadURL) => {
                            setimage(downloadURL);
                            firestore().collection('user').doc(profile.uid).update({ pic: downloadURL })
                        });
                    }
                );
            }
        })
    }
    const handleLogout = () => {
        firestore().collection('user').doc(profile.uid)
            .update({ status: new Date().toString() })
            .then(() => {
                auth().signOut()
            })
    }
    // const deleteAccount = () => {
    //     Alert.alert(
    //         "Warning!",
    //         "Are you sure you want to delete your account ?",
    //         [
    //             {
    //                 text: "Cancel",
    //                 onPress: () => { return },
    //                 style: "cancel"
    //             },
    //             {
    //                 text: "YES", onPress: () => {
    //                     firestore().collection('user').doc(profile.uid)
    //                         .update({ status: new Date().toString() })
    //                         .then(() => {
    //                             auth().currentUser.delete()
    //                                 .then(function () {
    //                                     // auth().signOut()
    //                                     firestore().collection('user').doc(profile.uid).delete().then(() => {
    //                                         console.log("user deleted")
    //                                     })
    //                                 }, function (error) {
    //                                     console.log(error)
    //                                     Alert.alert('Deletion Failed!', 'Please login and try again.')
    //                                 });
    //                         })
    //                 }
    //             }
    //         ]
    //     );
    // }
    return (
        <View>
            <View style={styles.box1}>
                <Image source={{ uri: image }} style={styles.img} />
                <FAB
                    style={styles.fab}
                    small
                    icon="plus"
                    onPress={() => imagePicker()}
                />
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
                {loading ?
                    <ActivityIndicator animating={true} />
                    :
                    <>
                        <Button style={styles.btn2} mode="outlined" onPress={() => handleLogout()}>logout</Button>
                        {/* <TouchableOpacity style={{ flexDirection: "row", alignItems: "center" }} onPress={() => deleteAccount()}>
                            <Antd name="delete" size={30} color="red" />
                            <Text style={{ color: "red", marginLeft: 10 }}>Account</Text>
                        </TouchableOpacity> */}
                    </>
                }
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    img: {
        width: 170,
        height: 170,
        borderRadius: 85,
        marginTop: 20,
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
        alignItems: "center",
    },
    fab: {
        position: 'absolute',
        right: "33%",
        bottom: "20%",
        backgroundColor: "#892cdc",
        transform: [{ scaleX: 0.7 }],
    },
})
