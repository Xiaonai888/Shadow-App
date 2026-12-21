import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, BackHandler, Image, Pressable, ScrollView,
  StatusBar, Text, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import registry from './feature-registry.json';
import { StoriesHeader, PageHeader, ShadowFooter } from './src/ui/ShadowChrome';
import { light, dark, labels, languages, previewStyles, type Language } from './src/ui/theme';

// Fixed existing HTTPS endpoint verified in Web-React-2/src/config/api.js.
// Stage 1A is deliberately anonymous and read-only. No token, login or unlock.
const API = 'https://shadow-backend-kucw.onrender.com';
const CATALOGUE_PATH = '/api/public/stories?story_type=novel&limit=5&sort=latest';
const FETCH_INTERVAL = 60_000;
type Tab = 'read' | 'author' | 'progress';
type Novel = { id: string; title: string; cover: string | null; author: string };
type CatalogueState = 'idle' | 'loading' | 'ready' | 'error';

function httpsImage(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function parseCatalogue(data: unknown): Novel[] {
  if (!data || typeof data !== 'object') throw new Error('INVALID_RESPONSE');
  const result = data as { ok?: unknown; stories?: unknown };
  if (result.ok !== true || !Array.isArray(result.stories)) throw new Error('INVALID_RESPONSE');
  // The server is authoritative. Also exclude unknown/adult and non-novel items
  // in this limited anonymous smoke test. Do not download episode content.
  return result.stories.slice(0, 5).flatMap((item): Novel[] => {
    if (!item || item.is_adult !== false || item.story_type !== 'novel' ||
        typeof item.id !== 'string' || typeof item.title !== 'string') return [];
    return [{
      id: item.id,
      title: item.title,
      cover: httpsImage(item.cover_url),
      author: typeof item.author_page?.page_name === 'string' ? item.author_page.page_name : '',
    }];
  });
}

const SAMPLE = [
  'ពន្លឺព្រះអាទិត្យនៅពេលព្រឹកបានរំលេចលើទំព័រសៀវភៅមួយដែលទុកនៅក្បែរបង្អួច។ នាងបើកភ្នែកឡើង រួចចាប់ផ្ដើមអានទំព័រដំបូងដោយស្ងប់ស្ងាត់។',
  'នៅខាងក្រៅ ខ្យល់បក់ស្រាលៗ។ រាល់ពាក្យក្នុងសៀវភៅធ្វើឱ្យនាងនឹកឃើញថា សូម្បីតែការចាប់ផ្ដើមដ៏តូចមួយ ក៏អាចនាំទៅកាន់ដំណើរដ៏វែងឆ្ងាយបាន។',
  'នាងញញឹម ហើយបន្តអាន។ ថ្ងៃនេះគ្រាន់តែជាទំព័រដំបូងនៃរឿងថ្មីមួយប៉ុណ្ណោះ។',
];
type Notice = { kind: 'wait' | 'empty' | 'error'; code?: string } | null;
type Styles = ReturnType<typeof previewStyles>;
function Action({ label, onPress, styles, disabled = false }: {
  label: string; onPress: () => void; disabled?: boolean; styles: Styles;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
      onPress={onPress} style={({ pressed }) => [styles.button, (disabled || pressed) && styles.dim]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}
function PreviewControl({ label, selected, onPress, styles }: {
  label: string; selected?: boolean; onPress: () => void; styles: Styles;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected:!!selected}}
    onPress={onPress} style={[styles.control, selected && styles.controlSelected]}>
    <Text style={[styles.controlText, selected && styles.controlTextSelected]}>{label}</Text>
  </Pressable>;
}

function ShadowPreview() {
  const [tab, setTab] = useState<Tab>('read');
  const [reading, setReading] = useState(false);
  const [large, setLarge] = useState(false);
  const [novels, setNovels] = useState<Novel[]>([]);
  const [selected, setSelected] = useState<Novel | null>(null);
  const [catalogue, setCatalogue] = useState<CatalogueState>('idle');
  const [notice, setNotice] = useState<Notice>(null);
  // Development-only controls, not the production saved account preference.
  const [isDark, setIsDark] = useState(false);
  const [language, setLanguage] = useState<Language>('km');
  const theme = isDark ? dark : light;
  const t = labels(language);
  const styles = useMemo(() => previewStyles(theme), [theme]);
  const inFlight = useRef<AbortController | null>(null);
  const lastAttempt = useRef(0);

  useEffect(() => () => inFlight.current?.abort(), []);
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (reading) { setReading(false); return true; }
      if (tab !== 'read') { setTab('read'); return true; }
      return false;
    });
    return () => subscription.remove();
  }, [reading, tab]);

  async function loadCatalogue() {
    if (inFlight.current) return;
    const now = Date.now();
    if (now - lastAttempt.current < FETCH_INTERVAL) {
      setNotice({kind:'wait'});
      return;
    }
    lastAttempt.current = now;
    const controller = new AbortController();
    inFlight.current = controller;
    const timer = setTimeout(() => controller.abort(), 20_000);
    setCatalogue('loading');
    setNotice(null);
    try {
      const res = await fetch(API + CATALOGUE_PATH, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('HTTP_' + res.status);
      const items = parseCatalogue(await res.json());
      if (controller.signal.aborted) return;
      setNovels(items);
      setSelected(null);
      setCatalogue('ready');
      setNotice(items.length ? null : {kind:'empty'});
    } catch (error) {
      const code = error instanceof Error && /^(HTTP_\d+|INVALID_RESPONSE)$/.test(error.message)
        ? error.message : controller.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR';
      setCatalogue('error');
      setNotice({kind:'error',code});
    } finally {
      clearTimeout(timer);
      if (inFlight.current === controller) inFlight.current = null;
    }
  }

  function navigate(next: Tab) {
    setReading(false);
    setTab(next);
  }

  const noticeText = notice?.kind === 'error' ? t.error + ' ' + (notice.code || '') :
    notice?.kind === 'wait' ? t.wait : notice?.kind === 'empty' ? t.empty : '';
  const pageTitle = reading ? t.sampleTitle : tab === 'author' ? t.author : t.progress;
  const root = !reading && tab === 'read';
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {root ? <StoriesHeader theme={theme} labels={t} isDark={isDark} /> :
        <PageHeader theme={theme} title={pageTitle} backLabel={t.back}
          onBack={() => reading ? setReading(false) : navigate('read')} />}
      {reading ? (
        <ScrollView style={styles.fill} contentContainerStyle={styles.reader}>
          <Text style={styles.heading}>{t.sampleTitle}</Text>
          <Text style={styles.muted}>{t.sampleWarning}</Text>
          <Pressable accessibilityRole="button" onPress={() => setLarge(!large)} style={styles.outline}>
            <Text style={styles.bold}>{large ? t.normal : t.larger}</Text>
          </Pressable>
          {SAMPLE.map((paragraph, index) => (
            <Text key={index} selectable style={[styles.paragraph, large && styles.largeParagraph]}>{paragraph}</Text>
          ))}
        </ScrollView>
      ) : (
        <ScrollView key={tab} style={styles.fill} contentContainerStyle={styles.content}>
          {tab === 'read' && <>
            <View style={styles.panel}>
              <Text style={styles.bold}>{t.preview} · {registry.release}</Text>
              <Text style={styles.muted}>{t.pending}: {t.genres}, {t.search}, {t.notifications}, {t.manga}, {t.chat}, {t.reels}, {t.discover}, {t.mine}</Text>
              <View style={styles.controls}>
                <PreviewControl styles={styles} label={t.author} onPress={() => navigate('author')} />
                <PreviewControl styles={styles} label={t.progress} onPress={() => navigate('progress')} />
                <PreviewControl styles={styles} selected={isDark} label={isDark ? t.dark : t.light} onPress={() => setIsDark(value => !value)} />
              </View>
              <View style={styles.controls}>
                {languages.map(lang => <PreviewControl key={lang} styles={styles} label={lang.toUpperCase()}
                  selected={language===lang} onPress={() => setLanguage(lang)} />)}
              </View>
            </View>
            <Text style={styles.heading}>{t.read}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{t.sampleTitle}</Text>
              <Text style={styles.muted}>{t.sampleText}</Text>
              <Action styles={styles} label={t.start} onPress={() => setReading(true)} />
            </View>
            <Text style={styles.heading}>{t.catalogue}</Text>
            <Text style={styles.muted}>{t.catalogueDescription}</Text>
            <Action styles={styles} label={catalogue === 'loading' ? t.loading : t.refresh}
              disabled={catalogue === 'loading'} onPress={loadCatalogue} />
            {catalogue === 'loading' ? <ActivityIndicator color={theme.icon} /> : null}
            {noticeText ? <Text accessibilityLiveRegion="polite" style={[styles.muted, notice?.kind==='error' && {color:theme.danger}]}>{noticeText}</Text> : null}
            {novels.map(novel => (
              <View style={styles.story} key={novel.id}>
                {novel.cover ? <Image source={{ uri: novel.cover }} style={styles.cover}
                  resizeMode="cover" accessibilityLabel={t.cover} /> : <View style={styles.cover} />}
                <View style={styles.storyText}>
                  <Text numberOfLines={3} style={styles.bold}>{novel.title}</Text>
                  <Text style={styles.muted} numberOfLines={2}>{novel.author || t.unknownAuthor}</Text>
                  <Pressable accessibilityRole="button" onPress={() => { setSelected(novel); setTab('author'); }}>
                    <Text style={styles.link}>{t.authorOpen}</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </>}
          {tab === 'author' && <>
            <Text style={styles.heading}>{t.author}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{selected?.author || t.unknownAuthor}</Text>
              <Text style={styles.muted}>{selected ? t.authorName : t.authorMissing}</Text>
              <Text style={styles.body}>{t.authPending}</Text>
            </View>
          </>}
          {tab === 'progress' && <>
            <Text style={styles.heading}>{t.progress}</Text>
            <Text style={styles.muted}>Stage {registry.stage} · {registry.release} · {registry.asOf}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{registry.baseline.web.staticRouteDeclarations} · Web route declarations</Text>
              <Text style={styles.body}>{registry.baseline.web.uniqueStaticRoutes} · routes</Text>
              <Text style={styles.body}>{registry.baseline.web.pageFileCount} · pages</Text>
              <Text style={styles.body}>{registry.baseline.backend.routeFileCount} · backend route files</Text>
              <Text style={styles.muted}>{t.inventory}</Text>
            </View>
            {registry.features.map(feature => (
              <View key={feature.id} style={styles.progressRow}>
                <Text style={styles.bold}>{feature.name}</Text>
                <Text style={styles.muted}>{feature.status === 'source_prepared' ? t.sourceReady : t.statusPending}</Text>
              </View>
            ))}
            <Text style={styles.muted}>{t.ledger}</Text>
          </>}
        </ScrollView>
      )}
      {root ? <ShadowFooter theme={theme} labels={t} active="/" enabled={['/']}
        onNavigate={route => { if (route === '/') navigate('read'); }} /> : null}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><ShadowPreview /></SafeAreaProvider>;
}
