import { useColorScheme } from "nativewind";
import { useState } from "react";
import { View } from "react-native";

import { Avatar } from "@/components/Avatar";
import { BottomSheet } from "@/components/BottomSheet";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DemoNotice } from "@/components/DemoNotice";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Input } from "@/components/Input";
import { Keypad } from "@/components/Keypad";
import { ListItem } from "@/components/ListItem";
// import { OfflineBanner } from "@/components/OfflineBanner";
import { OTPInput } from "@/components/OTPInput";
import { PinDots } from "@/components/PinDots";
import { Screen } from "@/components/Screen";
import { Skeleton } from "@/components/Skeleton";
import { Text } from "@/components/Text";

function formatKobo(kobo: number): string {
  const sign = kobo < 0 ? "-" : "+";
  const abs = Math.abs(kobo);
  const naira = Math.floor(abs / 100);
  const minor = String(abs % 100).padStart(2, "0");
  const formattedNaira = new Intl.NumberFormat("en-NG").format(naira);
  return `${sign}₦${formattedNaira}.${minor}`;
}

function CrashProbe({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) {
    throw new Error("Gallery ErrorBoundary test");
  }
  return (
    <Text variant="muted" className="text-xs text-text-muted">
      Boundary healthy. Tap below to test render error recovery.
    </Text>
  );
}

export default function ComponentGalleryScreen() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [otp, setOtp] = useState("");
  const [completedOtp, setCompletedOtp] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [shouldCrash, setShouldCrash] = useState(false);

  const handleKeyPress = (digit: string) => {
    setPinError(false);
    setPin((prev) => (prev.length < 4 ? prev + digit : prev));
  };

  const handleKeyDelete = () => {
    setPinError(false);
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <View className="flex-1 bg-background pt-14">
      {/* <OfflineBanner forceVisible /> */}

      <Screen padded scrollable>
        <View className="gap-6 pb-12">
          <View className="gap-2">
            <Text variant="heading">RayPay Component Gallery</Text>
            <DemoNotice />
            <Button
              label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              variant="secondary"
              onPress={() => setColorScheme(isDark ? "light" : "dark")}
            />
          </View>

          <Card padded className="gap-3">
            <Text variant="heading">Day 2: Typography, Buttons & Input</Text>
            <Text variant="body">Body text sample</Text>
            <Text variant="caption">Caption text sample</Text>
            <Text variant="muted">Muted text sample</Text>

            <View className="gap-2 pt-1">
              <Button label="Primary Button" onPress={() => {}} />
              <Button
                label="Secondary Button"
                variant="secondary"
                onPress={() => {}}
              />
              <Button label="Ghost Button" variant="ghost" onPress={() => {}} />
              <Button label="Loading Button" isLoading onPress={() => {}} />
            </View>

            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="tunde@example.com"
            />
            <Input
              label="Password"
              secureTextEntry
              error="Demo validation message"
              placeholder="Enter password"
            />
          </Card>

          <Card variant="muted" padded className="gap-4">
            <Text variant="heading">PIN Dots & Keypad</Text>
            <PinDots filledCount={pin.length} error={pinError} />
            <Button
              label="Trigger Wrong PIN Shake"
              variant="secondary"
              onPress={() => {
                setPin("1234");
                setPinError(true);
              }}
            />
            <Keypad
              leftKey="."
              onPress={handleKeyPress}
              onDelete={handleKeyDelete}
            />
          </Card>

          <Card padded className="gap-3">
            <Text variant="heading">OTP Input</Text>
            <OTPInput
              value={otp}
              onChange={(code) => {
                setOtp(code);
                if (code.length < 6) setCompletedOtp(null);
              }}
              onComplete={(code) => setCompletedOtp(code)}
            />
            {completedOtp ? (
              <Text variant="caption">onComplete fired: {completedOtp}</Text>
            ) : null}
          </Card>

          <Card padded className="gap-3">
            <Text variant="heading">Avatars & List Items</Text>
            <View className="flex-row items-center gap-3">
              <Avatar name="Tunde Okafor" size="sm" />
              <Avatar name="Tunde Okafor" size="md" />
              <Avatar name="Amina" size="lg" />
            </View>

            <ListItem
              left={<Avatar name="Chidi Eze" size="md" />}
              title="Wallet Top-Up"
              subtitle="Today, 12:15 PM"
              amount={formatKobo(5000000)}
              amountTone="success"
              onPress={() => {}}
            />
            <ListItem
              left={<Avatar name="Ikeja Electric" size="md" />}
              title="Power Bill"
              subtitle="Yesterday, 6:40 PM"
              amount={formatKobo(-1250000)}
              onPress={() => {}}
            />
          </Card>

          <Card padded className="gap-3">
            <Text variant="heading">Skeleton Loading</Text>
            <View className="flex-row items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <View className="flex-1 gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </View>
            </View>
          </Card>

          <Card padded className="gap-3">
            <Text variant="heading">BottomSheet & ErrorBoundary</Text>
            <Button
              label="Open Bottom Sheet"
              onPress={() => setSheetOpen(true)}
            />
            <ErrorBoundary onReset={() => setShouldCrash(false)}>
              <CrashProbe shouldCrash={shouldCrash} />
              <Button
                label="Test Error Boundary"
                variant="secondary"
                onPress={() => setShouldCrash(true)}
              />
            </ErrorBoundary>
          </Card>
        </View>
      </Screen>

      <BottomSheet isOpen={sheetOpen} onClose={() => setSheetOpen(false)}>
        <View className="gap-3">
          <Text variant="heading">BottomSheet Preview</Text>
          <Text variant="muted">
            Swipe down, tap the backdrop, or press Close below.
          </Text>
          <Button label="Close" onPress={() => setSheetOpen(false)} />
        </View>
      </BottomSheet>
    </View>
  );
}
