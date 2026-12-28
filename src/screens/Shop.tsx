import React, { useMemo } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Pressable } from 'react-native';
import { colour, space, radius, shadow, motion, typeFor } from '../theme';
import { useLang, type Lang } from '../i18n';
import { getPlant, primaryName, type Plant } from '../content';
import { products, rupees, type Product, type ProductKind } from '../shop/catalogue';
import { productArt } from '../shop/art';
import { AppHeader, Banner, Body, Bullets, Card, Group, Heading, Pill, Row } from '../components/ui';
import { PlantImage } from '../components/garden';

/**
 * The shop: exclusive plants and gardening tools.
 *
 * Browse-only. There is no cart, order or payment, and the product page says so
 * rather than showing a button that does nothing.
 *
 * This is a two-column grid where the rest of the app uses grouped lists. People
 * choose a tool or a plant by looking at it, and a 52pt thumbnail in a row does
 * not give them enough to look at.
 */

const SECTIONS: ProductKind[] = ['plant', 'tool'];

const usePrice = () => {
  const { t, lang } = useLang();
  return (p: Product) => (p.priceInr === undefined ? t.shopPriceUnset : rupees(p.priceInr, lang));
};

export default function Shop({
  product,
  onProduct,
  onOpenPlant,
}: {
  /** The open product, or null for the list. */
  product: Product | null;
  onProduct: (p: Product | null) => void;
  onOpenPlant: (p: Plant) => void;
}) {
  return product ? (
    <ProductDetail product={product} onBack={() => onProduct(null)} onOpenPlant={onOpenPlant} />
  ) : (
    <ShopList onOpen={onProduct} />
  );
}

function ShopList({ onOpen }: { onOpen: (p: Product) => void }) {
  const { t, lang, L } = useLang();
  const s = useMemo(() => makeStyles(lang), [lang]);
  const price = usePrice();
  const title: Record<ProductKind, string> = { plant: t.shopPlants, tool: t.shopTools };

  return (
    <View style={s.screen}>
      <AppHeader title={t.shop} subtitle={t.shopBody} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {products.some((p) => p.sample) && (
          <Banner title={t.shopSampleTitle} body={t.shopSampleBody} />
        )}
        {SECTIONS.map((kind) => {
          const items = products.filter((p) => p.kind === kind);
          if (!items.length) return null;
          return (
            <View key={kind} style={s.section}>
              <Heading>{title[kind]}</Heading>
              <View style={s.grid}>
                {items.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => onOpen(p)}
                    accessibilityRole="button"
                    style={({ pressed }) => [s.tile, pressed && { opacity: motion.pressOpacity }]}
                  >
                    <Image
                      source={productArt(p)}
                      resizeMode="contain"
                      accessibilityElementsHidden
                      importantForAccessibility="no"
                      style={s.tileArt}
                    />
                    <Text style={s.name}>{L(p.name)}</Text>
                    <Text style={s.summary}>{L(p.summary)}</Text>
                    <View style={s.tileFoot}>
                      <Text style={s.price}>{price(p)}</Text>
                      {p.sample && <Pill tone="accent">{t.shopSample}</Pill>}
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function ProductDetail({
  product,
  onBack,
  onOpenPlant,
}: {
  product: Product;
  onBack: () => void;
  onOpenPlant: (p: Plant) => void;
}) {
  const { t, lang, L } = useLang();
  const s = useMemo(() => makeStyles(lang), [lang]);
  const price = usePrice();
  const plant = product.plantId ? getPlant(product.plantId) : undefined;

  return (
    <View style={s.screen}>
      <AppHeader
        title={L(product.name) ?? ''}
        subtitle={product.kind === 'plant' ? t.shopPlants : t.shopTools}
        onBack={onBack}
        backLabel={t.back}
      />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Image
            source={productArt(product)}
            resizeMode="contain"
            accessibilityElementsHidden
            importantForAccessibility="no"
            style={s.heroArt}
          />
          {/* A drawing of the kind of thing, not a picture of the item. */}
          <Text style={s.caption}>{t.illustration}</Text>
        </View>

        <Card>
          <View style={s.priceRow}>
            <Text style={s.priceLarge}>{price(product)}</Text>
            {product.sample && <Pill tone="accent">{t.shopSample}</Pill>}
          </View>
          <Body>{L(product.summary)}</Body>
          <Bullets items={product.points.map(L)} />
        </Card>

        {!!product.caution && (
          <Banner tone="fallback" title={t.beCareful} body={L(product.caution)} />
        )}

        {!!plant && (
          <Group header={t.shopCareGuide}>
            <Row
              title={primaryName(plant, lang)}
              leading={<PlantImage plantId={plant.id} size={36} />}
              onPress={() => onOpenPlant(plant)}
            />
          </Group>
        )}

        <Banner title={t.shopNotOpen} />
      </ScrollView>
    </View>
  );
}

const makeStyles = (lang: Lang) => {
  const t = typeFor(lang);
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colour.bg },
    scroll: { paddingHorizontal: space.padScreen, paddingBottom: space.xxl, gap: space.lg },
    section: { gap: space.md },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.gapCard },
    tile: {
      // Two columns with a gutter of about 10pt. Tiles in a row stretch to the
      // taller one; no fixed height, so Bengali and large text can grow.
      width: '48.5%',
      backgroundColor: colour.surface,
      borderRadius: radius.card,
      padding: space.padCard,
      gap: space.xs,
      ...shadow.card,
    },
    tileArt: { width: '100%', height: 116, marginBottom: space.xs },
    name: { ...t.bodyStrong, color: colour.text },
    summary: { ...t.small, color: colour.textMuted },
    tileFoot: {
      marginTop: 'auto',
      paddingTop: space.sm,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space.xs,
    },
    price: { ...t.label, color: colour.text2 },
    hero: { alignItems: 'center', gap: space.xs },
    heroArt: { width: 190, height: 190 },
    caption: { ...t.caption, color: colour.textFaint },
    priceRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space.sm,
    },
    priceLarge: { ...t.h2, color: colour.text },
  });
};
