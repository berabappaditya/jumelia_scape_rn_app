import React, { useMemo } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { colour, space, radius, typeFor } from '../theme';
import { useLang, languageOptions, type Lang } from '../i18n';
import { Group, Row, Card, Body, Label, AppHeader } from '../components/ui';
import { Icon } from '../components/icon';
import { appMark } from '../art';
import appJson from '../../app.json';
import type { LocationState } from '../weather/location';

/**
 * Settings.
 *
 * Language sits at the top because journey J4 depends on finding it easily, and
 * switching must never lose data or require a restart.
 *
 * 2026-08-18 — the language list is now **generated from the locale registry**
 * rather than hardcoded. Previously this screen declared its own two-item array,
 * so a third language would have been invisible here even after its strings
 * existed. Adding a locale now makes it appear with the right native name, the
 * right numerals and an honest coverage badge, without this file changing.
 *
 * The badge matters. A language that is 34 % translated should say so before the
 * user picks it, not after they hit an English screen and conclude the app is
 * broken.
 */

export default function Settings({
  location,
  onRequestLocation,
  onClearLocation,
}: {
  location: LocationState;
  onRequestLocation: () => void;
  onClearLocation: () => void;
}) {
  const { t, lang, setLang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);
  const options = useMemo(() => languageOptions(t), [t]);

  // When it is on, the checkmark says so — repeating the row's own title as its
  // value produced a row reading "Weather … Weather ✓".
  const locationValue =
    location.status === 'granted'
      ? undefined
      : location.status === 'asking'
        ? t.locationFinding
        : location.status === 'denied' || location.status === 'unavailable'
          ? t.locationDenied
          : t.locationNotSet;

  return (
    <View style={s.screen}>
      <AppHeader title={t.navSettings} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Identity block. The app saying its own name and version is both useful
            and the natural thing to put at the top of this screen. */}
        <View style={s.identity}>
          <Image source={appMark} style={s.mark} resizeMode="contain" accessibilityElementsHidden />
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={s.appName}>{t.appName}</Text>
            <Text style={s.version}>{appJson.expo.version}</Text>
          </View>
        </View>

        <Group header={t.language}>
          {options.map((o) => {
            const active = lang === (o.code as Lang);
            return (
              <Row
                key={o.code}
                title={o.label}
                // The honest status, in the reader's own language: complete,
                // awaiting review, or a percentage.
                subtitle={o.note}
                strong={active}
                // No chevron: choosing a language happens here, it does not
                // navigate anywhere, and a chevron would promise that it does.
                chevron={false}
                onPress={() => setLang(o.code as Lang)}
                trailing={active ? <Icon name="check" size={16} color={colour.primary} /> : undefined}
              />
            );
          })}
        </Group>

        <Group header={t.location} footer={t.locationPrivacy}>
          <Row
            title={t.weather}
            value={locationValue}
            leading={<Icon name="location" size={17} color={colour.textMuted} />}
            chevron={false}
            onPress={location.status === 'granted' ? undefined : onRequestLocation}
            trailing={
              location.status === 'granted' ? (
                <Icon name="check" size={16} color={colour.primary} />
              ) : undefined
            }
          />
          {location.status === 'granted' && (
            <Row title={t.locationClear} chevron={false} onPress={onClearLocation} />
          )}
        </Group>

        <Card style={{ gap: space.sm }}>
          <Label>{t.about}</Label>
          <Body muted>{t.aboutBody}</Body>
          {/* Kept deliberately short and unmissable. This build is a preview and
              its plant content has not been through horticultural review. */}
          <View style={s.notice}>
            <Text style={s.noticeText}>{t.preview}</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colour.bg },
    scroll: { paddingHorizontal: space.padScreen, paddingBottom: space.xxl, gap: space.xl },
    identity: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    mark: { width: 40, height: 40, borderRadius: radius.md },
    appName: { ...scale.heading, color: colour.text },
    version: { ...scale.caption, color: colour.textFaint },
    notice: {
      backgroundColor: colour.accentSoft,
      borderRadius: radius.row,
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
    },
    noticeText: { ...scale.small, color: colour.accentDeep },
  });
