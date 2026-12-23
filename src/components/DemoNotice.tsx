import { View } from "react-native";

import { Text } from "@/components/Text";
import { cn } from "@/lib/cn";

export interface DemoNoticeProps {
  className?: string;
}

export function DemoNotice({ className }: DemoNoticeProps) {
  return (
    <View
      accessibilityRole="text"
      className={cn(
        "w-full items-center justify-center rounded-lg border border-border bg-surface-muted px-3 py-1.5",
        className
      )}
    >
      <Text
        variant="muted"
        className="text-center font-medium text-xs text-text-muted"
      >
        Demo app, demo money only
      </Text>
    </View>
  );
}
