import React, { useState, useEffect } from 'react'
import { View, Text } from 'react-native'
import { GiftedChat, Bubble, InputToolbar } from 'react-native-gifted-chat'
import { mainStyle } from '../styles'
import firestore from '@react-native-firebase/firestore'

export default function Chat({ user, route, avatar }) {
    const [messages, setMessages] = useState([]);
    const { uid } = route.params;
    const chatColor = "#52057b"
    const getAllMessages = async () => {
        const docid = uid > user.uid ? `${user.uid}-${uid}` : `${uid}-${user.uid}`
        const querySnap = await firestore().collection('chatrooms')
            .doc(docid)
            .collection('messages')
            .orderBy('createdAt', 'desc')
            .get()
        const allmsg = querySnap.docs.map(item => {
            return {
                ...item.data(),
                createdAt: item.data().createdAt.toDate(),
            }
        })
        setMessages(allmsg)
    }
    useEffect(() => {
        getAllMessages()
        const docid = uid > user.uid ? `${user.uid}-${uid}` : `${uid}-${user.uid}`
        const messageRef = firestore().collection('chatrooms')
            .doc(docid)
            .collection('messages')
            .orderBy('createdAt', 'desc')
        const unSubscribe = messageRef.onSnapshot((querySnap) => {
            const allmsg = querySnap.docs.map(item => {
                return {
                    ...item.data(),
                    createdAt: item.data().createdAt.toDate(),
                }
            })
            setMessages(allmsg)
        })
        return () => {
            unSubscribe()
        }
    }, [])

    const onSend = (messagesArray) => {
        const msg = messagesArray[0]
        const mymsg = {
            ...msg,
            sentBy: user.uid,
            sentTo: uid,
        }
        setMessages(previousMessages => GiftedChat.append(previousMessages, mymsg))
        const docid = uid > user.uid ? `${user.uid}-${uid}` : `${uid}-${user.uid}`
        firestore().collection('chatrooms').doc(docid)
            .collection('messages').add(mymsg)
    }

    return (
        <View style={mainStyle.page}>
            <GiftedChat
                messages={messages}
                onSend={messages => onSend(messages)}
                user={{
                    _id: user.uid,
                    avatar: avatar
                }}
                renderBubble={(props) => {
                    return <Bubble
                        {...props}
                        wrapperStyle={{
                            right: {
                                backgroundColor: chatColor,
                            },
                            left: {
                                backgroundColor: "#3e3e3e",
                            }
                        }}
                        textStyle={{
                            left: {
                                color: '#ffff',
                            }
                        }}
                    />
                }}
                renderInputToolbar={(props) => {
                    return <InputToolbar {...props}
                        textInputStyle={{ color: "#ffff" }}
                        containerStyle={{
                            borderTopColor: "#333",
                            backgroundColor: "#333",
                            borderRadius: 20,
                            marginBottom: 2
                        }} />
                }}
            />
        </View>
    )

}
