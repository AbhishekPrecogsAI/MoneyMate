import { useEffect } from 'react';
import { Redirect } from 'expo-router';

export default function Restore() {
  // Drive restore is temporarily hidden from the UI.
  // Anyone landing here gets redirected back into the normal flow.
  return <Redirect href="/onboarding/setup" />;
}
