'use client';
import { createContext, use, useMemo, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { DEFAULT_THEME, type Theme } from './types';

const KEY='pbg-theme';
const EVENT='pbg-theme-change';
function isTheme(value:unknown):value is Theme {return value==='adaptive'||value==='light'||value==='dark';}
// A document-lifetime store survives client navigation, even with denied storage.
// Seed lazily from the pre-paint bootstrap; never share a preference on the server.
let preference:Theme|undefined;
function snapshot():Theme {
  if(preference===undefined){
    const value=document.documentElement.getAttribute('data-theme');
    preference=isTheme(value)?value:DEFAULT_THEME;
  }
  return preference;
}
function synchronizeDocument(){
  document.documentElement.setAttribute('data-theme',snapshot());
}
function serverSnapshot():Theme {return DEFAULT_THEME;}
function subscribe(listener:()=>void){
  window.addEventListener(EVENT,listener);
  return ()=>window.removeEventListener(EVENT,listener);
}
/** Explicit selection works even if browser storage is disabled or full. */
function selectTheme(theme:Theme){
  if(!isTheme(theme))return;
  preference=theme;
  synchronizeDocument();
  try{window.localStorage.setItem(KEY,theme);}catch{/* Keep the current document preference. */}
  window.dispatchEvent(new Event(EVENT));
}
type ThemeValue={theme:Theme;setTheme:(theme:Theme)=>void};
const Context=createContext<ThemeValue|null>(null);
export function ThemeProvider({children}:{children:ReactNode}){
  const pathname=usePathname();
  const theme=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
  // Next can reconcile html attributes on locale changes. Restore before paint.
  useLayoutEffect(()=>{synchronizeDocument();},[pathname]);
  const value=useMemo(()=>({theme,setTheme:selectTheme}),[theme]);
  return <Context value={value}>{children}</Context>;
}
export function useTheme():ThemeValue{
  const value=use(Context);
  if(!value)throw new Error('ThemeProvider missing');
  return value;
}
