import { FilmFeature } from "@/components/shared/FilmFeature";
import { FILM_FEATURE_COPY, PROGRESS_IS_PRICELESS } from "@/lib/films";
import { MentorNetwork } from "./sections/MentorNetwork";
import { Reveal } from "@/components/shared/Reveal";
import { Section0 } from "./sections/Section0";
import { Section2 } from "./sections/Section2";
import { Section3 } from "./sections/Section3";
import { Section4 } from "./sections/Section4";
import { Section6 } from "./sections/Section6";
import { Section7 } from "./sections/Section7";
import { Section8 } from "./sections/Section8";

export function SchoolsPage() {
  return (
    <>
      <Section0 />
      <Section2 />
      <FilmFeature {...FILM_FEATURE_COPY} film={PROGRESS_IS_PRICELESS} />
      <Reveal><Section3 /></Reveal>
      <Section4 />
      <MentorNetwork />
      <Section6 />
      <Section7 />
      <Reveal><Section8 /></Reveal>
    </>
  );
}
