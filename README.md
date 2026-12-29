# Comp Finder

**Live website:** [Comp Finder](https://track001.github.io/competition-finder/)

A searchable hub for climbing competitions, helping athletes, families, and coaches find events, understand formats and eligibility, and plan by location and experience.

## Purpose

I wanted one place where athletes and families can find climbing competitions without having to check a dozen different gym calendars, registration pages, and organization websites. The goal is to make it easier to try a competition, understand what to expect, and use the experience to become a better climber.

Comp Finder starts with youth climbing and the Colorado Springs area, but it is designed to expand across the Front Range, USA Climbing regions, and eventually beyond youth competitions. You do not have to be aiming for nationals to benefit from competing. A local citizen competition can be a good opportunity to practice reading climbs, making decisions under pressure, and figuring out what to work on next.

## What the site will do

- **Find competitions:** Browse upcoming bouldering, lead, top rope, speed, citizen, league, ASCL, and USA Climbing events from multiple organizers.
- **Filter by eligibility:** Search by age, birth-year category, grade, discipline, experience, and event type. The organizer's actual rules and cutoff dates take priority.
- **Plan travel:** Start in Colorado Springs, then expand to the Front Range, the applicable USA Climbing region, or farther. Show the gym's full name, address, and estimated drive time without relying on live traffic.
- **Know before registering:** Show published fees, deadlines, schedules, registration links, required memberships, and a link to the original source. Missing or unverified details will be labeled instead of guessed.
- **Learn how competitions work:** Use expandable guides to understand redpoint, onsight, flash, scramble sessions, isolation, qualifications, semifinals, finals, scoring, starts, zones, tops, boundary tape, and appeals. Rules can vary by organization and event.
- **Choose a division:** Explain the difference between beginner, intermediate, and advanced categories without treating gym grades as universal competition standards.
- **Reflect afterward:** Offer an optional, editable after-action report about what went well, what felt difficult, and what to train next.
- **Submit events:** Allow coaches to suggest competitions for admin review before they appear publicly.

## Who it is for

The initial audience is youth athletes, roughly ages 10 through 20, and the parents and coaches supporting them. That range is a browsing target, not an official age-eligibility rule. Every competition may use different age groups, birth years, school grades, or qualification requirements.

The public event finder and learning guides should work without signing in. Account access will only be needed for features such as submissions, saved reflections, and administration.

## Why compete?

Competition is not only about rankings. It can help athletes practice onsight problem solving, adapt when their first idea does not work, manage attempts and time, and climb in an unfamiliar environment. Even a difficult competition can show what to focus on in training.

The site will encourage athletes to ask: What went well? What was challenging? What did I learn? What do I want to work on before the next event?

## Planned experience

The design will be mobile-first, clean, and easy to navigate, with expandable event details and short learning sections instead of long walls of text. Families should be able to answer three questions quickly: Can my athlete compete? What will it cost and where is it? How do we register?

## Data and accuracy

Competition listings will link back to the organizer's official page. Automated checks may identify new events or changed details, but information should be reviewed when needed. Each listing should show when its source was last checked. Comp Finder is an independent planning resource, not an official USA Climbing or gym registration platform.

Competition rules, including tape colors and boundary restrictions, must be checked against the applicable event rules. Educational guidance will be clearly distinguished from official requirements.

## Privacy and coach sharing

Athlete reflections and contact details will never be committed to this public repository. The planned private features will use Supabase, Google OAuth, and row-level access controls. Sharing a reflection with a coach will require an explicit choice, and youth privacy and guardian consent requirements will be addressed before launch. Coach email addresses will be managed through an approved directory rather than exposed publicly.

## Technical plan

- **Frontend:** React, TypeScript, and Vite
- **Hosting:** GitHub Pages
- **Event data:** Structured competition records with source attribution
- **Updates:** GitHub Actions and source checks where technically and legally appropriate
- **Private features:** Supabase database, Google OAuth, and role-based access controls
- **Administration:** Review queue for coach-submitted events and corrections

## Project status

**Public directory and Competition 101 preview.** The React site includes a manually researched initial event directory, location and eligibility filters, saved events on the current device, expandable details, and interactive illustrated rules lessons, judging practice, and round strategy scenarios. Automated event aggregation, authentication, event submissions, and private reflection sharing are still planned.

## Roadmap

1. Build the responsive public competition directory and Competition 101 guides.
2. Add verified events, filters, location estimates, and registration links.
3. Add admin review and coach submissions.
4. Add optional private after-action reports and controlled sharing.
5. Expand event sources, regional coverage, and automated change detection.

## Initial data and visual references

The initial event records in `src/events.ts` were reviewed on December 26, 2026 against organizer calendars and USA Climbing’s results service provider. Unpublished fees and eligibility are labeled. Drive times are approximate planning ranges, not live traffic estimates. The education examples distinguish USA Climbing’s 2026–2027 Rulebook, ASCL’s published rules, and event-specific conventions for starts, holds, volumes, boundaries, hardware, zones, and tops. Illustrated teaching frames and round-strategy drills are independent learning resources, not official interpretations. Category guidance is limited to events that ask athletes to select skill divisions. See the source links in each example and verify applicable event rules.

The header photograph is [Janja Garnbret at the 2017 Boulder World Cup](https://commons.wikimedia.org/wiki/File:Janja_Garnbret_SLO_2017-08-19_2280.jpg) by Henning Schlottmann, licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), displayed with a crop and dark overlay. It does not imply affiliation or endorsement.

The gym directory includes all three Climbing Collective locations and all five The Spot locations, plus other verified event hosts. Region, dates, discipline, competition type, and one-way drive estimates can be filtered. Drive times are manually estimated planning ranges from central Colorado Springs, not exact navigation mileage. Source logos identify independent event hosts; they are not endorsements.

## Maintenance

Event sources, age divisions, scoring rules, fees, and regional boundaries can change. Keep these configurable and verify them against current organizer information. Do not publish personal athlete information or secret keys.

---

Built to make competition climbing more approachable, useful, and accessible to athletes and the people supporting them.


### Guest mode and travel planning

Bookmarks are stored as event IDs in the current browser's localStorage. No sign-in, registration, cross-device sync, or cloud storage is implied. Clearing site data removes local bookmarks. Storage failures are surfaced and bookmarks then last only for the visit. Saved events bypass the search filters and remain visible after the event date as long as they are still in the published dataset.

Optional travel origin accepts a ZIP code, public area, or an address with ZIP/city. Street details are stripped before lookup and are not persisted. Zippopotam.us and Open-Meteo retrieve approximate area centers if needed; local approximate centroids provide fallback coverage. Custom travel results use straight-line distance to the venue ZIP/city area center, not road mileage or traffic. Directions open Google Maps for actual route planning. Default Colorado Springs drive ranges remain manually maintained planning estimates.

Competition Types introduces citizens events, ASCL, USA Climbing and gym-run youth leagues separately from formats and disciplines. The gym directory explains all-access memberships, tracks CityROCK North as a planned facility, and links to Gripstone's 15 m speed-wall documentation. The start lessons include shared holds, volumes, two-hand conventions, and no-zone scoring.

### Competition education and saved-event planner

Team SCC's region guide links the Region 41 and Region 42 calendars, the 2026–27 rulebook, and the Event Registration Policy. A youth athlete may enter QEs in the other region of their division, subject to the event and membership requirements; regionals and speed trials have different eligibility rules.

The discipline guide compares auto belay, top rope, and lead, includes a schematic of the standardized speed route based on the published hold-position table, and provides approximate V Scale / Fontainebleau conversions. Numbered multi-zone scoring is explained separately from the event format with a host-specific example and the current USA Climbing scoring example.

Saved opens a separate same-origin tab. Users can print the list, open an email draft, download CSV or all-day iCalendar reminders, and open individual Google Calendar event templates. No OAuth credentials or personal email addresses are collected by the site. The red SCC logo and BAND icon are the same assets used in the SCC SOP Hub.

### Dates, commute origin, and gym directory

Competition dates and saved events display the full weekday, date, and calendar-day countdown in Mountain Time. When a registration date is published, it has its own countdown; deadlines derived from the current USA Climbing registration policy are marked as estimates and linked to the policy. Separate dates that have not been published are shown as unknown. Dates are reviewed manually; always confirm event-specific deadlines with the organizer. Saved cards use distinct type colors, and CSV/email/calendar descriptions include registration milestones.

The default commute origin is Downtown Colorado Springs (approximate drive ranges). Changing the ZIP or area switches to straight-line distance estimates; precise road travel is available via Directions. Gym cards have independent or chain labels, other tracked locations, official websites, and public social links where verified. Movement's official directory lists 32 open locations nationwide (six in Colorado) and a planned Clackamas location in Oregon for 2027. The Spot has five Colorado locations, Climbing Collective has three, Übergrippen has two, and Stone Age has two in New Mexico. Chain totals and branch lists are based on the respective official location directories. Each gym's verified host calendar is separate from ASCL, USA Climbing, and USA Ice Climbing organizer schedules. If a gym calendar cannot be verified, its card states that explicitly. Competition filtering defaults to soonest first and changing the commute origin preserves the chosen sorting, geographic scope, and region filters. CityROCK North is a planned summer 2027 opening, not an active competition venue. Its groundbreaking was announced in April 2026 and the target was reported by Climbing Business Journal and The Gazette.

### Regional schedules, wall diagrams, and rules

The ASCL Denver Southeast Season shortcut displays the complete posted calendar, including four completed regular-season competitions with results, the remaining qualifier, girls' and boys' Regionals, the State Championship, and the National Championship weekend. Completed events are hidden from the upcoming schedule unless requested.

The Team SCC guide embeds the official USA Climbing division maps, pairs the regions with their respective calendars, and explains the current age-specific qualification quotas and the separate speed pathway. The rules lab uses a variety of illustrated hold profiles, labeled start, zone, top, and volume features, and an optional enlarged diagram. The speed route uses the published 15 m (49.2 ft), 3 m (9.8 ft) lane dimensions, 5° side profile, and IFSC mounting plan (20 handholds, 11 footholds per lane), with lower, middle, and upper close-ups. The bouldering visual uses cached, textured hold profiles for less per-frame drawing. Illustrations are teaching aids, not manufacturer installation drawings. The routesetting guide compares commercial, competition, and outdoor climbing and provides movement skills athletes can work on in practice.

A standalone developer-responsive preview is available at `responsive-check.html`. It embeds the live site at common 320–1024 px viewport widths for browser-based layout checks; it is not a substitute for device-specific Safari or Android testing.

### Competition eligibility filters

The schedule starts in Youth Opportunities, which includes events with documented entry opportunities for minors and does not assume that every young athlete qualifies. All Events, 18+ Only, Community-Specific, and Age Not Confirmed are available independently of the location and discipline filters. The optional athlete age, school grade, and birth year are used in the current browser and can be remembered on that device only if the user opts in. Known mismatches are hidden, and uncertain requirements are identified on each card. Membership, session, region, and qualification requirements remain separate from age eligibility. The youth league primary division (K–5) is top rope only. Community-specific entry requirements are displayed without asking athletes to disclose their identity.

When maintaining `src/events.ts`, record the organizer’s published numerical `minAge` and `maxAge`, `grades`, `birthYears`, and any `audience`, `sessionEligibility`, or `qualification` restrictions. Use `agePolicy: "all-ages"` only where the organizer says all ages are welcome, and use `unconfirmedAge: true` when participant age rules have not been confirmed. The shared filter and badge logic lives in `src/Eligibility.tsx`. Age and community eligibility rules were checked against selected official host pages and the ASCL and USA Climbing rules on December 28, 2026.

The date-of-birth calculator and competition filters share the currently selected athlete profile. Each event is checked against the athlete's exact age on its date, or the age range across a multi-day event, and USA Climbing categories continue to use the birth year. Changing or clearing the calculator immediately updates the list; school grade can be entered separately. Resetting search filters preserves the athlete profile, while Clear athlete details removes it from both sections. No birth date is exported or transmitted. By default, athlete profiles exist only during the current visit.

Parents can add and switch between named athlete profiles from the calculator or the competition filters. Each profile has its own date of birth, optional school grade, and manual eligibility fields; search filters remain shared. Nicknames are optional. The opt-in Remember athletes on this device setting stores profiles only in the current browser (localStorage), never in the cloud. Unchecking the setting removes stored profiles, retaining them for the current visit, and Forget all athletes clears both memory and storage. Saved events continue to be a shared list of event IDs and do not contain athlete information.

The Colorado gym map uses responsive controls with explicit zoom in/out, fit gyms, reset view, drag toggle, and a larger-map layout. Regional presets narrow the map directory to their geographic bounds; select Colorado for the statewide list. Marker selection updates the gym details panel while a compact map popup gives a quick overview. The custom CF monogram is a flat, two-color mark sized for navigation and the favicon.

Logo images and brand links are explicitly non-draggable, with a stable header layout at narrow viewport sizes. Map zooming and panning dismiss floating gym popups and labels while maintaining the selected gym details panel. Marker and cluster zoom animations are disabled to prevent floating or trailing images during rapid zoom changes.
