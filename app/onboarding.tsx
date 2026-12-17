import { useLocalSearchParams, useRouter } from 'expo-router';

import { useApp } from '../src/AppContext';
import { Onboarding } from '../src/Onboarding';

/** First run, or reopened from the "?" button with `?recap=1` (explanations only, no pay step). */
export default function OnboardingScreen() {
  const router = useRouter();
  const { recap } = useLocalSearchParams<{ recap?: string }>();
  const { settings, permissions, refresh, saveSettings, finishOnboarding } = useApp();

  return (
    <Onboarding
      settings={settings}
      permissions={permissions}
      onSaveSettings={saveSettings}
      onPermissionsChange={refresh}
      recap={recap === '1'}
      onDone={() => {
        finishOnboarding();
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}
    />
  );
}
