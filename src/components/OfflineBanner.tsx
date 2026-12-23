import { useNetInfo } from "@react-native-community/netinfo";
import { View } from "react-native";

import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

export interface OfflineBannerProps {
  forceVisible?: boolean;
  className?: string;
}

export function OfflineBanner({
  forceVisible = false,
  className,
}: OfflineBannerProps) {
  const netInfo = useNetInfo();

  const isOffline =
    netInfo.isConnected === false || netInfo.isInternetReachable === false;

  if (!isOffline && !forceVisible) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className={cn(
        "w-full border-b border-border bg-warning px-4 py-2",
        className
      )}
    >
      <Text
        variant="caption"
        className="text-center font-medium text-xs text-text"
      >
        You are offline. Showing saved information.
      </Text>
    </View>
  );
}
