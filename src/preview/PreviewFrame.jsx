/** Chooses the presentation frame declared by the active template, without adding saved device-selection state. */
import MacOSFrame from './MacOSFrame';
import IOSFrame from './IOSFrame';

export default function PreviewFrame({ frameType, children }) {
  return frameType === 'ios' ? (
    <IOSFrame>{children}</IOSFrame>
  ) : (
    <MacOSFrame>{children}</MacOSFrame>
  );
}
