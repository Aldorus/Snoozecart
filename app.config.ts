import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Extends app.json. Every build except the development client drops Android's INTERNET
 * permission, so the installed app cannot connect to anything: that is what makes the privacy
 * promise in the onboarding true. The development client keeps it to load code from Metro.
 * EAS sets EAS_BUILD_PROFILE to the profile name from eas.json.
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const profile = process.env.EAS_BUILD_PROFILE;
  const offline = profile !== undefined && profile !== 'development';

  return {
    ...(config as ExpoConfig),
    android: {
      ...config.android,
      blockedPermissions: offline ? ['android.permission.INTERNET'] : [],
    },
  };
};
