// DistroKid Credits pages checked for the exact 12 B.O.B. album versions.
// Public role/billing only. These entries do not assert ownership or permission.
export const bobContributorNames = {
  nightwire:"NightWire",deadzone310:"Deadzone 310",tidewell:"Tidewell",grvnd:"GRVND",
} as const;
type Contributor = keyof typeof bobContributorNames;
type Role = 'Producer'|'Additional engineer'|'Assistant producer'|'Co-producer'|'Engineer'|'Beat maker';
type Credit = {slug:Contributor; role:Role};
const additional:Record<number,Credit[]> = {
  6:[{slug:'deadzone310',role:'Additional engineer'}],
  7:[{slug:'tidewell',role:'Assistant producer'}],
  9:[{slug:'deadzone310',role:'Co-producer'}],
  10:[{slug:'tidewell',role:'Engineer'},{slug:'grvnd',role:'Beat maker'}],
  11:[{slug:'grvnd',role:'Co-producer'},{slug:'tidewell',role:'Beat maker'}],
  12:[{slug:'grvnd',role:'Beat maker'}],
};
export function bobCredits(track:number) {
  if(!Number.isInteger(track)||track<1||track>12)return [];
  const all:Credit[]=[{slug:'nightwire',role:'Producer'},...(additional[track]??[])];
  return all.map(credit=>({...credit,name:bobContributorNames[credit.slug]}));
}
export function bobCreditsForContributor(slug:string){
 return Array.from({length:12},(_,i)=>i+1).flatMap(track=>bobCredits(track).filter(c=>c.slug===slug).map(c=>({track,role:c.role})));
}
export function bobSummaryForContributor(slug:string){
 const credits=bobCreditsForContributor(slug);
 if(credits.length===12)return 'B.O.B. · Producer on all 12 tracks';
 if(!credits.length)return '';
 return 'B.O.B. · '+[...new Set(credits.map(c=>c.role))].join(', ');
}
