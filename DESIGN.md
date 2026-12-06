# Design direction — Erika Vikman (fan tribute)

Derived with `artist-identity-system`. This file is the contract: every visual
decision on this site should trace back to something written here. If a choice
cannot be traced to this document, it is a default that slipped in.

---

## THESIS

**She never took the crown off.**

Erika Vikman won Tangomarkkinat — Finland's earnest, provincial summer
tango-festival institution — at 23, and then refused to trade it in. She sings
explicitly about sex with the sincerity of a tango singer, in Finnish, and took
that to the Eurovision final on a firework-spitting golden microphone.

The contradiction is not a detail of her biography. It **is** the act, and so
it is the site.

## OWN-WORLD

**The tanssilava under latex light.**

The *tanssilava* is the Finnish wooden summer dance pavilion — varnished pine,
hand-painted signage, string lights, an accordion, a crowd that knows the
steps. It is where the tango crown comes from. It is unglamorous, regional,
and completely sincere.

The site is that pavilion, lit by a fetish club.

**Why not the red curtain and gold.** That was the previous direction, and it
is Eurovision's world, not hers — every act in the contest gets a red curtain
and a gold trophy. It is issued, not earned. Worse, it passes the wrong test:
put another maximalist pop singer's name and photographs on that layout and
nothing breaks. The tanssilava cannot be borrowed by anyone else in pop.

### The mechanism: the site alternates

The pages move between two grounds, and the alternation carries the thesis
without a word of explanation:

| | **Pavilion** (day) | **Club** (night) |
|---|---|---|
| Ground | warm cream, varnished pine | lacquered near-black, violet-shifted |
| Material | painted wood, print, paper | latex, wet light, bloom |
| Carries | the tango, the story, the crown, the archive | Ich Komme, the music, the stage |
| Light | flat daylight | magenta and cyan from the side |

The first viewport is **pavilion**. That is the decision that stops this site
looking like every other pop site, which all open dark.

## STORY

A visitor arriving from the Eurovision broadcast knows one thing: the woman on
the golden microphone. Within five seconds this site has to add the fact that
reframes her — **she is a tango queen, and she meant it.**

Not "provocative pop star" — that is what she already looks like. The turn is
that the provocation grew out of something sincere and deeply Finnish.

## AUDIENCE

Mixed, weighted international. The site is in English, so the Basel viewer is
primary; Tangomarkkinat, UMK and "Cicciolina" must be **introduced as facts,
briefly, never assumed** — but the Finnish reader should find the references
laid in at full depth underneath, as reward rather than as gatekeeping.

## FIRST VIEWPORT

**A door.** Her merch lockup, ICH over KOMME, painted in pine on the pavilion
cream. The Basel stage is already lit behind the counter of the O.

> We enter through the O in KOMME because *Ich komme* — “I'm coming” — is the
> song that carried her from the tango pavilion to the Eurovision final.

The camera goes through the letter and lands on the stage: her name, one line
stating the contradiction, *Hear Ich Komme* and *Tour dates*, and a replay
button. The pavilion-to-club alternation that runs through the whole site is
performed once, literally, at the door.

Behind the door: real photographs from the Basel stage — never stock, never
generated. The site has no licensed footage; a fan site cannot republish EBU
broadcast or official clips. A licensed mp4 replaces the photograph with a
one-element change documented in index.html. Wide screens show a triptych of
three stage moments; phones load one.

Nothing glass. No floating pill over footage. No red curtain.

## FORM

### Colour

```
Pavilion   --paper #F2E9DA   --paper-warm #E7D9C0
           --pine  #8A5A2B   --pine-deep  #3F2916
           --ink   #1C1510   (warm near-black — never a cool grey)

Club       --night #17101F   --night-2 #241830   --latex #0E0912

Light      --magenta #E0338C   --cyan #17B6C4

Crown      --crown #C8A03C   --crown-lit #EBC86A
```

**The crown is an accent, not a theme.** Gold appears on the microphone, the
crown, and the record button — and nowhere else. In type, that means one year:
2016, Tangomarkkinat.

**The two lights have jobs.** Cyan carries labels and metadata; magenta carries
actions and emphasis. On the pavilion both roles re-declare in deep magenta,
because cyan on cream falls to about 2:1. `--gold`/`--gold-bright` remain only
as legacy aliases for those roles — they are not gold. The previous site used gold
as a surface treatment across everything, which is how an award becomes
wallpaper.

Black is gone as a ground. `--ink` is warm, because the pavilion is wood.

### Typography

- **Display — Archivo, expanded (`wdth` 110–125), 700–900.** Painted pavilion
  signage: wide, confident, built for paint on board, with the industrial
  grotesque bones Finnish modernism shares.
- **Text — Instrument Sans.**
- **Anton is banned.** It is *the* free condensed display of loud pop sites,
  and using it was the single clearest tell that the old direction came from
  the genre rather than from her. Inter goes with it.
- One type scale, eight steps (`--t-2xs` … `--t-3xl`), and a ten-step spacing
  scale (`--s-1` … `--s-10`) beside it. The old site used 23 sizes and 30
  spacing values — not scales, just decisions retaken in every component.
  Section rhythm and the hero gutter stay fluid in `clamp()`/`calc()` by design.

### Motion

Tango, not easing-out. Tango is attack and arrest: a phrase crosses fast,
stops hard, and **holds**. Entrances cover their distance quickly and then
settle almost not at all, and pauses are allowed to be long.

No entrance animations. Motion is spent on work (the pinned archive rail,
the marquee answering scroll velocity, the microphone) and on **one authored
moment: the portal through the O** (js/portal.js).

- Hold 1.2 s. One sign of life: the club light flickering through the counter
  in the tango count — slow, slow, quick, quick — with step timing, because
  stage light switches rather than fades.
- Dive 2.2 s, shaped as tango: half the time creeps a sixth of the way in, a
  third attacks the rest on an accelerating curve and stops dead at full
  speed, the last sixth holds open while the stage settles from 1.4x.
- Touch plays it by time and holds the page still only during the dive; mice
  scrub a sticky stage. Anchors and restored scroll skip to the landed state.
- Reduced motion keeps the dive and removes only the flicker.

The Ich Komme stage no longer pins; it rests in its club state, because a
second authored moment would compete with the door. The root does not
smooth-scroll under GSAP, because that corrupts ScrollTrigger refreshes.

### Photography

Real photographs only, which the archive already has — 25 of them. Direction:
flash on warm wood for pavilion material; wet side-light for club material.
No illustrated or stock substitutes, ever: on an artist site the photography
*is* the brand.

## WHAT SURVIVES FROM THE OLD SITE

- **The microphone cursor.** The flying golden microphone is her own signature
  from Basel — it is the one element on the old site that could not belong to
  anybody else. It stays, and it is promoted rather than decorated around.
- The engineering: GSAP choreography, the pinned archive rail, the Spotify
  panel, accessibility work, the fan-site disclaimer.

## WHAT IS RETIRED

- The red curtain hero, black ground, Anton, Inter, gold-as-surface, and the
  red accent as the site's voice.
- Scattered scroll reveals, and counterfeit gradient covers. Releases
  were cream title strips banded by era; those are retired too, on the homepage
  and on the music page — see "The club takes the list" below.
- The dot-and-glowing-line timeline; the biography is a printed programme.

## STANDING CHECK

Before shipping any page: **swap in a different artist's name and photographs.
If the page still works, the direction has not been applied.**

---

## THE ANALYSIS BEHIND IT

Recorded because a direction that only lives in someone's head cannot be
checked against. The world above says what the site looks like; this says what
it is for.

**Purpose.** A visitor arrives from the Eurovision broadcast knowing one image —
the woman on the golden microphone — and leaves knowing she is a tango queen
who meant it, having heard her.

**The single action: listen, here.** Not "stream on Spotify", not "follow".
Every page carries the same call, worded the same way, and it opens the jukebox
on the page the visitor is already on. The tour dates, the archive and the merch
are real and useful, but none of them is the action. If a screen offers two
things in the same voice, one of them is wrong.

**Audience.** Mixed, weighted international — see AUDIENCE above.

**What they arrive asking, and what answers it:**

| The question | Where the site answers it |
|---|---|
| Who is she beyond the Eurovision clip? | The first screen, in one line, then the biography as a printed programme |
| Is "tango queen" a joke? | 2016, Tangomarkkinat, in crown gold — the only year the gold is spent on |
| Can I actually hear her without leaving? | The jukebox: 39 tracks, 14 videos, nothing links out |
| Is this her official site? | The fan-tribute line on every page, and the contact page says plainly that it cannot pass on a message |
| Where can I see her? | The tour list, with real dates and venues |

**Comparable sites looked at.** charlixcx.com — full-bleed photograph, wordmark,
no action in the first screen. roisinmurphyofficial.com — black ground and two
buttons of equal weight, "STREAM / BUY" beside "TOUR DATES", which is the
failure this site is built to avoid. kaarija.com is a parked domain, not his.
A small sample, and treated as a small sample.

## THE FEELING

One word: **defiance played straight.** Not irony, not camp as an alibi. She
sings about sex with a tango singer's sincerity, and the site has to be as
unembarrassed as she is.

Three levers carry it:

- **Tempo.** Tango: attack and arrest. One authored moment at the door, and
  nothing anywhere else allowed to compete with it. Pauses are long on purpose.
- **Temperature.** The ground alternates — warm cream pavilion, cold lacquered
  club — and neither is the default. A site that is only dark is a pop site; a
  site that is only warm is a folk site. She is both and apologises for neither.
- **Composition and scale.** Archivo on its width axis at painted-signage size,
  and photographs full-bleed rather than cropped into cards. Nothing on this
  site is politely sized.

Two signature details carry the character where the system cannot: the flying
golden microphone that follows the cursor, and the portal through the O of
KOMME. Both are hers from Basel; neither could belong to anybody else.

## MADE BY HAND

A tanssilava is run by hand, so the site's handmade layer is the pavilion's own
objects and nothing borrowed. Five devices, each traceable (a sixth, a
sign-painter's brush stroke under the accent word, was removed at the owner's
request: brown, static, and craft paper under a name that performs in latex):

| Device | Where | The object it is |
|---|---|---|
| Ticket stubs | every tour date | the ticket torn at the door: paper, a stub, a perforation, two punch marks |
| Ink stamps | "Played", and one gold seal on 2016 | the stamp on the wrist; the seal is the only gold object in the biography |
| Tape | photographs in the programme, one snapshot on the homepage | pictures pasted in, a little off square, straightening under the cursor |
| Misregistration | page titles and programme years on paper | a poster run one colour at a time, the plates a hair apart |
| The rig | above the footer board, with a colophon beneath | a lighting truss: three cans to a run, gelled magenta, warm and cyan, beams crossing in haze. It replaced a string of bulbs that read as a Christmas garland |

Rules that keep it from turning into costume: every device sits on paper or is
itself paper, never on latex; none of them animates on entry; gold still
appears on 2016 and nowhere else. Refused: film grain, and a handwriting
typeface — the first is banned by the craft floor, the second is a third
family the system does not have.

### Responses

Added at the owner's request, after the site read as correct but quiet for an
artist this loud. The door is still the one authored scene. These are not
scenes and none of them animates content in; each is the site answering the
visitor, in her vocabulary (js/wow.js):

- **Fireworks** — three shells as the door lands on Basel, and a burst from
  wherever a song is started. Gold first, because it is her microphone.
- **KOMME fills** — the outlined word goes solid, edge first, as the stage is
  crossed.
- **The club comes on** — while music plays: magenta from the left and cyan
  from the right, switching in the tango count; the record in the bar turns.
- **Latex** — on a fine pointer, light follows the cursor and gallery
  photographs tilt under it with a moving gloss.

Reduced motion removes the fireworks, the tilt and the switching, fills KOMME
outright, and leaves the club light on steady.

### Scenes

Added at the owner's request, after the page still read as a standard column
of sections: a site reads as authored when its sections are scenes the scroll
drives. This supersedes two earlier lines of this contract — "one authored
moment" and the pinned archive rail under WHAT SURVIVES. The door is still the
opening; it is no longer the only scene (js/scenes.js).

- **The numbers** — replaces the "25" feature. A pinned sheet on paper: five
  figures from her career (2016, 99, #1, 115, 196), each counted up by the
  scroll itself, with a taped print beside them changing. Every figure was
  already stated elsewhere on the site.
- **The deck** — it is dealt through: swipe it, tap a print to bring it to the
  front, or use the arrows under it; the prints change places and the fan
  keeps its shape. (It used to open once and then sit there, which on a phone
  is a static picture.) It replaces the pinned rail, which held the phone homepage still
  for a third of its length and stretched 600px photographs to twice their
  size. Five prints fanned like a hand of cards, at a width their files fill.
- **The count** — days, hours, minutes and seconds to the next tour date, in
  the type the dates are set in. It reads the same computed date as the badge.
- **The iris** — every page change closes to the counter of the O and opens
  out of it, about 0.3s each way. It replaces the cross-document view
  transition; running both would transition twice.
- **The phone menu** — painted names with a print beside each.
- **Page headers on a phone** — the photograph starts under the bar and the
  title sits below it, on all six inner pages. It used to start behind the bar,
  which covered her face.

Each has a plain default the scene is added on top of: without JS the numbers
are a printed list, the deck is open, the count is absent and links are plain
links.

### Motion is the visitor's switch

The site moves by default on every device. It used to follow the device's
"reduce motion" setting, and the owner's own phone had it on: most of the
site's motion never reached the one person checking it, or any visitor with
the same setting. So the device's setting no longer switches anything off.

What replaces it is a switch that belongs to the visitor: a line in the footer
of every page ("Animations are on. Turn them off") sets `html.calm`, kept in
localStorage and applied by the script in each page's head before anything
paints. A visitor whose device does ask for less motion is told so once, in a
small bar with the off switch in it. Every rule that sat in a
prefers-reduced-motion query is now under `html.calm`, and the scripts read
the same class.

With animations off: no fireworks, no pour, no iris, no microphone, no tilt;
the numbers are still held and stepped by the scroll but change by a fade, the
prints appear in place and change places without travelling, a hit title fills
as a change of colour, the club light holds steady.

On a touch screen, where nothing can be hovered: the fan is dealt by swipe and
tap, hit titles fill as they cross the middle of the screen, and gallery
photographs lean with the scroll in place of tilting under a pointer.

A device that asks for less motion is no longer ignored: it gets the site
softened, not stilled. The marquee loops in 90s instead of 32s and stops at a
tap (WCAG 2.2.2, for everyone); figures and prints appear by fading instead of
travelling; the gallery leans half as far; the opening's flicker is off. What
the visitor moves by hand still moves. The one-time notice says so and keeps
the off switch.

Every hover has a touch counterpart. Controls that change colour under a
pointer change the same way under a finger (marked from pointer events, since
a finger never set :active in Chrome). Surfaces - gallery photographs and
their captions, tickets, programme prints, cards - take their hover state
while they cross the middle of the screen. The hit list's photograph sways by
itself beside the lit row, clear of its play button; the latex light blooms
under the finger.

GSAP and ScrollTrigger are gone. They were loaded from a CDN on every page for
the marquee's lean alone, which never showed: it was written to the element
the keyframes move. The lean is plain script on a wrapper now.

Checked in the six-way matrix the owner asked for: iPhone (WebKit) and Android
(Chrome), each with and without reduced motion, and desktop Chrome and WebKit,
measuring the motion itself rather than the classes.

### The club takes the list

Added at the owner's request, after three pieces read as old-fashioned, foreign
and primitive. All three were paper objects doing a job the club should do, so
this moves a line of the contract: paper keeps the things that are paper in life
(tickets, the programme, the numbers sheet); anything you press to hear her
belongs to the lacquer.

- **The pour** — the accent word of every section heading stands in outline
  until its heading is reached, fills from the left with a hard edge, once, and
  is plain type afterwards. It is what KOMME does, so the site has one way of
  saying "this one". A heading already on screen at load does not perform.
- **The hit list** — the homepage's four records are the largest type on the
  page after her own, in outline on the lacquer. The one in play fills: under a
  pointer (with that record's photograph standing on the row), crossing the
  middle of a phone screen, or focused from the keyboard. Every row plays here.
- **The catalogue** — the music page's seven releases are the same list a size
  down: what the record is sits under its title, and on the right are the one
  or two things there are to play. A row that is playing stays filled and
  outranks the scroll. The era colour bands went with the strips.
- **The jukebox on lacquer** — rows instead of strips and pills: one round
  control per row that carries the row's number until pointed at, a meter on the
  row that is playing (which is also its own pause button), and "Full song" only
  where there are two things to play. The video list uses the same row. The dock
  is lacquer with a magenta edge.

Reduced motion: accent words are solid, the meter stands still, and a title
still fills as it crosses a phone screen, without the wipe. Filled magenta is still spent once per screen — the lit title, or
the main play control.
