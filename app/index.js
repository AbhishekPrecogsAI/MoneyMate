import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { getSetting } from '../lib/db';
import { COLORS } from '../constants/colors';

export default function Index() {
  const [route, setRoute] = useState(null);

  useEffect(() => {
    (async () => {
      const onboarded = await getSetting('onboarding_done');
      if (onboarded !== 'true') {
        setRoute('/onboarding/welcome');
        return;
      }
      const tourDone = await getSetting('tour_done');
      setRoute(tourDone === 'true' ? '/(tabs)/dashboard' : '/onboarding/tour');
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
