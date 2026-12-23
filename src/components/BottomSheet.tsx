import GorhomBottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  type BottomSheetBackgroundProps,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import { ComponentRef, ReactNode, useCallback, useEffect, useRef } from "react";
import { View } from "react-native";

import { cn } from "@/lib/cn";

type GorhomSheetRef = ComponentRef<typeof GorhomBottomSheet>;

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  snapPoints?: (string | number)[];
  children: ReactNode;
  className?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  snapPoints,
  children,
  className,
}: BottomSheetProps) {
  const sheetRef = useRef<GorhomSheetRef>(null);

  useEffect(() => {
    if (isOpen) {
      sheetRef.current?.snapToIndex(0);
    } else {
      sheetRef.current?.close();
    }
  }, [isOpen]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    []
  );

  const renderBackground = useCallback(
    ({ style }: BottomSheetBackgroundProps) => (
      <View
        style={style}
        className="rounded-t-3xl border-t border-border bg-surface"
      />
    ),
    []
  );

  const renderHandle = useCallback(
    () => (
      <View className="items-center py-3">
        <View className="h-1 w-10 rounded-full bg-border-strong" />
      </View>
    ),
    []
  );

  return (
    <GorhomBottomSheet
      ref={sheetRef}
      index={isOpen ? 0 : -1}
      snapPoints={snapPoints}
      enableDynamicSizing={!snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backdropComponent={renderBackdrop}
      backgroundComponent={renderBackground}
      handleComponent={renderHandle}
    >
      <BottomSheetView className={cn("px-4 pb-8 pt-2", className)}>
        {children}
      </BottomSheetView>
    </GorhomBottomSheet>
  );
}
