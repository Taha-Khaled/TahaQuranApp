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
import { AppText } from './AppText';
import { PrimaryButton } from './Buttons';
import { Icon } from './Icon';
import { PressableTarget } from './PressableTarget';

export type SheetOption<T extends string> = {
  value: T;
  title: string;
  /** Second line under the title; none on the S16 lists (feature 7). */
  line?: string;
};

type Props<T extends string> = {
  visible: boolean;
  title: string;
  /** Explanation line under the title; none on the S16 lists. */
  explanation?: string;
  options: readonly SheetOption<T>[];
  /** The saved value: selected when the list opens. */
  value: T;
  /** «تم»: the only way the choice is saved (FR-017). */
  onDone: (value: T) => void;
  /** Back, «قفل» or the backdrop: closes and changes nothing (US4 scenario 5). */
  onDismiss: () => void;
  /** Shown under the options for the selected, not yet saved, choice (S27 preview). */
  renderPreview?: (draft: T) => React.ReactNode;
};

/**
 * Bottom list in the S26/S27 style (research R7): dimmed backdrop, title, explanation, radio
 * rows and «تم». It keeps a draft until «تم».
 */
export function BottomSheetList<T extends string>(props: Props<T>) {
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={props.onDismiss}>
      {/* Mounted only while open, so every opening starts from the saved value. */}
      {props.visible ? <Sheet {...props} /> : null}
    </Modal>
  );
}

function Sheet<T extends string>({
  title,
  explanation,
  options,
  value,
  onDone,
  onDismiss,
  renderPreview,
}: Props<T>) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState<T>(value);
  // Long lists (the 24 hours of S16) scroll inside the sheet.
  const { height } = useWindowDimensions();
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
        style={[styles.sheet, { backgroundColor: colors.card }]}>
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
            style={styles.center}>
            <Icon name="close" size={20} color={colors.muted} />
          </PressableTarget>
        </View>
        {explanation ? (
          <AppText size={12} color={colors.muted} style={styles.explanation}>
            {explanation}
          </AppText>
        ) : null}
        <ScrollView
          style={{ maxHeight: height * 0.55 }}
          accessibilityRole="radiogroup"
          accessibilityLabel={title}
        >
          {options.map(option => {
            const checked = option.value === draft;
            return (
              <Pressable
                key={option.value}
                accessible
                accessibilityRole="radio"
                accessibilityLabel={
                  option.line ? `${option.title}، ${option.line}` : option.title
                }
                accessibilityState={{ checked }}
                onPress={() => setDraft(option.value)}
                style={[styles.option, { borderBottomColor: colors.tint }]}>
                <View
                  style={[
                    styles.radio,
                    { borderColor: checked ? colors.gold : colors.border },
                  ]}>
                  {checked ? (
                    <View style={[styles.dot, { backgroundColor: colors.gold }]} />
                  ) : null}
                </View>
                <View style={styles.texts}>
                  <AppText size={15} weight={600}>
                    {option.title}
                  </AppText>
                  {option.line ? (
                    <AppText size={12} color={colors.muted}>
                      {option.line}
                    </AppText>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
        {renderPreview ? renderPreview(draft) : null}
        <View style={styles.done}>
          <PrimaryButton label="تم" onPress={() => onDone(draft)} />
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
  explanation: { lineHeight: 20, marginBottom: 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    minHeight: 56,
    borderBottomWidth: 1,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  texts: { flex: 1, gap: 2 },
  done: { marginTop: 12 },
});
