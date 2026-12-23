import React, {createContext, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {light,dark,labels,previewStyles,type Language} from '../ui/theme';
import {loadStories,FETCH_INTERVAL,type Novel,type StoryLanguage} from '../home/catalogue';
type CatalogueState = 'idle' | 'loading' | 'ready' | 'error';
type Notice = {kind:'wait'|'empty'|'error';code?:string}|null;
function useStateModel() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [catalogue, setCatalogue] = useState<CatalogueState>('idle');
  const [notice, setNotice] = useState<Notice>(null);
  const [isDark, setIsDark] = useState(false);
  const [storyLanguage, setStoryLanguage] = useState<StoryLanguage>('km');
  const [language, setLanguage] = useState<Language>('km');
  const theme = isDark ? dark : light;
  const t = labels(language);
  const styles = useMemo(() => previewStyles(theme), [theme]);
  const inFlight = useRef<AbortController | null>(null);
  const lastAttempt = useRef(0);
  useEffect(() => () => inFlight.current?.abort(), []);
  async function requestCatalogue(force:boolean) {
    if (inFlight.current) return;
    const now = Date.now();
    if (now - lastAttempt.current < FETCH_INTERVAL) {setNotice({kind:'wait'});return;}
    lastAttempt.current = now;
    const controller = new AbortController();
    inFlight.current = controller;
    const timer = setTimeout(() => controller.abort(), 20_000);
    setCatalogue('loading');setNotice(null);
    try {
      const items = await loadStories(storyLanguage, controller.signal,force);
      if (controller.signal.aborted) throw new Error('TIMEOUT');
      setNovels(items);setCatalogue('ready');setNotice(items.length ? null : {kind:'empty'});
    } catch (error) {
      const code = error instanceof Error && /^(HTTP_\d+|INVALID_RESPONSE)$/.test(error.message)
        ? error.message : controller.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR';
      setCatalogue('error');setNotice({kind:'error',code});
    } finally {clearTimeout(timer);if (inFlight.current === controller) inFlight.current = null;}
  }
  const loadCatalogue=()=>requestCatalogue(true);
  useEffect(()=>{void requestCatalogue(false);},[storyLanguage]);
  function changeStoryLanguage(lang: StoryLanguage) {
    if(inFlight.current || lang===storyLanguage)return;
    lastAttempt.current=0;setStoryLanguage(lang);setNovels([]);setCatalogue('idle');setNotice(null);
  }
  return {novels,catalogue,notice,isDark,setIsDark,storyLanguage,changeStoryLanguage,language,setLanguage,theme,t,styles,loadCatalogue};
}
const Context = createContext<ReturnType<typeof useStateModel>|null>(null);
export function AppStateProvider({children}:React.PropsWithChildren) {
  const state=useStateModel();return <Context.Provider value={state}>{children}</Context.Provider>;
}
export function useAppState(){const state=useContext(Context);if(!state)throw new Error('APP_STATE_PROVIDER_REQUIRED');return state;}
