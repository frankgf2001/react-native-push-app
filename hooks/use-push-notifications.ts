import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface SendPushNotifications {
    to: string[];
    title: string;
    body: string;
    data?: Record<string, any>
}

async function sendPushNotification(options: SendPushNotifications) {
  
    const { to, title, body, data } = options;
    
    const message = {
        to: to,
        sound: 'default',
        title: title,
        body: body,
        data: data,
    };

    await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Accept-encoding': 'gzip, deflate',
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
    });
}

function handleRegistrationError(errorMessage: string) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    handleRegistrationError('Permission not granted to get push token for push notification!');
    return;
  }
  const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
  if (!projectId) {
    handleRegistrationError('Project ID not found');
  }
  try {
    const pushTokenString = (
      await Notifications.getExpoPushTokenAsync({
        projectId,
      })
    ).data;
    console.log( { [Platform.OS] : pushTokenString } );
    return pushTokenString;
  } catch (e: unknown) {
    handleRegistrationError(`${e}`);
  }
}


export const usePushNotifications = () => {
    const [expoPushToken, setExpoPushToken] = useState('');
    const [notifications, setNotification] = useState<Notifications.Notification[]>([]);

    useEffect(() => {
        registerForPushNotificationsAsync()
            .then(token => setExpoPushToken(token ?? ''))
            .catch((error: any) => setExpoPushToken(`${error}`));
    }, [])

    useEffect(() => {
        const notificationListener = Notifications.addNotificationReceivedListener(
            (notification) => {
                setNotification((prevNotifications) => [
                    notification,  ...prevNotifications
                ]);
            }
        );
    
        const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
            console.log('addNotificationResponseReceivedListener');
            console.log(response);
        });
    
        //TODO: Implementar funcion cuando la app está terminanda

        return () => {
            notificationListener.remove();
            responseListener.remove();
        };
    }, [])

    return {
        //Props
        expoPushToken,
        notifications,

        //Methods
        sendPushNotification
    }
}