import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { Vibration } from 'react-native';
import { dhikr, groups } from '../../src/adhkar/data';
import {
  adhkarRef,
  at,
  card,
  DAY,
  renderAdhkar,
  setUp,
  tearDown,
} from './adhkarHarness';

// T030 (US4, FR-016–FR-018).
describe('Hisn al-Muslim (S34, S35)', () => {
  beforeEach(() => {
    jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    setUp(at(DAY, 10));
  });
  afterEach(tearDown);

  it('S34: header, six chips, 16 closed groups with their counts, the credit, no search', async () => {
    await renderAdhkar({ name: 'Hisn' });
    expect(screen.getByText('١٣٢ باب · ٢٦٧ ذكر')).toBeOnTheScreen();
    expect(screen.queryByText('المفضلة')).toBeNull();
    for (const label of [
      'الصباح والمساء',
      'النوم',
      'بعد الصلاة',
      'الاستخارة',
      'الكرب',
      'السفر',
    ])
      expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
    expect(groups).toHaveLength(16);
    expect(
      screen.getByLabelText('الاستيقاظ واللباس والبيت، ١١ باب'),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('الوسوسة والشيطان والذنب، ٧ باب'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText('الدعاء للناس، ١١ باب')).toBeOnTheScreen();
    expect(screen.getByLabelText('أحوال متفرقة، ١٠ باب')).toBeOnTheScreen();
    expect(screen.getByLabelText('الذكر والاستغفار، ٥ باب')).toBeOnTheScreen();
    for (const g of groups)
      expect(
        screen.getByLabelText(new RegExp(`^${g.name}،`)).props
          .accessibilityState,
      ).toMatchObject({ expanded: false });
    expect(
      screen.getByText(/للشيخ سعيد بن علي بن وهف القحطاني/),
    ).toBeOnTheScreen();
    expect(screen.queryByLabelText('بحث')).toBeNull();
  });

  it('a group opens in place with its chapters and count words, and closes again', async () => {
    await renderAdhkar({ name: 'Hisn' });
    const group = screen.getByLabelText('الأولاد والمرض، ٧ باب');
    await fireEvent.press(group);
    expect(group.props.accessibilityState).toMatchObject({ expanded: true });
    expect(
      screen.getByLabelText('باب ٤٧، تهنئة المولود له وجوابه، ذكر واحد'),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('باب ٤٩، الدعاء للمريض في عيادته، ذكران'),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText(/^باب ٥١، .*، ٣ أذكار$/)).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/^باب /)).toHaveLength(7);
    await fireEvent.press(group);
    expect(screen.queryAllByLabelText(/^باب /)).toHaveLength(0);
  });

  it('a chip opens its chapter', async () => {
    await renderAdhkar({ name: 'Hisn' });
    await fireEvent.press(screen.getByRole('button', { name: 'الكرب' }));
    expect(adhkarRef.getCurrentRoute()?.params).toEqual({ chapter: 35 });
  });

  it('S35 chapter 49: header, «مرة واحدة», a counter, the reference, the next chapter', async () => {
    await renderAdhkar({ name: 'HisnChapter', params: { chapter: 49 } });
    expect(screen.getByText('الدعاء للمريض في عيادته')).toBeOnTheScreen();
    expect(screen.getByText('حصن المسلم · باب ٤٩ · ذكران')).toBeOnTheScreen();
    expect(
      screen.getByText('الذكر اللي بيتكرر، اضغط على العدّاد عشان تعدّ'),
    ).toBeOnTheScreen();
    expect(card(147).getByText('مرة واحدة')).toBeOnTheScreen();
    expect(card(147).queryByRole('button', { name: /عدّ:/ })).toBeNull();
    expect(card(147).getByText(dhikr(147).text)).toBeOnTheScreen();
    expect(card(147).getByText(dhikr(147).reference)).toBeOnTheScreen();
    expect(card(147).getByText('الفضل والتخريج')).toBeOnTheScreen();
    expect(card(148).getByText('٠ / ٧')).toBeOnTheScreen();

    // Tapping the text counts (FR-018), up to 7, then «تم».
    for (let i = 0; i < 8; i++)
      await fireEvent.press(card(148).getByRole('button', { name: /عدّ:/ }));
    expect(card(148).getByText('تم')).toBeOnTheScreen();

    const nextCard = screen.getByLabelText('الباب الجاي، ٥٠، فضل عيادة المريض');
    expect(within(nextCard).getByText('الباب الجاي · ٥٠')).toBeOnTheScreen();
    await fireEvent.press(nextCard);
    expect(adhkarRef.getCurrentRoute()?.params).toEqual({ chapter: 50 });
    // «replace»: back from 50 does not return to 49.
    expect(adhkarRef.getRootState()!.routes.map(r => r.name)).toEqual([
      'HisnChapter',
    ]);
  });

  it('chapter counters are their own, apart from the tabs', async () => {
    await renderAdhkar({ name: 'HisnChapter', params: { chapter: 27 } });
    await fireEvent.press(card(76).getByRole('button', { name: /عدّ:/ }));
    expect(card(76).getByText('١ / ٣')).toBeOnTheScreen();
    await act(async () => adhkarRef.navigate('Adhkar'));
    expect(card(76).getByText('٠ / ٣')).toBeOnTheScreen();
  });

  it('chapter 132 has no «الباب الجاي»', async () => {
    await renderAdhkar({ name: 'HisnChapter', params: { chapter: 132 } });
    expect(screen.queryByLabelText(/^الباب الجاي/)).toBeNull();
  });

  it('69 in its chapter opens the order mode for the chapter', async () => {
    await renderAdhkar({ name: 'HisnChapter', params: { chapter: 25 } });
    await fireEvent.press(
      card(69).getByRole('button', { name: /عدّ في السبحة/ }),
    );
    expect(adhkarRef.getCurrentRoute()?.params).toEqual({
      sequence: 'chapter:69',
    });
  });
});
