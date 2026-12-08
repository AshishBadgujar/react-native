import React, { useState } from 'react'
import { View, Text, Image, Dimensions, StyleSheet, KeyboardAvoidingView, TouchableOpacity } from 'react-native'
import { TextInput, Button, FAB, ActivityIndicator } from 'react-native-paper'
import { launchImageLibrary } from 'react-native-image-picker'
import Icon from 'react-native-vector-icons/Entypo'
import storage from '@react-native-firebase/storage'
import auth from '@react-native-firebase/auth'
import firestore from '@react-native-firebase/firestore'

const window = Dimensions.get("window").height;

export default function Signup({ navigation }) {
    const [email, setemail] = useState('')
    const [name, setname] = useState('')
    const [password, setpassword] = useState('')
    const [image, setimage] = useState('https://icon-library.com/images/default-profile-icon/default-profile-icon-6.jpg')
    const [loading, setloading] = useState(false)
    const [next, setnext] = useState(false)
    const [pass, setPass] = useState(false)

    const imagePicker = () => {
        setloading(true)
        launchImageLibrary({ quality: 0.3 }, (fileobj) => {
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
                        });
                    }
                );
            }
        })
    }

    const userSignup = async () => {
        if (!email || !password || !name) {
            return
        }
        try {
            const result = await auth().createUserWithEmailAndPassword(email, password)
            firestore().collection('user').doc(result.user.uid).set({
                name,
                email: result.user.email,
                uid: result.user.uid,
                pic: image,
                status: "online"
            })
        } catch (error) {
            alert(error)
        }
    }
    return (
        <KeyboardAvoidingView behavior="position" style={{ height: window }}>
            {!next ?
                <>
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
                            error={(password.length < 6 && pass) ? true : false}
                            value={password}
                            onFocus={() => setPass(true)}
                            onChangeText={(text) => setpassword(text)}
                            secureTextEntry
                            mode="outlined"
                        />
                        <Icon style={styles.btn} onPress={() => setnext(true)} name="chevron-with-circle-right" color="#892cdc" size={60} />
                        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.text}>Already have an account ?</Text></TouchableOpacity>
                    </View>
                </>
                :
                <>
                    <View style={styles.box1}>
                        <Image style={styles.img2} source={{ uri: image }} />
                        <FAB
                            style={styles.fab}
                            small
                            icon="plus"
                            onPress={() => imagePicker()}
                        />
                    </View>
                    <View style={styles.box2}>
                        <TextInput
                            label="Nick Name"
                            value={name}
                            onChangeText={(text) => setname(text)}
                            mode="outlined"
                        />{loading ?
                            <ActivityIndicator animating={true} />
                            :
                            <Button style={styles.btn2} mode="contained" onPress={() => userSignup()}>signup</Button>
                        }
                        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.text}>Already have an account ?</Text></TouchableOpacity>
                    </View>
                </>
            }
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
        transform: [{ scaleX: 0.67 }],
    },
    img2: {
        width: 150,
        height: 150,
        marginTop: "20%",
        borderRadius: 75,
        transform: [{ scaleX: 0.67 }],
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
    },
    btn: {
        alignSelf: "center"
    },
    btn2: {
        marginHorizontal: 90,
    },
    fab: {
        position: 'absolute',
        right: "36%",
        bottom: "16%",
        backgroundColor: "#892cdc",
        transform: [{ scaleX: 0.7 }],
    },
})