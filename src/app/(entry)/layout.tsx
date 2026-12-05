import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeBootstrap } from '../../components/theme/ThemeBootstrap';
import '../globals.css';

export const metadata: Metadata = {
  title: 'Personal Brand — Preview',
  robots: { index: false, follow: false },
};
export default function EntryLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><ThemeBootstrap /></head><body>{children}</body></html>;
}
