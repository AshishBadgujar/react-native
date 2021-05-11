import React, { useEffect, useState } from 'react';
import {
  Image,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { DefaultTheme, Provider as PaperProvider, DarkTheme } from 'react-native-paper';
import 'react-native-gesture-handler';
import Login from './screens/login';
import Signup from './screens/signup';
import Home from './screens/home';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import auth from '@react-native-firebase/auth';
import Chat from './screens/chat';
import firestore from '@react-native-firebase/firestore'
import Account from './screens/account';

const theme = {
  ...DefaultTheme,
  roundness: 30,
  colors: {
    ...DefaultTheme.colors,
    primary: '#892cdc',
    placeholder: "#727272",
  },
};

const Stack = createStackNavigator();

const Navigation = () => {
  const [user, setUser] = useState("")
  const [avatar, setAvatar] = useState(null)
  const [profile, setProfile] = useState('')

  useEffect(() => {
    const unregister = auth().onAuthStateChanged(userExist => {
      if (userExist) {
        setUser(userExist);
        firestore().collection('user').doc(userExist.uid).update({ status: "online" })
        firestore().collection('user').doc(userExist.uid).onSnapshot(
          (querySnap) => {
            const me = querySnap.data()
            setProfile(me)
            setAvatar(me.pic)
          },
          (error) => console.log(error)
        )
      } else {
        setUser("")
      }
      return () => {
        unregister()
      }
    })
  }, [])
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            borderBottomWidth: 0.3,
            borderBottomColor: "#4a4a4a",
            backgroundColor: "#242424",
            elevation: 0,
          },
          headerTintColor: "#892cdc"
        }}
      >
        {user ?
          <>
            <Stack.Screen name="home" options={({ navigation }) => ({
              headerRight: () => <TouchableOpacity
                activeOpacity={0.5}
                onPress={() => navigation.navigate('account')}>
                <Image
                  source={{ uri: avatar }}
                  style={{ width: 40, height: 40, marginRight: 10, borderRadius: 20, borderWidth: 1, borderColor: "#892cdc" }}
                />
              </TouchableOpacity>,
              title: "Signal",
              headerTitleStyle: {
                color: "#892cdc",
              },
            })} >
              {props => <Home {...props} user={user} />}
            </Stack.Screen>
            <Stack.Screen name="chat" options={({ route }) => ({
              headerTitle: () =>
                <View>
                  <Text style={{ color: '#ffff', fontSize: 18 }}>{route.params.name}</Text>
                  <Text style={{ color: '#bc6ff1', fontSize: 11 }}>{(route.params.status != "online") ? route.params.status : route.params.status}</Text>
                </View>,
            })} >
              {props => <Chat {...props} user={user} avatar={avatar} />}
            </Stack.Screen>
            <Stack.Screen name="account" options={{
              title: "Account",
              headerTitleStyle: {
                color: "#ffff",
              },
              headerStyle: {
                backgroundColor: "#242424",
              },
            }} >
              {props => <Account {...props} profile={profile} />}
            </Stack.Screen>
          </>
          :
          <>
            <Stack.Screen name="login" component={Login} options={{ headerShown: false }} />
            <Stack.Screen name="signup" component={Signup} options={{ headerShown: false }} />
          </>
        }
      </Stack.Navigator>
    </NavigationContainer>
  )
}

const App = () => {

  return (
    <PaperProvider theme={theme}>
      <StatusBar barStyle="light-content" backgroundColor="#242424" />
      <Navigation />
    </PaperProvider>
  );
};

export default App;
