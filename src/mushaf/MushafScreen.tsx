import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { QuranStackParamList } from '../navigation/types';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';

type Props = NativeStackScreenProps<QuranStackParamList, 'Mushaf'>;

/** S03 reader (built in US1). */
export function MushafScreen(_props: Props) {
  return <PlaceholderScreen title="المصحف" />;
}
