/** Keeps the header toggle and document color mode in sync while remembering only explicit user choices. */
import { useLayoutEffect, useState } from 'react';
import { applyInterfaceTheme, readInterfaceTheme, saveInterfaceTheme } from './interfaceTheme';

export function useInterfaceTheme() {
  const [interfaceTheme, setInterfaceTheme] = useState(readInterfaceTheme);

  useLayoutEffect(() => {
    applyInterfaceTheme(interfaceTheme);
  }, [interfaceTheme]);

  function toggleInterfaceTheme() {
    const nextTheme = interfaceTheme === 'dark' ? 'light' : 'dark';
    setInterfaceTheme(nextTheme);
    saveInterfaceTheme(nextTheme);
  }

  return { interfaceTheme, toggleInterfaceTheme };
}
