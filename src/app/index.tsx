import { useState } from "react";
import { View } from "react-native";
import { useColorScheme } from "nativewind";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Screen } from "@/components/Screen";
import { Text } from "@/components/Text";
export default function ComponentShowcaseScreen() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [amount, setAmount] = useState("5000");
  const [pin, setPin] = useState("1234");

  const toggleTheme = () => {
    setColorScheme(colorScheme === "dark" ? "light" : "dark");
  };

  return (
    <Screen scrollable>
      {/* Header + Live Theme Switch */}
      <View className="mb-6 flex-row items-center justify-between pt-14">
        <View>
          <Text variant="heading">RayPay UI Kit</Text>
          <Text variant="muted">Active theme: {colorScheme ?? "system"}</Text>
        </View>
        <Button
          label={colorScheme === "dark" ? "Light Mode" : "Dark Mode"}
          variant="secondary"
          onPress={toggleTheme}
        />
      </View>

      {/* 1. Card + Typography Variants */}
      <Card className="mb-4 gap-2">
        <Text variant="caption">TYPOGRAPHY & BALANCE CARD</Text>
        <Text variant="heading">₦50,000.00</Text>
        <Text variant="body">
          Body text: Instant Naira transfers with zero hidden fees.
        </Text>
        <Text variant="muted">
          Muted text: Updated just now • Available balance
        </Text>

        <Card variant="muted" className="mt-2">
          <Text variant="caption">MUTED SUB-CARD</Text>
          <Text variant="muted">
            Used for fee breakdowns, account details, and notices.
          </Text>
        </Card>
      </Card>

      {/* 2. Button Variants & States */}
      <Card className="mb-4 gap-3">
        <Text variant="caption">BUTTON VARIANTS & STATES</Text>
        <Button label="Primary Button" variant="primary" onPress={() => {}} />
        <Button
          label="Secondary Button"
          variant="secondary"
          onPress={() => {}}
        />
        <Button label="Ghost Button" variant="ghost" onPress={() => {}} />
        <Button label="Loading State" variant="primary" isLoading />
        <Button label="Disabled State" variant="primary" disabled />
      </Card>

      {/* 3. Input States (Default, Focus, Password, Error) */}
      <Card className="mb-6 gap-4">
        <Text variant="caption">INPUT STATES</Text>
        <Input
          label="Amount (NGN)"
          placeholder="Enter amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
        />
        <Input
          label="Transaction PIN"
          placeholder="Enter 4-digit PIN"
          value={pin}
          onChangeText={setPin}
          secureTextEntry
          keyboardType="numeric"
        />
        <Input
          label="Recipient Account"
          placeholder="0123456789"
          value="1234"
          error="Account number must be 10 digits"
        />
      </Card>
    </Screen>
  );
}
