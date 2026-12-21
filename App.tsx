import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, BackHandler, Image, Pressable, ScrollView,
  StatusBar, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import registry from './feature-registry.json';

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
const TABS: { id: Tab; label: string }[] = [
  { id: 'read', label: 'អានរឿង' },
  { id: 'author', label: 'អ្នកនិពន្ធ' },
  { id: 'progress', label: 'App Progress' },
];

function Action({ label, onPress, disabled = false }: {
  label: string; onPress: () => void; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, (disabled || pressed) && styles.dim]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

function ShadowPreview() {
  const [tab, setTab] = useState<Tab>('read');
  const [reading, setReading] = useState(false);
  const [large, setLarge] = useState(false);
  const [novels, setNovels] = useState<Novel[]>([]);
  const [selected, setSelected] = useState<Novel | null>(null);
  const [catalogue, setCatalogue] = useState<CatalogueState>('idle');
  const [message, setMessage] = useState('');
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
      setMessage('សូមរង់ចាំ ៦០ វិនាទី រួចសាកម្ដងទៀត។');
      return;
    }
    lastAttempt.current = now;
    const controller = new AbortController();
    inFlight.current = controller;
    const timer = setTimeout(() => controller.abort(), 20_000);
    setCatalogue('loading');
    setMessage('');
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
      setMessage(items.length ? '' : 'មិនមានរឿងសម្រាប់ Preview នេះទេ។');
    } catch (error) {
      const code = error instanceof Error && /^(HTTP_\d+|INVALID_RESPONSE)$/.test(error.message)
        ? error.message : controller.signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR';
      setCatalogue('error');
      setMessage('មិនអាចទាញបញ្ជីរឿងបាន។ ' + code);
    } finally {
      clearTimeout(timer);
      if (inFlight.current === controller) inFlight.current = null;
    }
  }

  function navigate(next: Tab) {
    setReading(false);
    setTab(next);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        {reading ? (
          <Pressable accessibilityRole="button" accessibilityLabel="ត្រឡប់ក្រោយ"
            onPress={() => setReading(false)} style={styles.back}>
            <Text style={styles.backText}>{'<'}</Text>
          </Pressable>
        ) : null}
        <Text style={styles.brand}>SHADOW</Text>
        <Text style={styles.version}>0.1.0</Text>
      </View>
      {reading ? (
        <ScrollView style={styles.fill} contentContainerStyle={styles.reader}>
          <Text style={styles.heading}>ទំព័រដំបូង</Text>
          <Text style={styles.muted}>អត្ថបទគំរូក្នុង App • មិនមែនរឿងដែលបង្ហោះលើ Shadow</Text>
          <Pressable accessibilityRole="button" onPress={() => setLarge(!large)}
            style={styles.outline}>
            <Text style={styles.bold}>{large ? 'ទំហំអក្សរធម្មតា' : 'ពង្រីកអក្សរ A+'}</Text>
          </Pressable>
          {SAMPLE.map((paragraph, index) => (
            <Text key={index} selectable style={[styles.paragraph, large && styles.largeParagraph]}>
              {paragraph}
            </Text>
          ))}
        </ScrollView>
      ) : (
        <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
          {tab === 'read' && <>
            <Text style={styles.heading}>សាកល្បងអានរឿង</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>ទំព័រដំបូង</Text>
              <Text style={styles.muted}>អត្ថបទគំរូ Offline សម្រាប់ពិនិត្យ Scroll និងអក្សរខ្មែរ។</Text>
              <Action label="ចាប់ផ្ដើមអាន" onPress={() => setReading(true)} />
            </View>
            <Text style={styles.heading}>រឿងនៅលើ Shadow</Text>
            <Text style={styles.muted}>Preview បញ្ជីរឿងពិតរហូតដល់ ៥ រឿង។ មិនទាន់អាចអានភាគពិត ឬដោះសោបានទេ។</Text>
            <Action label={catalogue === 'loading' ? 'កំពុងទាញ...' : 'ទាញបញ្ជីរឿង / Refresh'}
              disabled={catalogue === 'loading'} onPress={loadCatalogue} />
            {catalogue === 'loading' ? <ActivityIndicator color="#171717" /> : null}
            {message ? <Text accessibilityLiveRegion="polite" style={styles.muted}>{message}</Text> : null}
            {novels.map(novel => (
              <View style={styles.story} key={novel.id}>
                {novel.cover ? <Image source={{ uri: novel.cover }} style={styles.cover}
                  resizeMode="cover" accessibilityLabel="គម្របរឿង" /> :
                  <View style={styles.cover} />}
                <View style={styles.storyText}>
                  <Text numberOfLines={3} style={styles.bold}>{novel.title}</Text>
                  <Text style={styles.muted} numberOfLines={2}>{novel.author || 'អ្នកនិពន្ធ'}</Text>
                  <Pressable accessibilityRole="button" onPress={() => { setSelected(novel); setTab('author'); }}>
                    <Text style={styles.link}>មើលព័ត៌មានអ្នកនិពន្ធ</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </>}
          {tab === 'author' && <>
            <Text style={styles.heading}>អ្នកនិពន្ធ</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{selected?.author || 'Author Account'}</Text>
              <Text style={styles.muted}>{selected
                ? 'ឈ្មោះសាធារណៈពីបញ្ជីរឿង • មិនមែន Account ដែលបាន Login។'
                : 'មិនទាន់ភ្ជាប់គណនីអ្នកនិពន្ធពិត។'}</Text>
              <Text>Login, Device Verification, Account Switch និង Author Profile នឹងអនុវត្តនៅ Stage 1B–1C។</Text>
            </View>
          </>}
          {tab === 'progress' && <>
            <Text style={styles.heading}>App Development</Text>
            <Text style={styles.muted}>Stage {registry.stage} · {registry.release} · baseline {registry.asOf}</Text>
            <View style={styles.panel}>
              <Text style={styles.bold}>{registry.baseline.web.staticRouteDeclarations} Web route declarations</Text>
              <Text>{registry.baseline.web.uniqueStaticRoutes} unique route paths</Text>
              <Text>{registry.baseline.web.pageFileCount} page files</Text>
              <Text>{registry.baseline.backend.routeFileCount} backend route-directory files</Text>
              <Text style={styles.muted}>ចំនួន Path/File មិនមែនជាចំនួនមុខងារ។ មុខងារនៅសល់ត្រូវផ្ទៀងផ្ទាត់ដោយឡែក។</Text>
            </View>
            {registry.features.map(feature => (
              <View key={feature.id} style={styles.progressRow}>
                <Text style={styles.bold}>{feature.name}</Text>
                <Text style={styles.muted}>{feature.status === 'source_prepared' ? 'Source prepared • device test pending' : 'Pending'}</Text>
              </View>
            ))}
            <Text style={styles.muted}>Source of truth: feature-registry.json — full route/file inventory. No feature is marked device-verified.</Text>
          </>}
        </ScrollView>
      )}
      {!reading ? <View style={styles.tabs}>
        {TABS.map(item => (
          <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }}
            style={[styles.tab, tab === item.id && styles.tabActive]} onPress={() => navigate(item.id)}>
            <Text style={[styles.tabText, tab === item.id && styles.bold]}>{item.label}</Text>
          </Pressable>
        ))}
      </View> : null}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><ShadowPreview /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 58, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dddddd', gap: 12 },
  brand: { color: '#171717', fontWeight: '800', fontSize: 21, letterSpacing: 2, flex: 1 },
  version: { color: '#777777', fontSize: 12 },
  back: { minWidth: 36, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 28, color: '#171717' },
  content: { padding: 16, gap: 12, paddingBottom: 28, width: '100%', maxWidth: 720, alignSelf: 'center' },
  reader: { padding: 20, gap: 18, paddingBottom: 36, width: '100%', maxWidth: 720, alignSelf: 'center' },
  heading: { fontSize: 18, fontWeight: '700', color: '#171717', marginTop: 4 },
  bold: { color: '#171717', fontWeight: '700', fontSize: 15 },
  muted: { color: '#606060', fontSize: 13, lineHeight: 22 },
  panel: { padding: 14, borderColor: '#e1e1e1', borderWidth: 1, borderRadius: 10, gap: 9 },
  button: { minHeight: 46, borderRadius: 8, backgroundColor: '#171717', paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#ffffff', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  dim: { opacity: 0.55 },
  outline: { alignSelf: 'flex-start', minHeight: 44, borderWidth: 1, borderColor: '#dddddd', borderRadius: 8, padding: 10, justifyContent: 'center' },
  paragraph: { fontSize: 18, lineHeight: 35, color: '#171717' },
  largeParagraph: { fontSize: 24, lineHeight: 44 },
  story: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dddddd', paddingVertical: 9, gap: 12 },
  cover: { width: 72, height: 108, backgroundColor: '#eeeeee', borderRadius: 5 },
  storyText: { flex: 1, gap: 5 },
  link: { color: '#654491', fontSize: 13, fontWeight: '600', paddingVertical: 8 },
  progressRow: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#dddddd', paddingVertical: 9, gap: 3 },
  tabs: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#dddddd' },
  tab: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', padding: 6, borderTopWidth: 2, borderColor: 'transparent' },
  tabActive: { borderColor: '#171717' },
  tabText: { color: '#555555', fontSize: 12, textAlign: 'center' },
});
