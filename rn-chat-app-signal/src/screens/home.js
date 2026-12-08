import React, { useState, useEffect } from 'react'
import { View, Text, Image, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import firestore from '@react-native-firebase/firestore'
import { mainStyle } from '../styles'
import { ActivityIndicator } from 'react-native-paper';

export default function Home({ user, navigation }) {
    const [users, setUsers] = useState([])
    const [refreshing, setRefreshing] = useState(false)

    const getUsers = async () => {
        const querySnap = await firestore().collection('user').where('uid', "!=", user.uid).get()
        const allUsers = querySnap.docs.map(item => item.data())
        setUsers(allUsers)
    }

    useEffect(() => {
        getUsers()
        return () => {
            setRefreshing(false)
        }
    }, [refreshing])

    const RenderCard = ({ item }) => {
        return (
            <TouchableOpacity style={styles.myCard} onPress={() => navigation.navigate('chat', { name: item.name, uid: item.uid, status: item.status })}>
                <Image source={{ uri: item.pic }} style={item.status === "online" ? styles.img2 : styles.img} />
                <View style={styles.innerCard}>
                    <Text style={styles.text}>
                        {item.name}
                    </Text>
                    <Text style={{ color: "grey" }}>
                        {item.email}
                    </Text>
                </View>
            </TouchableOpacity>
        )
    }
    return (
        <View style={mainStyle.page}>
            {users.length == 0 ?
                <ActivityIndicator animating={true} style={{ marginTop: 20 }} />
                :
                <FlatList
                    data={users}
                    renderItem={({ item }) => <RenderCard item={item} />}
                    keyExtractor={(item) => item.uid}
                    onRefresh={() => setRefreshing(true)}
                    refreshing={refreshing}
                />
            }
        </View>
    )
}
const styles = StyleSheet.create({
    img: {
        width: 60,
        height: 60,
        borderRadius: 30
    },
    img2: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: "#892cdc"
    },
    text: {
        fontSize: 18,
        color: "#ffff"
    },
    myCard: {
        flexDirection: 'row',
        marginHorizontal: 5,
        marginTop: 5,
        padding: 5,
        backgroundColor: "#242424",
    },
    innerCard: {
        marginLeft: 15,
        paddingBottom: 10,
        width: "78%",
        borderBottomWidth: 0.5,
        borderBottomColor: "#4a4a4a",

    }
})
