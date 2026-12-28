export const venueTypes=['commercial','recreation','school','campus'] as const;
export type VenueType=typeof venueTypes[number];
export const venueLabel:Record<VenueType,string>={commercial:'Commercial climbing gym',recreation:'Public recreation wall',school:'School climbing wall',campus:'University / campus wall'};
export function venueType(name:string):VenueType{
 if(/University|Fort Lewis College|Colorado College|Ritt Kellogg|UCCS SOLE|Colorado School of Mines/i.test(name))return 'campus';
 if(/School|Academy/i.test(name))return 'school';
 if(/Recreation Center|Recreation District|Community Center/i.test(name))return 'recreation';
 return 'commercial';
}
export function VenueBadge({name}:{name:string}){const type=venueType(name);return <span className={'venue-badge venue-'+type}>{venueLabel[type]}</span>}
