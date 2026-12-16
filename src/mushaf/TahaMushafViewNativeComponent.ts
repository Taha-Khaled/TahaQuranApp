import type {
  CodegenTypes,
  ColorValue,
  HostComponent,
  ViewProps,
} from 'react-native';
import { codegenNativeComponent } from 'react-native';

/** contracts/native-mushaf.md «View». Implemented in Kotlin (TahaMushafView). */
export type PageChangeEvent = Readonly<{
  /** 1-based, for the current size. */
  page: CodegenTypes.Int32;
  pageCount: CodegenTypes.Int32;
  /** Global index (0–6235) of the page's first ayah. */
  firstAyah: CodegenTypes.Int32;
  /** The first ayah that starts on a later page (6236 on the last page). */
  nextFirstAyah: CodegenTypes.Int32;
}>;

export type LayoutStateEvent = Readonly<{
  /** 'laying-out' | 'ready' */
  state: string;
  pageCount: CodegenTypes.Int32;
}>;

export interface NativeProps extends ViewProps {
  /** dp, 18–44, even. */
  fontSize: CodegenTypes.Int32;
  /** A new `request` jumps to the page where `ayah` (global index) starts. */
  target: Readonly<{ ayah: CodegenTypes.Int32; request: CodegenTypes.Int32 }>;
  textColor?: ColorValue;
  titleFill?: ColorValue;
  titleBorder?: ColorValue;
  /** Title text and the ayah-end numbers (S03). */
  titleText?: ColorValue;
  pageNumberColor?: ColorValue;
  onPageChange?: CodegenTypes.DirectEventHandler<PageChangeEvent>;
  onLayoutState?: CodegenTypes.DirectEventHandler<LayoutStateEvent>;
}

export default codegenNativeComponent<NativeProps>(
  'TahaMushafView',
) as HostComponent<NativeProps>;
