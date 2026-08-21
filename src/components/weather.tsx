import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colour, space, radius, typeFor } from '../theme';
import { useLang } from '../i18n';
import { Icon } from './icon';
import type { WeatherState } from '../weather';
import type { LocationState } from '../weather/location';

/**
 * The weather card on the Season screen.
 *
 * It is deliberately the quietest thing on that screen. Weather is context, not
 * instruction: it tells a gardener what today feels like so the seasonal advice
 * above it lands, and it must never look like a task. Nothing here is coloured
 * as a warning, nothing animates, and a failure renders as a single grey line
 * rather than an error.
 *
 * The whole component renders `null` when there is nothing honest to show, which
 * is the correct behaviour for a feature that is allowed to be absent.
 */

export function WeatherCard({
  weather,
  location,
  onRequest,
}: {
  weather: WeatherState;
  location: LocationState;
  onRequest: () => void;
}) {
  const { t, lang } = useLang();
  const scale = typeFor(lang);
  const s = useMemo(() => makeStyles(scale), [scale]);

  // Not asked yet: a single tappable line explaining what it buys and what it
  // costs. Never a permission dialog on launch — a prompt before the user has
  // seen the value is how you train people to press Deny.
  if (location.status === 'idle') {
    return (
      <Pressable onPress={onRequest} accessibilityRole="button">
        {({ pressed }) => (
          <View style={[s.invite, pressed && { opacity: 0.6 }]}>
            <Icon name="location" size={16} color={colour.textMuted} />
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={s.inviteTitle}>{t.weatherEnable}</Text>
              <Text style={s.inviteBody}>{t.weatherEnableBody}</Text>
            </View>
          </View>
        )}
      </Pressable>
    );
  }

  if (location.status === 'asking' || weather.status === 'loading') {
    return (
      <View style={s.quiet}>
        <Text style={s.quietText}>{t.locationFinding}</Text>
      </View>
    );
  }

  // Declined, or the OS could not produce a fix. Say so once, plainly, and make
  // clear the app is not broken — then never mention it again.
  if (location.status === 'denied' || location.status === 'unavailable') {
    return (
      <View style={s.quiet}>
        <Text style={s.quietTitle}>{t.locationDenied}</Text>
        <Text style={s.quietText}>{t.locationDeniedBody}</Text>
      </View>
    );
  }

  if (weather.status === 'unavailable') {
    return (
      <View style={s.quiet}>
        <Text style={s.quietText}>{t.weatherUnavailable}</Text>
      </View>
    );
  }

  if (weather.status !== 'ready') return null;

  const w = weather.weather;
  const condition = t.weatherCodes[w.conditionKey] ?? t.weatherCodes.unknown;

  const stats = [
    w.feelsLikeC !== undefined
      ? { icon: 'thermometer' as const, label: t.weatherFeelsLike, value: t.weatherTemp(w.feelsLikeC) }
      : undefined,
    w.humidityPercent !== undefined
      ? { icon: 'humidity' as const, label: t.weatherHumidity, value: t.weatherPercent(w.humidityPercent) }
      : undefined,
    w.precipitationMm !== undefined
      ? { icon: 'weatherRain' as const, label: t.weatherRainToday, value: t.weatherMm(w.precipitationMm) }
      : undefined,
    w.windKmh !== undefined
      ? { icon: 'wind' as const, label: t.weatherWind, value: t.weatherKmh(w.windKmh) }
      : undefined,
  ].filter(Boolean) as { icon: 'thermometer' | 'humidity' | 'weatherRain' | 'wind'; label: string; value: string }[];

  return (
    <View style={s.card}>
      <View style={s.head}>
        <Icon name={w.icon} size={34} color={colour.text2} />
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={s.temp}>{t.weatherTemp(w.temperatureC)}</Text>
          <Text style={s.condition}>{condition}</Text>
        </View>
        {(w.highC !== undefined || w.lowC !== undefined) && (
          <View style={s.range}>
            {w.highC !== undefined && (
              <Text style={s.rangeText}>
                {t.weatherHigh} {t.weatherTemp(w.highC)}
              </Text>
            )}
            {w.lowC !== undefined && (
              <Text style={s.rangeText}>
                {t.weatherLow} {t.weatherTemp(w.lowC)}
              </Text>
            )}
          </View>
        )}
      </View>

      {!!stats.length && (
        <View style={s.stats}>
          {stats.map((st) => (
            <View key={st.label} style={s.stat}>
              <Icon name={st.icon} size={13} color={colour.textFaint} />
              <Text style={s.statValue}>{st.value}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Stale is worth saying — a gardener deciding whether to water wants to
          know this reading is an hour old and the sky has changed since. */}
      {weather.stale && <Text style={s.stale}>{t.weatherOffline}</Text>}
    </View>
  );
}

const makeStyles = (scale: ReturnType<typeof typeFor>) =>
  StyleSheet.create({
    card: {
      backgroundColor: colour.surface,
      borderRadius: radius.card,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      gap: space.md,
    },
    head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    temp: { ...scale.title, color: colour.text },
    condition: { ...scale.small, color: colour.textMuted },
    range: { alignItems: 'flex-end', gap: 1 },
    rangeText: { ...scale.caption, color: colour.textFaint },

    stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg },
    stat: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
    statValue: { ...scale.label, color: colour.text2 },
    statLabel: { ...scale.caption, color: colour.textFaint },

    stale: { ...scale.caption, color: colour.textFaint },

    invite: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      backgroundColor: colour.surface2,
      borderRadius: radius.card,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
    inviteTitle: { ...scale.bodyStrong, color: colour.text },
    inviteBody: { ...scale.caption, color: colour.textMuted },

    quiet: {
      backgroundColor: colour.surface2,
      borderRadius: radius.card,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
      gap: 1,
    },
    quietTitle: { ...scale.bodyStrong, color: colour.text },
    quietText: { ...scale.small, color: colour.textMuted },
  });
