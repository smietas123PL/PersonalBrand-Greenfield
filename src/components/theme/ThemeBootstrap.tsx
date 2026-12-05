import { DEFAULT_THEME } from './types';
/** Static, deterministic bootstrap. No dynamic content, network calls or identifiers. */
export const THEME_STORAGE_KEY='pbg-theme';
export const THEME_BOOTSTRAP=`(function(){var t='${DEFAULT_THEME}';try{var v=localStorage.getItem('${THEME_STORAGE_KEY}');if(v==='adaptive'||v==='light'||v==='dark')t=v;}catch{}document.documentElement.setAttribute('data-theme',t);}());`;

export function ThemeBootstrap(){
  return <script>{THEME_BOOTSTRAP}</script>;
}
