/**
 * Who the aircraft are named after.
 *
 * Every SDG Airlines aircraft carries the name of a woman in music —
 * composers, conductors and pianists, most of them written out of the
 * repertoire in their own lifetime. The legacy fleet page published this and
 * it is the best thing on it, so it is migrated in full.
 *
 * Biographies are reproduced from that page, with two kinds of edit only:
 * an obvious typo fixed, and the surname spelling made consistent. Nothing
 * has been added, because these are real historical people and this is not
 * the place to invent detail about them.
 *
 * `tail` uses the CA- prefix confirmed by the product owner on
 * 3 December 2026. The legacy EI- registration is kept in `legacyTail` so a
 * case written against the old site can still be matched.
 */

import olivia from "../assets/namesakes/olivia.png";
import nannerl from "../assets/namesakes/nannerl-mozart.png";
import alondra from "../assets/namesakes/alondra-de-la-parra.png";
import francesca from "../assets/namesakes/francesca-caccini.png";
import barbara from "../assets/namesakes/barbara-strozzi.png";
import lili from "../assets/namesakes/lili-boulanger.png";
import amy from "../assets/namesakes/amy-beach.png";
import teresa from "../assets/namesakes/teresa-carreno.png";
import fanny from "../assets/namesakes/fanny-mendelssohn.png";
import florence from "../assets/namesakes/florence-price.png";
import marianne from "../assets/namesakes/marianne-von-martines.png";

export interface Namesake {
  /** Registration as used by the operational dataset. */
  tail: string;
  /** Registration as printed on the legacy website. */
  legacyTail: string;
  /** The name painted on the aircraft. */
  name: string;
  /** The person's full name, where it differs. */
  fullName?: string;
  lived?: string;
  model: string;
  bio: string;
  portrait: ImageMetadata;
  /** Alt text describing the portrait. */
  alt: string;
}

export const NAMESAKES: Namesake[] = [
  {
    tail: "CA-SDKK",
    legacyTail: "EI-SDKK",
    name: "Olivia",
    model: "Airbus A321P2F",
    bio:
      "The first aircraft in the fleet, and the only one not named after a musician. When the simulation was built in 2022 the director's brother painted the aeroplanes, and suggested the first should carry the name of the director's newly arrived granddaughter.",
    portrait: olivia,
    alt: "SDG Airlines card for the aircraft Olivia.",
  },
  {
    tail: "CA-SDGG",
    legacyTail: "EI-SDGG",
    name: "Nannerl",
    fullName: "Maria Anna Mozart",
    lived: "1751–1829",
    model: "ATR 72-600F",
    bio:
      "“Virtuosic.” “A prodigy.” “Genius.” These words were written in the 1760s about Mozart — Maria Anna Mozart. Touring Europe as a pianist, young Maria Anna wowed audiences in Munich, Vienna, Paris, London, the Hague, Germany and Switzerland. “My little girl plays the most difficult works which we have … with incredible precision and so excellently,” her father Leopold wrote in 1764.",
    portrait: nannerl,
    alt: "SDG Airlines card with a portrait of Maria Anna “Nannerl” Mozart, pianist.",
  },
  {
    tail: "CA-SDJJ",
    legacyTail: "EI-SDJJ",
    name: "Alondra",
    fullName: "Alondra de la Parra",
    lived: "born 1980",
    model: "ATR 72-600F",
    bio:
      "Conductor Alondra de la Parra has gained widespread attention for her spellbinding and vibrant performances, making her one of the most compelling conductors of her generation. She holds the distinction of being the first Mexican woman to conduct in New York City, and is an official Cultural Ambassador of Mexico.",
    portrait: alondra,
    alt: "SDG Airlines card with a portrait of the conductor Alondra de la Parra.",
  },
  {
    tail: "CA-SDAA",
    legacyTail: "EI-SDAA",
    name: "Francesca",
    fullName: "Francesca Caccini",
    lived: "1587–after 1641",
    model: "Hyzon Class 8",
    bio:
      "One of the most important composers in history, born in Medici Italy in 1587. She was among the first to compose operas, when opera was still in its infancy. Her father, also a composer, taught her the art of music.",
    portrait: francesca,
    alt: "SDG Airlines card with a portrait of the composer Francesca Caccini.",
  },
  {
    tail: "CA-SDHH",
    legacyTail: "EI-SDHH",
    name: "Lili",
    fullName: "Lili Boulanger",
    lived: "1893–1918",
    model: "Airbus A350F",
    bio:
      "Almost a century after Fanny Mendelssohn was born, Lili Boulanger was born in Paris in 1893 into a musical family. Her older sister Nadia broke stereotypes at the conservatory, achieving what no woman had achieved before.",
    portrait: lili,
    alt: "SDG Airlines card with a portrait of the composer Lili Boulanger.",
  },
  {
    tail: "CA-SDDD",
    legacyTail: "EI-SDDD",
    name: "Fanny",
    fullName: "Fanny Mendelssohn Hensel",
    lived: "1805–1847",
    model: "Airbus A350F",
    bio:
      "Born in Germany in 1805, the elder sister of Felix Mendelssohn; both children enjoyed music from an early age. Fanny wrote over 460 pieces, mostly for piano. Although her husband supported her dedication to composition, she published very little, because her father and her brother believed a woman should not publish music.",
    portrait: fanny,
    alt: "SDG Airlines card with a portrait of the composer Fanny Mendelssohn Hensel.",
  },
  {
    tail: "CA-SDBB",
    legacyTail: "EI-SDBB",
    name: "Barbara",
    fullName: "Barbara Strozzi",
    lived: "1619–1677",
    model: "Natilus 60T",
    bio:
      "An Italian singer and composer born in 1619. She specialised in the cantata, which was emerging alongside opera — a piece for one or more solo voices with accompaniment, which is to say a song as we know it today.",
    portrait: barbara,
    alt: "SDG Airlines card with a portrait of the composer and singer Barbara Strozzi.",
  },
  {
    tail: "CA-SDFF",
    legacyTail: "EI-SDFF",
    name: "Amy",
    fullName: "Amy Beach",
    lived: "1867–1944",
    model: "ATR 72-600F",
    bio:
      "One of the most renowned female composers, born in the United States in 1867. Amy composed and published the first symphony written by an American woman, and was a concert pianist in both the United States and Germany.",
    portrait: amy,
    alt: "SDG Airlines card with a portrait of the composer Amy Beach.",
  },
  {
    tail: "CA-SDEE",
    legacyTail: "EI-SDEE",
    name: "Teresa",
    fullName: "Teresa Carreño",
    lived: "1853–1917",
    model: "ATR 72-600F",
    bio:
      "Composer, pianist, conductor and singer, born in Venezuela in 1853. Her family gave her her first music lessons, and moved to New York in 1862. At the age of eight she began her concert career, performing across the United States — including for President Abraham Lincoln.",
    portrait: teresa,
    alt: "SDG Airlines card with a portrait of the pianist and composer Teresa Carreño.",
  },
  {
    tail: "CA-SDII",
    legacyTail: "EI-SDII",
    name: "Florence",
    fullName: "Florence Beatrice Price",
    lived: "1883–1953",
    model: "Airbus A321P2F",
    bio:
      "The first African-American woman whose music was performed by major symphony orchestras. In 1933 the Chicago Symphony performed her Symphony in E minor at the World's Fair. She also composed over 50 songs, sung by the great Marian Anderson.",
    portrait: florence,
    alt: "SDG Airlines card with a portrait of the composer Florence Beatrice Price.",
  },
  {
    tail: "CA-SDCC",
    legacyTail: "EI-SDCC",
    name: "Marianne",
    fullName: "Marianne von Martines",
    lived: "1744–1812",
    model: "ATR 72-600F",
    bio:
      "Born in Vienna in 1744, a contemporary of Haydn, Mozart and Beethoven whose works were premiered alongside theirs. She took piano lessons from Joseph Haydn and singing lessons from Nicola Porpora, Haydn's own teacher.",
    portrait: marianne,
    alt: "SDG Airlines card with a portrait of the composer Marianne von Martines.",
  },
];

/** Look up by registration, tolerating either prefix. */
export function namesakeFor(tail: string): Namesake | undefined {
  const suffix = tail.replace(/^[A-Z]{2}-/, "").toUpperCase();
  return NAMESAKES.find(
    (n) => n.tail.replace(/^[A-Z]{2}-/, "").toUpperCase() === suffix
  );
}
