import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView, Platform, StatusBar } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { colour, space, hairline, typeFor } from './src/theme';
import { LanguageProvider, useLang } from './src/i18n';
import { plants, type Plant } from './src/content';
import { Icon } from './src/components/icon';
import type { IconName } from './src/icons';
import { useDeviceLocation } from './src/weather/location';
import Garden from './src/screens/Garden';
import Season from './src/screens/Season';
import Discover from './src/screens/Discover';
import Shop from './src/screens/Shop';
import type { Product } from './src/shop/catalogue';
import Settings from './src/screens/Settings';
import PlantDetail from './src/screens/PlantDetail';
import Compost from './src/screens/Compost';

/**
 * Five bottom-nav destinations — My Garden, Season, Discover, Shop, Settings.
 * D12 capped this at four because five is tight at 200 % text scale in Bengali.
 * The shop was added on 2026-12-28 as a section in its own right; labels wrap
 * rather than truncate, so check that case before adding a sixth.
 *
 * Navigation is plain state rather than a router library. For a POC with five
 * tabs and one detail screen a router earns nothing, and it is one fewer
 * dependency to fight when this is ported.
 *
 * The tabs carry an icon *and* a label. Never icon-only: these glyphs borrow
 * from a visual idiom the target user may not share, and a bottom bar of five
 * unlabelled pictograms is a guessing game. The icon makes the bar scannable; it
 * does not carry the meaning.
 *
 * 2026-08-18 — the bar was 24pt icons over 14pt labels with 8pt padding all
 * round, which took 64pt of a 640pt screen. It is now 21/11, which is what iOS
 * itself uses, and still clears the 44pt target.
 */

type Tab = 'garden' | 'season' | 'discover' | 'shop' | 'settings';

function Shell() {
  const { t, lang } = useLang();
  const scale = typeFor(lang);
  const [tab, setTab] = useState<Tab>('garden');
  const [detail, setDetail] = useState<Plant | null>(null);
  const [compost, setCompost] = useState(false);
  // Held here so that going back from a care guide opened in the shop returns to
  // the product it was opened from.
  const [product, setProduct] = useState<Product | null>(null);

  // Seeded with the two best-documented plants so the first screen is never
  // empty for someone being shown the app. A real first run starts empty and
  // goes straight to Add Plant.
  const [garden, setGarden] = useState<Plant[]>(() => plants.slice(0, 2));

  // Location lives here rather than in Season, because two screens read it —
  // Season shows the weather, Settings shows and clears the grant — and a second
  // copy of the hook would mean two permission prompts and two answers. It is
  // deliberately session state and never persisted; see weather/location.ts.
  const { state: location, request: requestLocation, clear: clearLocation } = useDeviceLocation();

  const addToGarden = (p: Plant) =>
    setGarden((g) => (g.some((x) => x.id === p.id) ? g : [...g, p]));

  const openDetail = (p: Plant) => setDetail(p);

  const tabs: { key: Tab; label: string; icon: IconName }[] = [
    { key: 'garden', label: t.navGarden, icon: 'garden' },
    { key: 'season', label: t.navSeason, icon: 'season' },
    { key: 'discover', label: t.navDiscover, icon: 'discover' },
    { key: 'shop', label: t.shop, icon: 'shop' },
    { key: 'settings', label: t.navSettings, icon: 'settings' },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.body}>
        {detail ? (
          <PlantDetail plant={detail} onBack={() => setDetail(null)} />
        ) : compost ? (
          <Compost onBack={() => setCompost(false)} />
        ) : tab === 'garden' ? (
          <Garden garden={garden} onOpen={openDetail} onDiscover={() => setTab('discover')} />
        ) : tab === 'season' ? (
          <Season
            garden={garden}
            onOpen={openDetail}
            onDiscover={() => setTab('discover')}
            location={location}
            onRequestLocation={requestLocation}
          />
        ) : tab === 'discover' ? (
          <Discover garden={garden} onAdd={addToGarden} onOpen={openDetail} onOpenCompost={() => setCompost(true)} />
        ) : tab === 'shop' ? (
          <Shop product={product} onProduct={setProduct} onOpenPlant={openDetail} />
        ) : (
          <Settings
            location={location}
            onRequestLocation={requestLocation}
            onClearLocation={clearLocation}
          />
        )}
      </View>

      <View style={s.tabBar}>
        {tabs.map((item) => {
          const active = tab === item.key && !detail && !compost;
          return (
            <Pressable
              key={item.key}
              onPress={() => {
                setDetail(null);
                setCompost(false);
                setProduct(null);
                setTab(item.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={s.tabItem}
            >
              <Icon
                name={item.icon}
                size={21}
                color={active ? colour.primary : colour.textFaint}
              />
              {/* No fixed width and no truncation — Bengali labels run longer
                  than English and must be allowed to wrap. */}
              <Text
                style={[
                  { ...scale.caption, color: colour.textFaint, textAlign: 'center' },
                  active && { color: colour.primary, fontWeight: '600' },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <ExpoStatusBar style="dark" />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Shell />
    </LanguageProvider>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colour.bg,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
  },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: hairline,
    borderTopColor: colour.separator,
    backgroundColor: colour.surface,
    paddingBottom: space.xs,
    paddingTop: space.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    // 44pt floor, but never a fixed height — a Bengali tab label at 200 % scale
    // wraps to two lines and must be allowed to grow.
    minHeight: space.touchMin,
    paddingVertical: space.xs,
    paddingHorizontal: space.xs,
  },
});
