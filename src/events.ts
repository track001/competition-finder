export type EventKind = 'Citizen' | 'ASCL' | 'USA Climbing' | 'Youth league';
export type Event = { id:string; date:string; title:string; venue:string; address:string; city:string; area:'local'|'front'|'region'|'state'; drive:string; minutes:number; discipline:'Bouldering'|'Mixed'|'Lead'|'Speed'; kind:EventKind; fee:string; time:string; eligibility:string; source:string; extraSource?:string; note:string; qualification?:boolean; minAge?:number; maxAge?:number; grades?:[number,number]; birthYears?:[number,number]; unconfirmedAge?:boolean };
const south='https://climbtheleague.org/southern-colorado-region-competitions/';
const north='https://climbtheleague.org/northern-colorado-region-competitions/';
const nw='https://climbtheleague.org/denver-northwest-region-competitions/';
const se='https://climbtheleague.org/denver-southeast-region-competitions/';
const cityrock='https://climbcityrock.com/events';
const ug='https://ugclimbing.com/denver/youth-climbing-league/';
const usac='https://usaclimbing.org/compete/regions/';
export const asclRules='https://climbtheleague.org/rules/';
export const usacRules='https://usaclimbing.org/about/resources/policies/';
export const checked='2026-12-26';
const ascl = {kind:'ASCL' as const, eligibility:'Grades 6–8 (ages 10–15) or grades 9–12 (age 19 or younger). Confirm school division with ASCL.', grades:[6,12] as [number,number], minAge:10,maxAge:19, note:'ASCL season membership is $125, separate from the gym entry fee. Unattached athletes may register individually. Home-region scores count toward regional qualification.'};
const local={area:'local' as const,city:'Colorado Springs, CO',drive:'10–25 min',minutes:20};
const cr={...local,venue:'CityROCK',address:'21 N Nevada Ave, Colorado Springs, CO 80903',drive:'5–15 min',minutes:10};
const gr={area:'front' as const,venue:'Greeley Climbing Collective',address:'1516 8th Ave, Greeley, CO 80631',city:'Greeley, CO',drive:'2 hr 05–30 min',minutes:135};
const den={area:'front' as const,city:'Denver, CO',drive:'1 hr 10–35 min',minutes:80};
const uber={...den,venue:'Übergrippen Denver',address:'8610 E 21st Ave, Denver, CO 80238'};
const fc={area:'front' as const,city:'Fort Collins, CO',drive:'2 hr 10–35 min',minutes:145};
const youth={kind:'Youth league' as const,discipline:'Mixed' as const,eligibility:'Any K–12 student. Primary division is roped only; middle and high school divisions include bouldering and roped climbs.',grades:[0,12] as [number,number],fee:'$40 member / $70 nonmember',time:'4–7 PM',source:ug,note:'Recreational league. Individual entries available; no team or previous competition experience required. Check-in begins 45 minutes before climbing.'};
const usacYouth={kind:'USA Climbing' as const,eligibility:'2026–27 birth years: U11 (2017+), U13 (2015–16), U15 (2013–14), U17 (2011–12), U19+ (2008–10).',birthYears:[2008,2026] as [number,number],fee:'Not published',time:'Check event info',note:'Check event eligibility, region assignment, and registration in the results service. Youth competitor membership is $115; event fees are separate.',extraSource:usac};
export const events:Event[]=[
{...ascl,...gr,id:'ascl-greeley',date:'2027-01-03',title:'ASCL Northern Colorado Qualifier',discipline:'Bouldering',fee:'$23',time:'1–4 PM; check-in noon',source:north},
{...cr,id:'city-downtown',date:'2027-01-08',title:'Downtown Local',kind:'Citizen',discipline:'Mixed',fee:'$5 member / $25 nonmember',time:'6 PM',eligibility:'All ages and abilities',source:cityrock,note:'A low-pressure community competition with both sport climbing and bouldering. The gym remains open to regular climbers. Pre-registration encouraged.'},
{...ascl,...cr,id:'ascl-city',date:'2027-01-09',title:'ASCL CityROCK Qualifier',discipline:'Mixed',fee:'$30 (host listing)',time:'9 AM (host listing)',source:cityrock,extraSource:south,eligibility:'Host lists high school students; confirm middle school participation with ASCL.',grades:[9,12],note:'Host lists $30 and 9 AM; ASCL regional calendar still shows TBD. Confirm entry requirements and whether middle school athletes may participate before registering. ASCL league membership is separate.'},
{...ascl,...den,id:'ascl-academy',date:'2027-01-09',title:'ASCL Denver Northwest Qualifier',venue:'Colorado Academy',address:'3800 S Pierce St, Denver, CO 80235',discipline:'Mixed',fee:'$25',time:'9 AM–noon; check-in 8:30 AM',source:nw},
{...usacYouth,...uber,id:'usac-r41-denver',date:'2027-01-09',title:'Region 41 Youth Qualification Event',discipline:'Lead',source:'https://www.8a.nu/competitions/events/8068/info'},
{...ascl,...den,id:'ascl-englewood',date:'2027-01-10',title:'ASCL Denver Southeast Qualifier',venue:'Movement Englewood',address:'1050 W Hampden Ave Ste 100, Englewood, CO 80110',city:'Englewood, CO',drive:'1 hr–1 hr 25 min',minutes:70,discipline:'Mixed',fee:'$28',time:'2:30–5:30 PM; check-in 1:45 PM',source:se},
{...youth,...uber,id:'ug-3',date:'2027-01-10',title:'Youth Climbing League · Comp 3'},
{...usacYouth,...gr,id:'usac-r42-greeley',date:'2027-01-16',title:'Region 42 Youth Qualification Event',discipline:'Bouldering',source:'https://www.8a.nu/competitions/events/8087/info',note:'Registration opens Dec 30 at 6 PM Mountain Time. Confirm region participation and eligibility; season membership is separate.'},
{...usacYouth,id:'usac-r41-stone',date:'2027-01-16',title:'Region 41 Youth Qualification Event',venue:'Stone Age Climbing Gym North',address:'6200 Alameda Blvd NE, Albuquerque, NM 87113',city:'Albuquerque, NM',area:'region',drive:'5 hr 45 min–6 hr 30 min',minutes:365,discipline:'Lead',source:'https://www.8a.nu/competitions/events/8083/info',note:'Registration opens Dec 30 at 6 PM Mountain Time. This is an out-of-state trip; confirm eligibility and schedule.'},
{...ascl,...den,id:'ascl-thornton',date:'2027-01-16',title:'ASCL Denver Northwest Qualifier',venue:'The Spot Thornton',address:'9499 Washington St C, Thornton, CO 80229',city:'Thornton, CO',drive:'1 hr 20–45 min',minutes:95,discipline:'Mixed',fee:'$29 advance / $35 day-of',time:'4:30–7:30 PM; check-in 4 PM',source:nw},
{...gr,id:'gritstone',date:'2027-01-17',title:'Gritstone 2027',kind:'Citizen',discipline:'Bouldering',fee:'Check registration',time:'Citizens 11:30 AM–3:30 PM',eligibility:'Age requirements not published; confirm minor eligibility before registering.',unconfirmedAge:true,source:'https://climbingcollective.co/greeley-events',note:'Citizen redpoint and a separate Open category with onsight finals. Verify age and category requirements with the host.'},
{...ascl,...fc,id:'ascl-whetstone',date:'2027-01-23',title:'ASCL Northern Colorado Qualifier',venue:'Whetstone Climbing',address:'220 Smokey St, Fort Collins, CO 80525',discipline:'Mixed',fee:'$22',time:'Noon–3 PM',source:north,extraSource:'https://portal.whetstoneclimbing.com/whetstone/programs/ascl-northern-colorado-competition-at-whetstone',note:'Gym registration closes Jan 20 at 11:59 PM; ASCL registration is also required at least 24 hours before the competition. Parent/guardian waiver required.'},
{...ascl,...local,id:'ascl-fvs',date:'2027-01-30',title:'ASCL Southern Colorado Qualifier',venue:'Fountain Valley School',address:'6155 Fountain Valley School Rd, Colorado Springs, CO 80911',discipline:'Mixed',fee:'TBD',time:'TBD',source:south},
{...ascl,...den,id:'ascl-baker',date:'2027-01-30',title:'ASCL Denver Northwest Qualifier',venue:'Movement Baker',address:'1155 W 5th Ave, Denver, CO 80204',discipline:'Mixed',fee:'$25 (discount may apply)',time:'Noon–3 PM; check-in 11:30 AM',source:nw},
{...ascl,...fc,id:'ascl-loveland',date:'2027-01-30',title:'ASCL Northern Colorado Qualifier',venue:'Loveland Climbing Collective',address:'1503 Taurus Ct, Loveland, CO 80537',city:'Loveland, CO',drive:'1 hr 55 min–2 hr 20 min',minutes:125,discipline:'Bouldering',fee:'$23',time:'1–4 PM; check-in noon',source:north},
{...youth,...uber,id:'ug-4',date:'2027-02-07',title:'Youth Climbing League · Comp 4'},
{...ascl,...den,id:'ascl-nw-reg',date:'2027-02-07',title:'ASCL Denver Northwest Regionals',venue:'The Spot Louisville',address:'1754 Dogwood St, Louisville, CO 80027',city:'Louisville, CO',drive:'1 hr 35 min–2 hr',minutes:105,discipline:'Mixed',fee:'$59 advance / $69 day-of',time:'3:30–7:30 PM',source:nw,qualification:true},
{...ascl,...fc,id:'ascl-n-reg',date:'2027-02-13',title:'ASCL Northern Colorado Regionals',venue:'Ascent Studio Climbing & Fitness',address:'2150 Joseph Allen Dr, Fort Collins, CO 80525',discipline:'Mixed',fee:'$50 advance / $60 day-of',time:'Noon–3 PM; check-in 11 AM',source:north,qualification:true},
{...ascl,...cr,id:'ascl-so-reg',date:'2027-02-20',title:'ASCL Southern Colorado Regionals',discipline:'Mixed',fee:'TBD',time:'TBD',source:south,qualification:true,note:'Southern Colorado athletes must have competed at three regular-season events in their home region. Confirm qualification and registration with ASCL.'},
{...ascl,...uber,id:'ascl-se-girls',date:'2027-02-20',title:'ASCL Denver Southeast Girls Regionals',discipline:'Mixed',fee:'TBD',time:'TBD',source:se,qualification:true},
{...ascl,...uber,id:'ascl-se-boys',date:'2027-02-21',title:'ASCL Denver Southeast Boys Regionals',discipline:'Mixed',fee:'TBD',time:'TBD',source:se,qualification:true},
{...ascl,...den,id:'ascl-state',date:'2027-02-27',title:'ASCL Colorado High School State Championship',venue:'G1 Climbing + Fitness',address:'8845 W 116th Cir, Broomfield, CO 80021',city:'Broomfield, CO',drive:'1 hr 30–55 min',minutes:100,discipline:'Mixed',fee:'TBD',time:'TBD',source:'https://climbtheleague.org/2026-2027-state-championships/',qualification:true,grades:[9,12],eligibility:'Qualified high school climbers only; grades 9–12, no older than age 19.'},
{...youth,...uber,id:'ug-5',date:'2027-03-07',title:'Youth Climbing League · Comp 5'},
{...ascl,id:'ascl-national',date:'2027-03-19',title:'ASCL National Championship',venue:'Eagle Climbing + Fitness',address:'700 Chambers Ave A7, Eagle, CO 81631',city:'Eagle, CO',area:'state',drive:'3 hr 30 min–4 hr 30 min',minutes:240,discipline:'Mixed',fee:'Varies by event',time:'TBD',source:south,qualification:true,eligibility:'Confirm division, qualification, and event-specific registration with ASCL.'},
{...youth,...uber,id:'ug-6',date:'2027-04-11',title:'Youth Climbing League · Comp 6'},
{...youth,...uber,id:'ug-champ',date:'2027-05-16',title:'Youth Climbing League Championship',qualification:true,fee:'Check league registration',note:'At least three regular-season competitions required. Results ceremony at 7:15 PM.'}
];
export const sources = [
{name:'USA Climbing · Youth Region 41',url:'https://usaclimbing.org/compete/region-41/',desc:'Southern Colorado, most of Kansas, New Mexico, Oklahoma, and Texas panhandle.'},
{name:'USA Climbing · Youth Region 42',url:'https://usaclimbing.org/compete/region-42/',desc:'Northern Colorado. Both regions are Division 4 for the 2026–27 season.'},
{name:'USA Climbing · Registration',url:'https://usac.results.info/',desc:'Official registration and results service.'},
{name:'ASCL · Colorado',url:'https://climbtheleague.org/colorado/',desc:'School climbing league and regional schedules.'},
{name:'ASCL · Southern Colorado',url:south,desc:'Local school league dates, entry fees, and qualification.'},
{name:'CityROCK',url:cityrock,desc:'Local citizen competitions and gym-hosted events.'},
{name:'Übergrippen · Youth league',url:ug,desc:'Recreational school-age competition series.'},
{name:'Climbing Collective · Greeley',url:'https://climbingcollective.co/greeley-events',desc:'Community competition and event announcements.'},
{name:'Springs Climbing Center',url:'https://springsclimbingcenter.com/',desc:'Local bouldering competition announcements. No future listing verified yet.'},
{name:'Movement',url:'https://movementgyms.com/',desc:'Front Range gym events; current ASCL listings are sourced from ASCL.'},
{name:'The Spot',url:'https://www.thespotgym.com/events/',desc:'Gym competitions and community events. Verify age restrictions.'}
];