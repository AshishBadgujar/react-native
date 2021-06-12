import React, { useState, useEffect } from 'react'
import { View, Text, Alert } from 'react-native'
import { Modal, Portal, Provider, Menu } from 'react-native-paper'
import { GiftedChat, Bubble, InputToolbar } from 'react-native-gifted-chat'
import firestore from '@react-native-firebase/firestore'
import moment from 'moment'
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'
import { ColorPicker } from 'react-native-color-picker'

export default function Chat({ user, route, avatar, navigation }) {
    const [messages, setMessages] = useState([]);
    const { uid } = route.params;
    const [chatColor, setChatColor] = useState("#892cdc")
    const [visible, setVisible] = React.useState(false);
    const [menu, setMenu] = useState(false)
    const docid = uid > user.uid ? `${user.uid}-${uid}` : `${uid}-${user.uid}`;

    const showModal = () => {
        setMenu(false)
        setVisible(true);
    }
    const hideModal = () => setVisible(false);

    const getAllMessages = async () => {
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

    const deleteChat = async () => {
        const delSnap = await firestore().collection('chatrooms')
            .doc(docid)
            .collection('messages').get()
        delSnap.docs.map(item => {
            item.ref.delete();
        })
        hideModal();
        navigation.goBack();
    }
    const getColor = async () => {
        try {
            const colorSnap = await firestore().collection('chatrooms')
                .doc(docid)
                .get()
            if (colorSnap.exists) {
                setChatColor(colorSnap.data().color)
            } else {
                await firestore().collection('chatrooms')
                    .doc(docid)
                    .set({ color: "#892cdc" })
            }
        } catch (error) {
            console.log(error)
        }
    }
    const updateColor = async (color) => {
        hideModal()
        setChatColor(color)
        await firestore().collection('chatrooms')
            .doc(docid)
            .update({ color })
        getAllMessages();
    }
    useEffect(() => {
        getAllMessages();
        getColor();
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
        firestore().collection('chatrooms').doc(docid)
            .collection('messages').add(mymsg)

    }
    const containerStyle = { backgroundColor: '#242424', padding: 20 };

    return (
        <Provider>
            <Portal>
                <Modal visible={visible} onDismiss={hideModal} contentContainerStyle={containerStyle} style={{ height: "80%", marginHorizontal: 20 }}>
                    <Text style={{ color: "#ffff", textAlign: "center", fontSize: 17 }}>Touch color to select</Text>
                    <ColorPicker
                        oldColor={chatColor}
                        onColorSelected={color => updateColor(color)}
                        style={{ height: "75%" }}
                    />
                </Modal>
            </Portal>

            <View style={{
                borderBottomWidth: 0.3,
                borderBottomColor: "#4a4a4a",
                backgroundColor: "#242424",
                elevation: 0,
                paddingHorizontal: 10,
                paddingBottom: 5,
                display: "flex",
                flexDirection: "row",
                justifyContent: 'space-between',
                alignItems: "center"
            }}>
                <Icon name="keyboard-backspace" size={30} color={chatColor} onPress={showModal} onPress={() => navigation.goBack()} />
                <View>
                    <Text style={{ color: '#ffff', fontSize: 18, textAlign: "center" }}>{route.params.name}</Text>
                    <Text style={{ color: 'grey', fontSize: 11, textAlign: "center" }}>{(route.params.status != "online") ? moment(route.params.status).format('Do MMM (ddd) h:mm a') : route.params.status}</Text>
                </View>
                <Menu
                    visible={menu}
                    onDismiss={() => setMenu(false)}
                    anchor={<Icon name="dots-vertical" size={30} color={chatColor} onPress={() => setMenu(true)} />}
                >
                    <Menu.Item onPress={showModal} title="Chat Color" icon={() => <Icon name="format-color-fill" size={30} />} />
                    <Menu.Item onPress={() => {
                        setMenu(false)
                        Alert.alert(
                            'Are you sure?',
                            'It will delete your all messages from this chat, and you cannot restore them after deletion.',
                            [
                                {
                                    text: 'Cancel',
                                    onPress: () => { },
                                    style: 'cancel',
                                },
                                { text: 'Delete', onPress: () => deleteChat() },
                            ]
                        );
                    }} title="Delete Chat" icon={() => <Icon name="delete" size={30} />} />
                </Menu>
            </View>

            <View style={{ flex: 1, backgroundColor: "#242424", }}>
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
                            }}
                        />
                    }}
                />
            </View>
        </Provider>
    )
}


