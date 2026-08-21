import { useCallback, useState } from 'react';
import * as Location from 'expo-location';

/**
 * Device location, for weather and nothing else.
 *
 * ## The privacy position, stated plainly
 *
 * `docs/00-product/06-success-metrics.md` and the security doc both say: no
 * precise coordinates, climate zone only. Using device GPS is a **deliberate
 * override of that rule**, chosen by Bappaditya on 2026-08-18 over a city
 * picker, and it should be recorded in the decision log rather than discovered
 * later in a diff.
 *
 * What the override does not license is carelessness, so:
 *
 *  - **Coordinates are rounded to 0.1° before they leave this module** — roughly
 *    11 km, which is far finer than weather varies and far coarser than a home
 *    address. The precise fix is never returned to a caller, never logged, and
 *    never written to disk.
 *  - **Nothing is persisted.** The rounded pair lives in React state for the
 *    lifetime of the session and is gone on restart. The user re-grants, or
 *    does not.
 *  - **Permission is asked once, on a tap, in context** — never on launch. A
 *    permission dialog before the user has seen what it buys them is how you
 *    train people to press Deny.
 *  - **Denial is a supported state, not a degraded one.** Every screen renders
 *    identically without it. The only thing missing is the weather card.
 *
 * The climate zone is *not* derived here. It would be easy to guess one from a
 * latitude and it would be wrong: the zone taxonomy is an unaccepted proposal
 * (ADR-0005) and its resolution mechanism is meant to be an offline pincode
 * table that does not exist yet. Guessing a zone would be inventing exactly the
 * kind of fact this project refuses to invent.
 */

/** ~11 km. Enough for weather, useless for finding anybody. */
const PRECISION = 1;

export type Coords = { lat: number; lon: number };

export type LocationState =
  | { status: 'idle' }
  | { status: 'asking' }
  | { status: 'granted'; coords: Coords }
  | { status: 'denied' }
  | { status: 'unavailable' };

const coarsen = (n: number) => Number(n.toFixed(PRECISION));

export function useDeviceLocation() {
  const [state, setState] = useState<LocationState>({ status: 'idle' });

  const request = useCallback(async () => {
    setState({ status: 'asking' });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState({ status: 'denied' });
        return;
      }
      // Lowest accuracy the platform offers. We are about to throw away three
      // decimal places anyway, and low accuracy is dramatically cheaper on
      // battery — it uses the network fix rather than waking the GPS radio.
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Lowest,
      });
      setState({
        status: 'granted',
        coords: { lat: coarsen(pos.coords.latitude), lon: coarsen(pos.coords.longitude) },
      });
    } catch {
      // Location services off at the OS level, no fix available indoors, or the
      // module is missing in this build. All the same to the user: no weather,
      // everything else works.
      setState({ status: 'unavailable' });
    }
  }, []);

  const clear = useCallback(() => setState({ status: 'idle' }), []);

  return { state, request, clear };
}
