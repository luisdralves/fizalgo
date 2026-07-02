export const colorHueFromId = (id: string) => (360 * Number(`0x${id.split('-')[0]}`)) / Number('0xffffffff');

// The filled swatch used across badges/chips is hsl(hue 100% 40%). Pick readable text by that
// swatch's WCAG relative luminance: dark text once the background crosses the ~0.179 midpoint
// between black and white contrast (so bright yellows/greens get black, dark reds/blues get white).
const filledSaturation = 1;
const filledLightness = 0.4;

const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);

export const hueNeedsDarkText = (hue: number) => {
  const chroma = (1 - Math.abs(2 * filledLightness - 1)) * filledSaturation;
  const sextant = (((hue % 360) + 360) % 360) / 60;
  const second = chroma * (1 - Math.abs((sextant % 2) - 1));
  const base = filledLightness - chroma / 2;
  const [r, g, b] = (
    sextant < 1
      ? [chroma, second, 0]
      : sextant < 2
        ? [second, chroma, 0]
        : sextant < 3
          ? [0, chroma, second]
          : sextant < 4
            ? [0, second, chroma]
            : sextant < 5
              ? [second, 0, chroma]
              : [chroma, 0, second]
  ).map(channel => channel + base);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.179;
};
