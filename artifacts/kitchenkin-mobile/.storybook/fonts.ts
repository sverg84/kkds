import { QUICKSAND_FONTS } from "../src";
import regular from "@expo-google-fonts/quicksand/400Regular/Quicksand_400Regular.ttf";
import medium from "@expo-google-fonts/quicksand/500Medium/Quicksand_500Medium.ttf";
import semibold from "@expo-google-fonts/quicksand/600SemiBold/Quicksand_600SemiBold.ttf";
import bold from "@expo-google-fonts/quicksand/700Bold/Quicksand_700Bold.ttf";

/**
 * Registers the same Quicksand files an Expo app loads with `useFonts`, under
 * the same family names, so stories render the real font offline.
 */
export function registerQuicksand(): Promise<unknown> {
  const files = { normal: regular, medium, semibold, bold } as const;
  return Promise.all(
    (Object.keys(files) as (keyof typeof files)[]).map(async (weight) => {
      const face = new FontFace(
        QUICKSAND_FONTS[weight],
        `url(${files[weight]})`,
      );
      document.fonts.add(await face.load());
    }),
  );
}
