'use client';
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { DEFAULT_THEME, type Theme } from './types';

const KEY='pbg-theme';
const EVENT='pbg-theme-change';
function isTheme(value:unknown):value is Theme {return value==='adaptive'||value==='light'||value==='dark';}
function snapshot():Theme {
  const value=document.documentElement.getAttribute('data-theme');
  return isTheme(value)?value:DEFAULT_THEME;
}
function serverSnapshot():Theme {return DEFAULT_THEME;}
function subscribe(listener:()=>void){
  window.addEventListener(EVENT,listener);
  return ()=>window.removeEventListener(EVENT,listener);
}
/** Explicit selection works even if browser storage is disabled or full. */
function selectTheme(theme:Theme){
  if(!isTheme(theme))return;
  document.documentElement.setAttribute('data-theme',theme);
  try{window.localStorage.setItem(KEY,theme);}catch{/* Keep the current document preference. */}
  window.dispatchEvent(new Event(EVENT));
}
type ThemeValue={theme:Theme;setTheme:(theme:Theme)=>void};
const Context=createContext<ThemeValue|null>(null);
export function ThemeProvider({children}:{children:ReactNode}){
  const theme=useSyncExternalStore(subscribe,snapshot,serverSnapshot);
  const value=useMemo(()=>({theme,setTheme:selectTheme}),[theme]);
  return <Context value={value}>{children}</Context>;
}
export function useTheme():ThemeValue{
  const value=useContext(Context);
  if(!value)throw new Error('ThemeProvider missing');
  return value;
}
