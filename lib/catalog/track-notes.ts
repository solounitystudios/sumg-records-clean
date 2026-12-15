import type { CMSSong } from "../types";
import { knownRelease, publicVerifiedSongs, bobSlug } from "./verified";
import { bobCredits } from "./bob-public-credits";

type Note = { heading: string; body: string };
const official = new Map(publicVerifiedSongs().map(s=>[s.slug,s]));
// Editorial listening guides are suggestions based on titles, track order and public credits.
// They are not claims about lyrics, audio analysis, artistic intent or private recording sessions.
const albumGuides: Record<string, readonly string[]> = {
 [bobSlug]: [
 "Start the album here, then follow directly into Work it out.",
 "The second stop in the opening run; continue into Bounce it Baby.",
 "Listen as part of the opening four-track sequence.",
 "Close the opening run with this track; compare its separately released single if desired.",
 "A featured collaboration with Lysandra Noir and Zyson, opening the middle run.",
 "Explore the featured billing with Lysandra Noir, then continue into You need lovin.",
 "The seventh track sits between Mi Body and In the Trenches.",
 "Finish the middle section here before moving to Trance.",
 "Lysandra Noir returns in the opening track of the final four-song sequence.",
 "The tenth track follows Trance; its engineering and beat-making credits are listed separately.",
 "The penultimate track includes additional production roles in the public credits.",
 "The album closer; return to No ID afterward to revisit the full sequence."
 ],
 "tangerine-dreams":[
 "Begin with Frequency I, then revisit it alongside Frequencies II and III.",
 "The title identifies a spoken-word entry; hear it in its original album position.",
 "The third track follows the spoken-word entry and precedes Velvet Moon.",
 "A featured collaboration with Lysandra Noir, placed fourth in the sequence.",
 "A midpoint in the opening run, between Velvet Moon and Venom Therapy.",
 "Follow this sixth track into Emerald Prayer.",
 "At track seven, it leads directly into the second Frequency entry.",
 "Frequency II marks the midpoint of the sixteen-track sequence; compare it with I and III.",
 "The ninth track begins the second half of the album.",
 "Listen between Electric Palms and AQUASONIC in the official sequence.",
 "The title identifies the radio edit and features Turkz and Lysandra Noir.",
 "The title track features Turkz; return to the opening tracks afterward for context.",
 "A collaboration featuring Mar Rick and Lysandra Noir.",
 "The fourteenth track leads into Luxury Frequency.",
 "The penultimate track leads into the final Frequency entry.",
 "Frequency III closes the album; replay the three numbered Frequency entries together."
 ],
 "soul-in-the-cold":[
 "The title track opens the twelve-track album.",
 "Continue from the title track into this second entry.",
 "The third track sits between Cøld Ink Wårm Shēēts and B-Łøw 34º.",
 "The fourth track is a natural place to revisit the album's opening run.",
 "Listen in sequence before Cıtırınē Mırågē.",
 "Track six closes the first half of the album.",
 "Track seven opens the second half.",
 "The eighth track follows Fådē Sløw.",
 "Listen between Dēår DåD and Bødyrınē.",
 "The tenth track starts the final three-track run.",
 "The penultimate track leads into CøllårBønē.",
 "The twelfth track closes the album; revisit the title track afterward."
 ]
};
export function trackNotes(song: Pick<CMSSong,"id"|"slug">) {
 const source=official.get(song.slug);
 if(!source||source.id!==song.id||!source.releaseSlug)return null;
 const release=knownRelease(source.releaseSlug);
 if(!release)return null;
 const total=publicVerifiedSongs().filter(s=>s.releaseSlug===release.slug).length;
 const number=source.trackNumber??1;
 const notes:Note[]=[];
 const guide=albumGuides[release.slug]?.[number-1];
 if(guide)notes.push({heading:"Listening guide",body:guide});
 else notes.push({heading:"Listening guide",body:"Explore this standalone release on its official recording page, then discover the artist’s other releases."});
 const featured=source.title.match(/\(feat\.\s*([^)]*)\)/i)?.[1];
 if(featured)notes.push({heading:"Featured billing",body:featured});
 if(/radio edit/i.test(source.title))notes.push({heading:"Edition",body:"Radio Edit, as identified in the official recording title. This label alone does not establish broadcast clearance."});
 const credits=release.slug===bobSlug?bobCredits(number):[];
 return {notes,credits,releaseTitle:release.title,releaseSlug:release.slug,date:release.releaseDate,position:number,total,duration:source.duration,isrc:source.isrc,appleUrl:source.appleMusicUrl};
}
