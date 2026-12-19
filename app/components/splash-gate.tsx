'use client';

import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'framer-motion';
import Loading from '@/[locale]/loading';

const KEY = 'khalai-splash-seen';

/** Reusable overlay (still used by the navbar for locale switching). */
export function SplashOverlay() {
  return (
    <div className="fixed inset-0 z-100">
      <Loading />
    </div>
  );
}

export function SplashGate({children}: {children: React.ReactNode}) {
  // Start visible so first-time visitors never see a flash of the page.
  const [show, setShow] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(KEY);
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: treat as first visit */
    }

    const t = setTimeout(() => setShow(false), seen ? 0 : 2400);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* Real content is ALWAYS in the server HTML */}
      {children}

      <AnimatePresence>
        {show && (
          <motion.div
            key="splash"
            className="splash-overlay fixed inset-0 z-100"
            initial={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.4}}>
            <Loading />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}