import { useState } from 'react';
import { Text, View } from 'react-native';

// Code 39 patterns: 12 bits per character, alternating bar/space runs starting with a bar.
const CODE39: Record<string, string> = {
  '0': '101001101101',
  '1': '110100101011',
  '2': '101100101011',
  '3': '110110010101',
  '4': '101001101011',
  '5': '110100110101',
  '6': '101100110101',
  '7': '101001011011',
  '8': '110100101101',
  '9': '101100101101',
  A: '110101001011',
  B: '101101001011',
  C: '110110100101',
  D: '101011001011',
  E: '110101100101',
  F: '101101100101',
  G: '101010011011',
  H: '110101001101',
  I: '101101001101',
  J: '101011001101',
  K: '110101010011',
  L: '101101010011',
  M: '110110101001',
  N: '101011010011',
  O: '110101101001',
  P: '101101101001',
  Q: '101010110011',
  R: '110101011001',
  S: '101101011001',
  T: '101011011001',
  U: '110010101011',
  V: '100110101011',
  W: '110011010101',
  X: '100101101011',
  Y: '110010110101',
  Z: '100110110101',
  '-': '100101011011',
  '.': '110010101101',
  ' ': '100110101101',
  $: '100100100101',
  '/': '100100101001',
  '+': '100101001001',
  '%': '101001001001',
  '*': '100101101101',
};

type Run = { bar: boolean; width: number };

function buildRuns(value: string): Run[] {
  const cleaned = value.toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '');
  const chars = `*${cleaned}*`;
  const runs: Run[] = [];

  for (const char of chars) {
    const pattern = CODE39[char];
    if (!pattern) continue;
    let i = 0;
    while (i < pattern.length) {
      const bit = pattern[i];
      let width = 1;
      while (i + width < pattern.length && pattern[i + width] === bit) width += 1;
      runs.push({ bar: bit === '1', width });
      i += width;
    }
    runs.push({ bar: false, width: 1 });
  }

  return runs;
}

type BarcodeProps = {
  value: string;
  height?: number;
  color?: string;
};

export function Barcode({ value, height = 64, color = '#0B1220' }: BarcodeProps) {
  const [width, setWidth] = useState(0);
  const runs = buildRuns(value || '0000');
  const totalUnits = runs.reduce((sum, run) => sum + run.width, 0);
  const unit = width > 0 && totalUnits > 0 ? width / totalUnits : 0;

  return (
    <View className="w-full items-center gap-2">
      <View
        style={{
          height,
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          overflow: 'hidden',
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {unit > 0
          ? runs.map((run, index) => (
              <View
                key={`${index}-${run.width}`}
                style={{
                  width: run.width * unit,
                  backgroundColor: run.bar ? color : 'transparent',
                }}
              />
            ))
          : null}
      </View>
      <Text className="text-[11px] tracking-[3px] text-muted-foreground">
        {(value || '').replace(/\s+/g, '')}
      </Text>
    </View>
  );
}
