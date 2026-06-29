/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

// Flips MUI's generated CSS (margins, paddings, text-align, etc.) for the app's RTL layout
export const rtlCache = createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] });
