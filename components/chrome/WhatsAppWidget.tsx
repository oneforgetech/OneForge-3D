'use client';

import { useEffect, useState } from 'react';
import { IconClose } from '@/components/ui/icons';
import { WHATSAPP_COMMUNITY_URL } from '@/lib/church';
import styles from './WhatsAppWidget.module.css';

const KEY = 'of-wa-closed-until';
const DELAY_MS = 10_000;
const QUIET_MS = 3 * 24 * 60 * 60 * 1000; // closed once: stay away for 3 days (per browser)

function quietUntil(): number {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

/** Floating "Join our community" WhatsApp button: every page, appears after 10 s, closable for 3 days. */
export function WhatsAppWidget() {
  const [shown, setShown] = useState(false);
  const [nearFooter, setNearFooter] = useState(false);

  useEffect(() => {
    if (Date.now() < quietUntil()) return;
    const id = window.setTimeout(() => setShown(true), DELAY_MS);
    return () => {
      window.clearTimeout(id);
      setShown(false);
    };
  }, []);

  // Fixed position means it never scrolls away on its own: step aside once the
  // footer's own copyright/links row is close, so it stops sitting on top of it.
  useEffect(() => {
    const bar = document.getElementById('footer-bar');
    if (!bar) return;
    const observer = new IntersectionObserver(([entry]) => setNearFooter(entry.isIntersecting), { rootMargin: '0px 0px 120px 0px' });
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  if (!shown) return null;

  const close = () => {
    try {
      localStorage.setItem(KEY, String(Date.now() + QUIET_MS));
    } catch {
      /* storage blocked: it simply comes back next visit */
    }
    setShown(false);
  };

  return (
    <aside className={`${styles.widget} ${nearFooter ? styles.nearFooter : ''}`} aria-label="WhatsApp community">
      <div className={styles.callout}>
        <a className={styles.calloutLink} href={WHATSAPP_COMMUNITY_URL} target="_blank" rel="noopener noreferrer" data-cursor="Join">
          Join our community
        </a>
        <button type="button" className={styles.close} onClick={close} aria-label="Close the WhatsApp community pop-up">
          <IconClose size={14} />
        </button>
      </div>
      <a
        className={styles.icon}
        href={WHATSAPP_COMMUNITY_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Join the ONEFORGE community on WhatsApp"
        data-cursor="Join"
      >
        <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      </a>
    </aside>
  );
}
