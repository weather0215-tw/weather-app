import { SvgIcon, type IconProps } from './Icon';
import { bootstrapSvg, remixSvg } from './generated';

export type { IconProps } from './Icon';

export type RemixIconName = keyof typeof remixSvg;
export type BootstrapIconName = keyof typeof bootstrapSvg;

export interface RemixIconProps extends IconProps {
  name: RemixIconName;
}

export interface BootstrapIconProps extends IconProps {
  name: BootstrapIconName;
}

/** Remix Icon 的統一入口；尺寸與顏色走 theme token。 */
export function RemixIcon({ name, ...props }: RemixIconProps) {
  return <SvgIcon xml={remixSvg[name] ?? remixSvg['question-line']} {...props} />;
}

/** Bootstrap Icons 的統一入口；尺寸與顏色走 theme token。 */
export function BootstrapIcon({ name, ...props }: BootstrapIconProps) {
  return <SvgIcon xml={bootstrapSvg[name]} {...props} />;
}
