import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { PrimaryButton } from '../ui/Buttons';
import { FirstRunLayout } from './FirstRunLayout';

type Props = {
  onStart: () => void;
};

/** S20: the first screen of a fresh install (FR-003, FR-004). */
export function WelcomeScreen({ onStart }: Props) {
  return (
    <FirstRunLayout
      art={
        <Image
          source={require('../assets/taha-icon.png')}
          style={styles.icon}
          accessible={false}
        />
      }
      title="أهلاً بيك في طه"
      titleSize={26}
      line="القرآن والأذان والأحاديث والأذكار في مكان واحد. مجاني."
      step={0}
      footerGap={16}>
      <PrimaryButton label="يلا نبدأ" onPress={onStart} />
    </FirstRunLayout>
  );
}

const styles = StyleSheet.create({
  icon: { width: 128, height: 128 },
});
