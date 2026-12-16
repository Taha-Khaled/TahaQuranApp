import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { AdhanVoice } from '../settings/settings';
import { updateSettings, useSettings } from '../settings/store';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Icon } from '../ui/Icon';
import { PressableTarget } from '../ui/PressableTarget';
import { RoundButton, ScreenHeader } from '../ui/ScreenHeader';
import { SwitchRow } from '../ui/Switch';
import { usePreview } from './usePreview';
import { VOICES, voiceInfo, type VoiceInfo } from './voices';

export const GRADUAL_LABEL = 'علو الصوت يزيد بالتدريج';
export const RESPECT_SILENT_LABEL = 'احترم الوضع الصامت';
export const SILENT_NOTE =
  'لو الموبايل على الصامت، الأذان هيوصلك إشعار من غير صوت. اقفل الاختيار ده لو عايز الأذان يشتغل بصوت دايماً.';

const CHOICES = VOICES.filter(v => v.id !== 'fajr');

/** S24 (FR-018–FR-021): the voice for Dhuhr to Isha, Fajr's own recording, and two switches. */
export function AdhanVoiceScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  const { adhanVoice, adhanGradual, adhanRespectSilent } = useSettings();
  const preview = usePreview();

  const card = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScreenHeader
        title="صوت الأذان"
        titleColor="ink"
        start={
          <RoundButton icon="back" accessibilityLabel="رجوع" onPress={onBack} />
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GroupTitle text="الظهر والعصر والمغرب والعشاء" first />
        <View
          style={card}
          accessibilityRole="radiogroup"
          accessibilityLabel="صوت الأذان"
        >
          {CHOICES.map((voice, i) => (
            <VoiceRow
              key={voice.id}
              voice={voice}
              selected={voice.id === adhanVoice}
              onSelect={() =>
                updateSettings({ adhanVoice: voice.id as AdhanVoice })
              }
              playing={preview.playing === voice.id}
              onPlay={() => preview.toggle(voice.id)}
              divider={i < CHOICES.length - 1}
            />
          ))}
        </View>
        <GroupTitle text="الفجر" />
        <View style={card}>
          <VoiceRow
            voice={voiceInfo('fajr')}
            playing={preview.playing === 'fajr'}
            onPlay={() => preview.toggle('fajr')}
          />
        </View>
        <GroupTitle text="الصوت" />
        <View style={card}>
          <SwitchRow
            label={GRADUAL_LABEL}
            value={adhanGradual}
            onChange={value => updateSettings({ adhanGradual: value })}
            divider
          />
          <SwitchRow
            label={RESPECT_SILENT_LABEL}
            value={adhanRespectSilent}
            onChange={value => updateSettings({ adhanRespectSilent: value })}
          />
        </View>
        <AppText size={12} color={colors.muted} style={styles.note}>
          {SILENT_NOTE}
        </AppText>
      </ScrollView>
    </View>
  );
}

function GroupTitle({
  text,
  first = false,
}: {
  text: string;
  first?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <AppText
      accessibilityRole="header"
      size={13}
      weight={600}
      color={colors.primary}
      style={[styles.group, first && styles.groupFirst]}
    >
      {text}
    </AppText>
  );
}

function VoiceRow({
  voice,
  selected,
  onSelect,
  playing,
  onPlay,
  divider = false,
}: {
  voice: VoiceInfo;
  /** Only the four choices have a radio; Fajr's row has none. */
  selected?: boolean;
  onSelect?: () => void;
  playing: boolean;
  onPlay: () => void;
  divider?: boolean;
}) {
  const { colors } = useTheme();
  const text = (
    <View style={styles.texts}>
      <AppText size={15} weight={600}>
        {voice.title}
      </AppText>
      <AppText size={12} color={colors.muted}>
        {voice.line}
      </AppText>
    </View>
  );
  return (
    <View
      style={[
        styles.row,
        divider && [styles.divider, { borderBottomColor: colors.tint }],
      ]}
    >
      {onSelect ? (
        <Pressable
          accessibilityRole="radio"
          accessibilityLabel={voice.title}
          accessibilityState={{ checked: selected }}
          onPress={onSelect}
          style={styles.choice}
        >
          <View
            style={[
              styles.radio,
              { borderColor: selected ? colors.gold : colors.border },
            ]}
          >
            {selected ? (
              <View style={[styles.dot, { backgroundColor: colors.gold }]} />
            ) : null}
          </View>
          {text}
        </Pressable>
      ) : (
        <View style={styles.choice}>{text}</View>
      )}
      <PressableTarget
        width={44}
        height={44}
        accessibilityRole="button"
        accessibilityLabel={`${playing ? 'وقّف' : 'اسمع'} ${voice.title}`}
        onPress={onPlay}
        style={[
          styles.play,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Icon
          name={playing ? 'stop' : 'play'}
          size={18}
          color={colors.primary}
        />
      </PressableTarget>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingBottom: 24 },
  group: { marginTop: 16, marginBottom: 8, marginHorizontal: 20 },
  groupFirst: { marginTop: 0 },
  card: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  divider: { borderBottomWidth: 1 },
  choice: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  texts: { flex: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  play: {
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { marginTop: 12, marginHorizontal: 20, lineHeight: 20 },
});
