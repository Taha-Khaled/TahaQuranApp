import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSavedLocation } from '../location/store';
import { formatTime } from '../prayer/format';
import { MADHABS, type MadhabId, type MethodId } from '../prayer/methods';
import { computeDay, localDateOf } from '../prayer/times';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { BottomSheetList, type SheetOption } from '../ui/BottomSheetList';
import { updateSettings, useSettings } from './store';

const OPTIONS: readonly SheetOption<MadhabId>[] = MADHABS.map(m => ({
  value: m.id,
  title: m.name,
  line: m.line,
}));

export const ASR_MADHAB_EXPLANATION = 'بيغيّر وقت صلاة العصر بس، وباقي المواقيت زي ما هي.';

type Props = { visible: boolean; onClose: () => void };

/** «مذهب العصر» (S27). Saves `AppSettings.asrMadhab` on «تم» only (FR-017, FR-018). */
export function AsrMadhabSheet({ visible, onClose }: Props) {
  const { asrMadhab, prayerMethod } = useSettings();
  return (
    <BottomSheetList
      visible={visible}
      title="مذهب العصر"
      explanation={ASR_MADHAB_EXPLANATION}
      options={OPTIONS}
      value={asrMadhab}
      onDone={value => {
        updateSettings({ asrMadhab: value });
        onClose();
      }}
      onDismiss={onClose}
      renderPreview={draft => <AsrPreview madhab={draft} method={prayerMethod} />}
    />
  );
}

/** «العصر النهارده» for the selected, not yet saved, madhab (FR-017). */
function AsrPreview({ madhab, method }: { madhab: MadhabId; method: MethodId }) {
  const { colors } = useTheme();
  const location = useSavedLocation();
  if (location === null) {
    return null;
  }
  const today = computeDay(location, localDateOf(new Date()), {
    prayerMethod: method,
    asrMadhab: madhab,
  });
  return (
    <View
      accessible
      testID="asr-preview"
      style={[styles.preview, { backgroundColor: colors.tint }]}>
      <AppText size={14}>العصر النهارده</AppText>
      <AppText size={14} weight={700} color={colors.primary}>
        {formatTime(today.asr, true)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    marginTop: 8,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
