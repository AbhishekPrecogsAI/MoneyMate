import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { getSetting } from '../lib/db';
import { COLORS } from '../constants/colors';

export default function Index() {
  const [route, setRoute] = useState(null);

  useEffect(() => {
    (async () => {
      const done = await getSetting('onboarding_done');
      setRoute(done === 'true' ? '/(tabs)/dashboard' : '/onboarding/welcome');
    })();
  }, []);

  if (!route) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return <Redirect href={route} />;
}
