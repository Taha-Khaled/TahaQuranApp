import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import type { IconName } from '../ui/iconPaths';
import { PressableTarget } from '../ui/PressableTarget';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { sources, sourcesLine } from './data';
import { NO_EMAIL_MESSAGE, openReport, SUPPORT_EMAIL } from './report';
import { versionText } from './version';

export const ABOUT_TITLE = 'عن التطبيق';
export const APP_NAME = 'طه - قرآن وأذان';
export const POLICY_ROW = 'سياسة الخصوصية';
export const LICENSES_ROW = 'نص الرخص كاملة';
export const REPORT_ROW = 'بلّغ عن خطأ أو تواصل معانا';
export const REPORT_LINE = 'غلطة في نص أو ميعاد صلاة، أو أي اقتراح';
export const SOURCES_TITLE = 'المصادر';

type Props = {
  onBack: () => void;
  onOpenPolicy: () => void;
  onOpenLicenses: () => void;
};

/**
 * S29 / S36 «عن التطبيق» (feature 7, spec FR-020, FR-021, FR-024): the app, three rows, and the
 * «المصادر» card that opens and closes in place.
 */
export function AboutScreen({ onBack, onOpenPolicy, onOpenLicenses }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [noEmail, setNoEmail] = useState(false);
  const card = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];
  const divider = { borderBottomWidth: 1, borderBottomColor: colors.tint };
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title={ABOUT_TITLE}
        titleColor="ink"
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View
          style={styles.app}
          accessible
          accessibilityLabel={`${APP_NAME}، ${versionText()} · مجاني`}
        >
          <Image
            source={require('../assets/taha-icon.png')}
            style={styles.icon}
            accessible={false}
          />
          <View style={styles.appText}>
            <AppText size={18} weight={700}>
              {APP_NAME}
            </AppText>
            <AppText size={13} color={colors.muted}>
              {`${versionText()} · مجاني`}
            </AppText>
          </View>
        </View>

        <View style={[card, styles.rows]}>
          <Row label={POLICY_ROW} onPress={onOpenPolicy} style={divider} />
          <Row label={LICENSES_ROW} onPress={onOpenLicenses} style={divider} />
          <Row
            icon="warning"
            label={REPORT_ROW}
            line={REPORT_LINE}
            onPress={async () => {
              if (!(await openReport())) setNoEmail(true);
            }}
          />
        </View>

        <View style={[card, styles.sources]}>
          <Pressable
            accessible
            accessibilityRole="button"
            accessibilityLabel={`${SOURCES_TITLE}، ${sourcesLine()}`}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(o => !o)}
            style={styles.sourcesHead}
          >
            <Icon name="open" size={20} color={colors.primary} />
            <View style={styles.grow}>
              <AppText size={15}>{SOURCES_TITLE}</AppText>
              <AppText size={12} color={colors.muted}>
                {sourcesLine()}
              </AppText>
            </View>
            <Icon
              name={open ? 'chevronUp' : 'chevronDown'}
              size={18}
              color={colors.nav}
            />
          </Pressable>
          {open ? (
            <View style={[styles.list, { borderTopColor: colors.tint }]}>
              {sources.map((source, i) => (
                <View
                  key={source.use}
                  accessible
                  accessibilityLabel={`${source.use}، ${source.name}، ${source.license}`}
                  style={[styles.source, i < sources.length - 1 && divider]}
                >
                  <AppText size={12} color={colors.muted}>
                    {source.use}
                  </AppText>
                  <AppText size={15} weight={600}>
                    {source.name}
                  </AppText>
                  {source.license ? (
                    <AppText size={12} color={colors.primary}>
                      {source.license}
                    </AppText>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <Modal
        visible={noEmail}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNoEmail(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            onPress={() => setNoEmail(false)}
            style={[StyleSheet.absoluteFill, styles.backdrop]}
          />
          <View
            accessibilityViewIsModal
            style={[styles.sheet, { backgroundColor: colors.card }]}
          >
            <PressableTarget
              width={44}
              height={44}
              accessibilityLabel="قفل"
              onPress={() => setNoEmail(false)}
              style={styles.close}
            >
              <Icon name="close" size={20} color={colors.muted} />
            </PressableTarget>
            <AppText size={15} selectable style={styles.message}>
              {NO_EMAIL_MESSAGE.replace(SUPPORT_EMAIL, '')}
              <AppText size={15} weight={700} selectable>
                {SUPPORT_EMAIL}
              </AppText>
            </AppText>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Row({
  icon,
  label,
  line,
  onPress,
  style,
}: {
  icon?: IconName;
  label: string;
  line?: string;
  onPress: () => void;
  style?: object;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={line ? `${label}، ${line}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        style,
        pressed && { backgroundColor: colors.tint },
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={colors.primary} /> : null}
      <View style={styles.grow}>
        <AppText size={15}>{label}</AppText>
        {line ? (
          <AppText size={12} color={colors.muted}>
            {line}
          </AppText>
        ) : null}
      </View>
      <Icon name="forward" size={16} color={colors.nav} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 24 },
  app: {
    marginTop: 4,
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  icon: { width: 64, height: 64, borderRadius: 14 },
  appText: { gap: 2 },
  card: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  rows: { marginTop: 18 },
  sources: { marginTop: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  grow: { flex: 1, gap: 2 },
  sourcesHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 56,
  },
  list: { borderTopWidth: 1 },
  source: { paddingVertical: 12, paddingHorizontal: 16, gap: 3 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(10,8,4,0.55)' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 4,
  },
  close: {
    alignSelf: 'flex-end',
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: { lineHeight: 24 },
});
