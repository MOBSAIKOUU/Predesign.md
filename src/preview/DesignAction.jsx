/** Keeps the action's material and selectable content within the same element-color scope. */
import SelectableElement from './SelectableElement';
import { getContrastingText } from './previewTheme';

export default function DesignAction({
  element,
  className,
  contentClassName,
  children,
  ...selection
}) {
  const overrides = element.styles ?? {};
  return (
    <div
      className={className}
      data-design-action
      style={{
        backgroundColor: overrides.backgroundColor,
        color: overrides.textColor,
        ...(overrides.accentColor
          ? {
              '--preview-accent': overrides.accentColor,
              '--preview-accent-text': getContrastingText(overrides.accentColor),
            }
          : {}),
      }}
    >
      <SelectableElement element={element} {...selection} className={contentClassName}>
        {children}
      </SelectableElement>
    </div>
  );
}
