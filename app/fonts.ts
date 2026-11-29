// app/fonts.ts
import {Audiowide} from 'next/font/google';

export const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-audiowide', // optional, for Tailwind
});
