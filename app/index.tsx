import { View, Button } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { usePushNotifications } from '@/hooks/use-push-notifications';
import { ThemedView } from '@/components/themed-view';

export default function App() {
    const { expoPushToken, sendPushNotification } = usePushNotifications();

    return (
        <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'space-around' }}>
            <ThemedText>Expo token: {expoPushToken}</ThemedText>

            <Button
                title="Send Notification"
                onPress={async () => {
                    await sendPushNotification({
                        body: 'Body desde mi App',
                        title: 'Titulo desde mi app',
                        to: [expoPushToken],
                        data: {
                            chatId: 'GF-2001'
                        }
                    });
                }}
            />
        </ThemedView>
    );
}
