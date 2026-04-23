import { generateId } from "../util/idGenerator";
import type { InKinkCategory } from "../types/kinks";
import type { Rating } from "../types/ratings";

export interface RatingPreset {
  name: string;
  ratings: Rating[];
}

export interface CategoryPreset {
  name: string;
  build: (defaultRating: string) => InKinkCategory[];
}

export const ratingPresets: RatingPreset[] = [
  {
    name: "Modern",
    ratings: [
      { name: "Hell Yes", color: "#00bacf" },
      { name: "Into It", color: "#00cf30" },
      { name: "Ask Me First", color: "#000000" },
      { name: "Rather Not", color: "#fcc400" },
      { name: "Hard Limit", color: "#ca0001" },
    ],
  },
  {
    name: "Classic",
    ratings: [
      { name: "No Preference", color: "#000000" },
      { name: "Favorite", color: "#6db5fe" },
      { name: "Like", color: "#23fd22" },
      { name: "Okay", color: "#fdfd6b" },
      { name: "Maybe", color: "#db6c00" },
      { name: "No", color: "#920000" },
    ],
  },
  {
    name: "Simple",
    ratings: [
      { name: "Yes", color: "#00cf30" },
      { name: "Ask Me First", color: "#000000" },
      { name: "No", color: "#ca0001" },
    ],
  },
];

export const getDefaultRatings = (): Rating[] =>
  ratingPresets[0].ratings.map((r) => ({ ...r }));

export const getDefaultRatingName = (ratings: Rating[]): string => {
  const preferred = ratings.find(r => r.name === 'Ask Me First' || r.name === 'No Preference');
  return preferred?.name ?? ratings[Math.floor(ratings.length / 2)]?.name ?? ratings[0]?.name ?? '';
};

const createKinkCategory = (
  name: string,
  subcategories: string[],
  kinkNames: string[],
  defaultRating: string,
): InKinkCategory => ({
  id: generateId(),
  name,
  subcategories,
  kinks: kinkNames.map((kinkname) => ({
    id: generateId(),
    name: kinkname,
    ratings: subcategories.reduce(
      (map: Record<string, string>, subcategory: string) => ({
        ...map,
        [subcategory]: defaultRating,
      }),
      {},
    ),
  })),
});

const buildFullCategories = (defaultRating: string): InKinkCategory[] => [
  createKinkCategory("Bodies", ["Self", "Partner"], ["Skinny", "Chubby", "Average", "Muscular", "Small Breasts", "Large Breasts", "Small Cock", "Large Cock"], defaultRating),
  createKinkCategory("Clothing", ["Self", "Partner"], ["Clothed Sex", "Lingerie", "Stockings", "Heels", "Leather", "Latex", "Uniform/Costume", "Cross-Dressing"], defaultRating),
  createKinkCategory("General", ["Giving", "Receiving"], ["Romance/Affection", "Handjob/Fingering", "Face-Sitting", "Edging", "Teasing", "JOI, SI"], defaultRating),
  createKinkCategory("Penetration", ["Giving", "Receiving"], ["Double Penetration", "DVP", "DAP"], defaultRating),
  createKinkCategory("Oral Sex", ["Giving", "Receiving"], ["Blowjob", "Deep Throat", "Cunnilingus", "Rimming"], defaultRating),
  createKinkCategory("Ass Play", ["Giving", "Receiving"], ["Anal Toys", "Anal Sex", "Pegging", "Anal Fisting"], defaultRating),
  createKinkCategory("Restrictive", ["Self", "Partner"], ["Gag", "Collar", "Leash", "Chastity", "Bondage (Light)", "Bondage (Heavy)", "Cage", "Encasement"], defaultRating),
  createKinkCategory("Toys", ["Self", "Partner"], ["Dildos", "Plugs", "Vibrators", "Fleshlight/Sleeve", "Strap-On", "Sex Dolls", "Sounding"], defaultRating),
  createKinkCategory("Control", ["Self", "Partner"], ["Dominant", "Submissive", "Domestic Servitude", "Slavery", "Pet Play", "D/l", "Discipline", "Begging", "Forced Orgasm", "Orgasm Control", "Orgasm Denial", "Ruined Orgasm", "Mutual Orgasm", "Power Exchange"], defaultRating),
  createKinkCategory("Consent", ["Aggressor", "Target"], ["Non-Con/Rape", "CNC", "Blackmail/Coercion", "Kidnapping", "Drugs", "Alcohol", "Sleep Play"], defaultRating),
  createKinkCategory("Surrealism", ["Self", "Partner"], ["Futanari", "Furry", "Vore", "Transformation", "Tentacles", "Monster or Alien"], defaultRating),
  createKinkCategory("Degradation", ["Giving", "Receiving"], ["Glory Hole", "Name Calling", "Humiliation"], defaultRating),
  createKinkCategory("Touch & Stimulation", ["Actor", "Subject"], ["Cock/Pussy Worship", "Ass Worship", "Foot Play", "Tickling", "Sensation Play", "Electro Stimulation"], defaultRating),
  createKinkCategory("Miscellaneous Kinks", ["Giving", "Receiving"], ["Fisting", "Breath Play", "Impregnation", "Pregnancy", "Feminization", "Cuckold/Cuckquean"], defaultRating),
  createKinkCategory("Pain", ["Giving", "Receiving"], ["Light Pain", "Heavy Pain", "Nipple Clamps", "Clothespins", "Caning", "Flogging", "Beating", "Spanking", "Cock/Pussy Slapping", "Cock/Pussy Torture", "Hot Wax", "Scratching", "Biting", "Cutting"], defaultRating),
  createKinkCategory("Ejaculation", ["Giving", "Receiving"], ["Facials", "Cum in Mouth", "Cum on Body", "Creampie", "Cum Swallowing", "Cum Play", "Bukkake", "Squirting"], defaultRating),
  createKinkCategory("Fluids", ["General"], ["Lactation", "Spit", "Vomit", "Pee/Piss", "Scat", "Diapers", "Blood"], defaultRating),
  createKinkCategory("Taboo", ["General"], ["Incest", "Age Gap", "Raceplay", "Cheating", "Exhibitionism", "Voyeurism", "Bestiality", "Necrophilia"], defaultRating),
  createKinkCategory("Groupings", ["General"], ["Me and 1 Male", "Me and 1 Female", "Me and 1 Trans Male", "Me and 1 Trans Female", "Me and 2 Males", "Me and 2 Females", "Me and 2 Trans Males", "Me and 2 Trans Females", "Me and 1 Male, 1 Female", "Me and 1 Male, 1 Trans Male", "Me and 1 Male, 1 Trans Female", "Me and 1 Female, 1 Trans Male", "Me and 1 Female, 1 Trans Female", "Me and 1 Trans Male, 1 Trans Female", "Gangbang", "Orgy"], defaultRating),
];

const buildStandardCategories = (defaultRating: string): InKinkCategory[] => [
  createKinkCategory("Bodies", ["Self", "Partner"], ["Skinny", "Chubby", "Average", "Muscular", "Small Breasts", "Large Breasts", "Small Cock", "Large Cock"], defaultRating),
  createKinkCategory("Clothing", ["Self", "Partner"], ["Clothed Sex", "Lingerie", "Stockings", "Heels", "Leather", "Latex", "Uniform/Costume", "Cross-Dressing"], defaultRating),
  createKinkCategory("General", ["Giving", "Receiving"], ["Romance/Affection", "Handjob/Fingering", "Face-Sitting", "Edging", "Teasing", "JOI, SI"], defaultRating),
  createKinkCategory("Penetration", ["Giving", "Receiving"], ["Double Penetration", "DVP", "DAP"], defaultRating),
  createKinkCategory("Oral Sex", ["Giving", "Receiving"], ["Blowjob", "Deep Throat", "Cunnilingus", "Rimming"], defaultRating),
  createKinkCategory("Ass Play", ["Giving", "Receiving"], ["Anal Toys", "Anal Sex", "Pegging"], defaultRating),
  createKinkCategory("Restrictive", ["Self", "Partner"], ["Gag", "Collar", "Leash", "Chastity", "Bondage (Light)", "Bondage (Heavy)"], defaultRating),
  createKinkCategory("Toys", ["Self", "Partner"], ["Dildos", "Plugs", "Vibrators", "Fleshlight/Sleeve", "Strap-On"], defaultRating),
  createKinkCategory("Control", ["Self", "Partner"], ["Dominant", "Submissive", "Pet Play", "Discipline", "Begging", "Orgasm Control", "Ruined Orgasm", "Mutual Orgasm", "Power Exchange"], defaultRating),
  createKinkCategory("Surrealism", ["Self", "Partner"], ["Futanari", "Furry", "Transformation", "Tentacles", "Monster or Alien"], defaultRating),
  createKinkCategory("Degradation", ["Giving", "Receiving"], ["Glory Hole", "Name Calling", "Humiliation"], defaultRating),
  createKinkCategory("Touch & Stimulation", ["Actor", "Subject"], ["Cock/Pussy Worship", "Ass Worship", "Foot Play", "Tickling", "Sensation Play"], defaultRating),
  createKinkCategory("Miscellaneous Kinks", ["Giving", "Receiving"], ["Breath Play", "Impregnation", "Pregnancy", "Feminization", "Cuckold/Cuckquean"], defaultRating),
  createKinkCategory("Pain", ["Giving", "Receiving"], ["Light Pain", "Heavy Pain", "Nipple Clamps", "Spanking", "Hot Wax", "Scratching", "Biting"], defaultRating),
  createKinkCategory("Ejaculation", ["Giving", "Receiving"], ["Facials", "Cum in Mouth", "Cum on Body", "Creampie", "Cum Swallowing", "Cum Play", "Bukkake", "Squirting"], defaultRating),
  createKinkCategory("Fluids", ["General"], ["Lactation"], defaultRating),
  createKinkCategory("Taboo", ["General"], ["Age Gap", "Cheating", "Exhibitionism", "Voyeurism"], defaultRating),
  createKinkCategory("Groupings", ["General"], ["Me and 1 Male", "Me and 1 Female", "Me and 1 Trans Male", "Me and 1 Trans Female", "Me and 2 Males", "Me and 2 Females", "Me and 2 Trans Males", "Me and 2 Trans Females", "Me and 1 Male, 1 Female", "Me and 1 Male, 1 Trans Male", "Me and 1 Male, 1 Trans Female", "Me and 1 Female, 1 Trans Male", "Me and 1 Female, 1 Trans Female", "Me and 1 Trans Male, 1 Trans Female", "Gangbang", "Orgy"], defaultRating),
];

export const categoryPresets: CategoryPreset[] = [
  { name: "Full", build: buildFullCategories },
  { name: "Standard", build: buildStandardCategories },
];

export const getDefaultKinkContent = (defaultRating: string): InKinkCategory[] =>
  buildFullCategories(defaultRating);
