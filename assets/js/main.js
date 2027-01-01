import { initThemeAndNav } from './home/theme-nav.js?v=20261231-1';
import { initMotion } from './home/motion.js?v=20261231-2';
import { initContact } from './home/contact.js?v=20261231-1';
import { initSandbox } from './home/sandbox.js?v=20270101-1';
import { initIdentities } from './home/identities.js?v=20270101-1';

const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
const showToast = (opts) => window.antoUI?.showToast(opts);

initThemeAndNav({ isEn, showToast });
initMotion({ isEn });
initContact({ isEn, showToast });
initSandbox({ isEn });
initIdentities({ isEn });
