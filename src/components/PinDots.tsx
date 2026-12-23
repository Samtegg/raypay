import { useEffect, useState } from "react";
import { Animated, View } from "react-native";

import { cn } from "@/lib/cn";

export interface PinDotsProps {
  length?: number;
  filledCount: number;
  error?: boolean;
  className?: string;
}

export function PinDots({
  length = 4,
  filledCount,
  error = false,
  className,
}: PinDotsProps) {
  const [translateX] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!error) return;

    translateX.setValue(0);
    Animated.sequence([
      Animated.timing(translateX, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: -8,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 8,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [error, translateX]);

  return (
    <Animated.View
      style={{ transform: [{ translateX }] }}
      accessibilityRole="progressbar"
      accessibilityLabel={`PIN entered: ${filledCount} of ${length} digits`}
      className={cn("flex-row items-center justify-center gap-4", className)}
    >
      {Array.from({ length }).map((_, index) => {
        const isFilled = index < filledCount;

        return (
          <View
            key={index}
            className={cn(
              "h-4 w-4 rounded-full border",
              !isFilled && !error && "border-border-strong bg-surface-muted",
              isFilled && !error && "border-primary bg-primary",
              error && "border-danger bg-danger"
            )}
          />
        );
      })}
    </Animated.View>
  );
}
