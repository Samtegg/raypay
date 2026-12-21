import { ScrollView, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { cn } from "@/lib/cn";

export interface ScreenProps extends ViewProps {
  padded?: boolean;
  scrollable?: boolean;
}

export function Screen({
  padded = true,
  scrollable = false,
  className,
  children,
  ...props
}: ScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      {scrollable ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName={cn(
            "flex-grow",
            padded && "px-5 py-4",
            className
          )}
        >
          {children}
        </ScrollView>
      ) : (
        <View
          className={cn("flex-1", padded && "px-5 py-4", className)}
          {...props}
        >
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}
