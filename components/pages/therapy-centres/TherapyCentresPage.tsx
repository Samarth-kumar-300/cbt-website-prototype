import { FilmFeature } from "@/components/shared/FilmFeature";
import { FILM_FEATURE_COPY, PROGRESS_IS_PRICELESS } from "@/lib/films";
import { Reveal } from "@/components/shared/Reveal";
import { Section0 } from "./sections/Section0";
import { Section1 } from "./sections/Section1";
import { Section2 } from "./sections/Section2";
import { Section5 } from "./sections/Section5";
import { Section6 } from "./sections/Section6";

export function TherapyCentresPage() {
  return (
    <>
      <Section0 />
      <Section2 />
      <FilmFeature {...FILM_FEATURE_COPY} film={PROGRESS_IS_PRICELESS} />
      <Section5 />
      <Section6 />
      <Reveal><Section1 /></Reveal>
    </>
  );
}
