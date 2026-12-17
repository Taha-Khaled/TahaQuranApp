import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { BottomSheetList } from '../ui/BottomSheetList';
import { PrimaryButton } from '../ui/Buttons';
import { Icon } from '../ui/Icon';
import { PressableTarget } from '../ui/PressableTarget';
import { formatHour, SAVE } from './copy';
import { MAX_CUSTOM_HOURS } from './settings';

const HOURS = Array.from({ length: 24 }, (_, h) => h);

type SingleProps = {
  mode: 'single';
  visible: boolean;
  title: string;
  value: number;
  /** «من» hides the hour of «لحد» and the other way round (research R7). */
  exclude?: number;
  onDone: (hour: number) => void;
  onDismiss: () => void;
};

type MultipleProps = {
  mode: 'multiple';
  visible: boolean;
  title: string;
  value: readonly number[];
  onDone: (hours: number[]) => void;
  onDismiss: () => void;
};

/**
 * The whole hours of S16 (feature 7, research R7, spec FR-013): «من» / «لحد» pick one hour in the
 * app's list sheet; «أوقات معينة» checks 1 to 5 hours and saves them with «احفظ».
 */
export function HourSheet(props: SingleProps | MultipleProps) {
  if (props.mode === 'single') {
    const options = HOURS.filter(h => h !== props.exclude).map(h => ({
      value: String(h),
      title: formatHour(h),
    }));
    return (
      <BottomSheetList
        visible={props.visible}
        title={props.title}
        options={options}
        value={String(props.value)}
        onDone={v => props.onDone(Number(v))}
        onDismiss={props.onDismiss}
      />
    );
  }
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={props.onDismiss}
    >
      {/* Mounted only while open, so every opening starts from the saved hours. */}
      {props.visible ? <MultipleSheet {...props} /> : null}
    </Modal>
  );
}

function MultipleSheet({ title, value, onDone, onDismiss }: MultipleProps) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const [draft, setDraft] = useState<number[]>(() => [...value]);
  const full = draft.length >= MAX_CUSTOM_HOURS;
  const toggle = (hour: number) =>
    setDraft(current =>
      current.includes(hour)
        ? current.filter(h => h !== hour)
        : full
        ? current
        : [...current, hour].sort((a, b) => a - b),
    );
  return (
    <View style={styles.root}>
      <Pressable
        accessible={false}
        importantForAccessibility="no"
        onPress={onDismiss}
        style={[StyleSheet.absoluteFill, styles.backdrop]}
        testID="sheet-backdrop"
      />
      <View
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: colors.card }]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.header}>
          <AppText accessibilityRole="header" size={18} weight={700}>
            {title}
          </AppText>
          <PressableTarget
            width={44}
            height={44}
            accessibilityLabel="قفل"
            onPress={onDismiss}
            style={styles.center}
          >
            <Icon name="close" size={20} color={colors.muted} />
          </PressableTarget>
        </View>
        <ScrollView style={{ maxHeight: height * 0.55 }}>
          {HOURS.map(hour => {
            const checked = draft.includes(hour);
            const disabled = !checked && full;
            return (
              <Pressable
                key={hour}
                accessible
                accessibilityRole="checkbox"
                accessibilityLabel={formatHour(hour)}
                accessibilityState={{ checked, disabled }}
                disabled={disabled}
                onPress={() => toggle(hour)}
                style={[
                  styles.option,
                  { borderBottomColor: colors.tint },
                  disabled && styles.faded,
                ]}
              >
                <View
                  style={[
                    styles.box,
                    checked
                      ? {
                          backgroundColor: colors.gold,
                          borderColor: colors.gold,
                        }
                      : { borderColor: colors.border },
                  ]}
                >
                  {checked ? (
                    <Icon name="check" size={14} color={colors.card} />
                  ) : null}
                </View>
                <AppText size={15} weight={600} style={styles.texts}>
                  {formatHour(hour)}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.done}>
          <PrimaryButton
            label={SAVE}
            disabled={draft.length === 0}
            onPress={() => onDone(draft)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(10,8,4,0.55)' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 4,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  center: { alignItems: 'center', justifyContent: 'center' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    minHeight: 52,
    borderBottomWidth: 1,
  },
  faded: { opacity: 0.4 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  done: { marginTop: 12 },
});
