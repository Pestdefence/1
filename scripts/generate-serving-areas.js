const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const base = 'https://pestdefence.in';
const now = '2026-12-21';

const states = [
  {
    slug: 'rajasthan', name: 'Rajasthan',
    soil: 'often dry, sandy or loamy soils with pockets of hard caliche, alluvial deposits and canal-irrigated moisture',
    risk: 'heat-driven foundation movement and concealed soil moisture can encourage termites to enter at slab edges, plumbing penetrations and landscaping beds',
    estates: 'RIICO industrial areas, logistics parks and manufacturing estates',
    industries: 'textiles, marble and stone, engineering, food processing, warehousing and residential construction',
    locations: ['jaipur','kalwara-jaipur','sanganer-jaipur','sitapura-industrial-area-jaipur','vki-industrial-area-jaipur','jhotwara-jaipur','kaladera-jaipur','bagru-jaipur','bassi-jaipur','chaksu-jaipur','chomu-jaipur','shahpura-jaipur','dudu-jaipur','ajmer-road-warehousing-jaipur','bhiwadi','khushkhera','tapukara','chopanki','neemrana','behror','ghiloth','alwar','matsya-industrial-area-alwar','ajmer','kishangarh','gegal-ajmer','beawar','bijainagar','jodhpur','boranada-sez-jodhpur','basni-jodhpur','pali','rohat-pali','sojat','sumerpur','udaipur','madri-udaipur','kaladwas-udaipur','bhilwara','chittorgarh','nimbahera','kota','indraprastha-industrial-area-kota','ranpur-kota','ramganj-mandi','bundi','baran','sri-ganganagar','suratgarh','hanumangarh','bikaner','bichhwal-bikaner','nokha','barmer','pachpadra','balotra','abu-road','sirohi']
  },
  {
    slug: 'haryana', name: 'Haryana',
    soil: 'mixed Indo-Gangetic alluvium, compacted fill and variable moisture around transport corridors',
    risk: 'rapid PEB and greenfield construction, large slab areas and active loading docks create numerous concealed service penetrations',
    estates: 'HSIIDC industrial estates, logistics clusters and integrated model townships',
    industries: '3PL and e-commerce warehousing, automotive, engineering, electronics, cold chain and commercial real estate',
    locations: ['kulana-jhajjar','jhajjar','badli-jhajjar','rel-met-city-jhajjar','rewari','hisar','sirsa']
  },
  {
    slug: 'uttar-pradesh', name: 'Uttar Pradesh',
    soil: 'deep Gangetic alluvium that may hold moisture in canal, river or monsoon-influenced pockets',
    risk: 'continuously occupied warehouses, large townships and long utility trenches increase the need for perimeter continuity and monitored baiting',
    estates: 'UPSIDC and YEIDA estates, DMIC logistics nodes and regional industrial parks',
    industries: 'automotive, electronics, apparel, packaging, FMCG, logistics, cold storage and residential construction',
    locations: ['dadri-up','ghaziabad','bulandshahr','agra']
  },
  {
    slug: 'gujarat', name: 'Gujarat',
    soil: 'humid coastal clay in some districts, sandy or alluvial material inland and seasonally wet industrial fill',
    risk: 'coastal humidity, monsoon saturation and large PEB warehouses require close attention to slab joints, loading bays and canteen drainage',
    estates: 'GIDC estates, SEZ zones and major port and logistics districts',
    industries: 'chemicals, pharma, ceramics, textiles, engineering, ports, food processing and logistics',
    locations: ['ahmedabad','mundra-sez']
  },
  {
    slug: 'punjab', name: 'Punjab',
    soil: 'canal-irrigated alluvium with relatively moist ground in many districts and deep silt or clay pockets',
    risk: 'humid storage areas, textile finishing waste, food processing moisture and dense mill or warehouse fittings can support ongoing pest pressure',
    estates: 'Focal Point estates, Mohali, Derabassi, Lalru and Rajpura industrial corridors',
    industries: 'textiles, bicycles, auto components, food processing, cold chain, warehousing and hosiery',
    locations: ['amritsar','jalandhar']
  },
  {
    slug: 'madhya-pradesh', name: 'Madhya Pradesh',
    soil: 'black cotton clay, alluvial seams and red or rocky soils that vary considerably within the industrial belt',
    risk: 'clay shrink-swell movement, rainwater seepage and newly disturbed ground can create changing cracks and concealed termite routes',
    estates: 'MPIDC industrial areas and sector-specific SEZ or warehousing estates',
    industries: 'pharma, engineering, textiles, automotive, food processing, marble, stone and logistics',
    locations: ['indore','pithampur-sez-dhar','sanwer-road-indore','dewas','ujjain','vikram-udyogpuri-ujjain','bhopal','mandideep-industrial-area','govindpura-bhopal','gwalior','malanpur-industrial-area','neemuch','nayagaon-neemuch','mandsaur','ratlam']
  }
];

const titleCase = s => s.split('-').map(w => w.length > 2 ? w[0].toUpperCase() + w.slice(1) : w.toUpperCase()).join(' ').replace(/\bSez\b/g,'SEZ').replace(/\bGidc\b/g,'GIDC').replace(/\bUp\b/g,'UP').replace(/\bImt\b/g,'IMT').replace(/\bPeb\b/g,'PEB').replace(/\bDmic\b/g,'DMIC').replace(/\bIcd\b/g,'ICD').replace(/\bRaja\b/g,'Raja');

const overrideNames = {
  'kulana-jhajjar':'Kulana, Jhajjar','dadri-up':'Dadri','imt-manesar':'IMT Manesar','imt-bawal':'IMT Bawal','imt-faridabad':'IMT Faridabad','imt-bhiwadi':'IMT Bhiwadi','sitapura-industrial-area-jaipur':'Sitapura Industrial Area, Jaipur','vki-industrial-area-jaipur':'VKI Industrial Area, Jaipur','ajmer-road-warehousing-jaipur':'Ajmer Road Warehousing, Jaipur','kalwara-jaipur':'Kalwara, Jaipur','sanganer-jaipur':'Sanganer, Jaipur','jhotwara-jaipur':'Jhotwara, Jaipur','bichhwal-bikaner':'Bichhwal, Bikaner','boranada-sez-jodhpur':'Boranada SEZ, Jodhpur','basni-jodhpur':'Basni, Jodhpur','madri-udaipur':'Madri, Udaipur','kaladwas-udaipur':'Kaladwas, Udaipur','mandideep-industrial-area':'Mandideep Industrial Area','vikram-udyogpuri-ujjain':'Vikram Udyogpuri, Ujjain','nayagaon-neemuch':'Nayagaon, Neemuch','sanand-gidc':'Sanand GIDC','pithampur-sez-dhar':'Pithampur SEZ, Dhar','matsya-industrial-area-alwar':'Matsya Industrial Area, Alwar','indraprastha-industrial-area-kota':'Indraprastha Industrial Area, Kota'
};

function nameFor(slug) { return overrideNames[slug] || titleCase(slug).replace(/ Jhotwara/g,' Jhotwara'); }

const header = fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<header>[\s\S]*?<\/header>/)?.[0] || '';
const footer = fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<footer>[\s\S]*?<\/footer>/)?.[0] || '';

function localPhrase(state, loc) {
  if (/kalwara|bagru|sitapura|vki|sanganer|jaipur/.test(loc)) return 'The Jaipur corridor combines urban infill, new housing and industrial development on variable semi-arid soils.';
  if (/bhiwadi|khushkhera|tapukara|chopanki|neemrana|behror|ghiloth/.test(loc)) return 'The Delhi-Mumbai corridor here has fast-growing PEB estates, warehouses and compacted construction fill.';
  if (/kulana|badli|manesar|gurugram|rel-met|farrukhnagar|bilaspur|dharuhera|bawal/.test(loc)) return 'Long warehouse runways, NH-48 logistics traffic and 3PL multi-tenancy make route documentation especially important.';
  if (/dadri|greater-noida|surajpur|ecotech|noida|jewar|dadri|yeida/.test(loc)) return 'The DMIC and airport logistics belt is characterized by greenfield slabs, deep foundations and rapidly changing tenant fit-outs.';
  if (/sanand|changodar|bavla|dholera|gidc|gidc|vapi|ankleshwar|dahej|mundra|hazira/.test(loc)) return 'Industrial Gujarat combines coastal or clay moisture, monsoon exposure and intensive manufacturing activity.';
  if (/sri-ganganagar|suratgarh|hanumangarh|ludhiana|khanna|bathinda|mohali|kundli/.test(loc)) return 'Canal irrigation, humid storage conditions or alluvial ground can keep lower-wall and slab-joint moisture elevated.';
  if (/pithampur|mandideep|malanpur|madanpur|sanwer|dewas|indore/.test(loc)) return 'The local manufacturing belt often includes chemical, automotive or packaging activity with frequent loading and storage changes.';
  return `Properties in ${nameFor(loc)} need attention to ${state.soil}, while local building use and drainage determine which entry routes deserve priority.`;
}

const serviceDefs = [
  ['anti-termite-treatment','Anti-Termite Treatment','Pre-construction and post-construction soil barrier and reticulation control','Pre-construction soil barriers, post-construction drill-fill-seal work and reticulation piping'],
  ['commercial-termite-control','Commercial Termite Control','Warehouse, factory and PEB shed termite protection','warehouses, factories, PEB sheds, pallet storage and high-bay racking'],
  ['residential-termite-control','Residential Termite Control','Villa, apartment and woodwork termite protection','homes, villas, apartments and modular woodwork'],
  ['commercial-pest-control','Commercial Pest Control AMC','Annual pest control for audited commercial facilities','factories, pharma units, food plants, hotels and corporate facilities'],
  ['cockroach-control-services','Cockroach Control Services','Gel baiting and commercial kitchen cockroach management','kitchens, drains, pantries and service duct environments'],
  ['fly-control-management','Fly Control Management','Loading-bay exclusion and commercial fly control','loading bays, cold rooms, waste points and food handling areas'],
  ['rodent-and-warehouse-pest-management','Rodent and Warehouse Pest Management','Tamper-proof baiting and warehouse pest audit','warehouse perimeters, 3PL sites, cold stores and stored-product areas']
];

function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function breadcrumb(items) {
  const lis = items.map((x,i) => `<li><a href="${x.url}">${esc(x.name)}</a></li>`).join('');
  return `<nav class="cr" aria-label="Breadcrumb"><ol>${lis}</ol></nav>`;
}

function nearbyLinks(state, slug) {
  const index = state.locations.indexOf(slug);
  const candidates = [];
  for (let i=1; i<=8 && candidates.length<8; i++) {
    for (const j of [i,-i]) {
      const n = state.locations[index+j];
      if (n && n !== slug && !candidates.includes(n)) candidates.push(n);
      if (candidates.length===8) break;
    }
  }
  return candidates.length ? candidates : state.locations.filter(x=>x!==slug).slice(0,8);
}

function faqJson(faqs) {
  return JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))}).replace(/</g,'\\u003c');
}

function termiteSeasonNote(state, name, slug) {
  if (state.slug === 'rajasthan' && slug === 'jodhpur') {
    return `The guide cites reports of Odontotermes obesus flights around dusk and early night, with late-night flights also recorded in Jodhpur. Swarms are an early warning of a nearby colony, not a species diagnosis.`;
  }
  if (['rajasthan','haryana','uttar-pradesh','punjab'].includes(state.slug)) {
    return `The guide's cited field chart shows approximate June-to-August swarming windows for Coptotermes heimi in the dry north plains, including ${state.name}, and for Odontotermes obesus in the Gangetic plains. Weather and species shift timing; a quiet season does not rule out termites in ${name}.`;
  }
  if (state.slug === 'madhya-pradesh') {
    return `The guide notes lower recorded species richness in central India than in the north-east, while also reporting heavy wheat-crop termite pressure in Madhya Pradesh and Rajasthan. That agricultural context is not a building infestation count for ${name}; decisions should use evidence from the property.`;
  }
  return `The guide explains that swarming varies by species, local weather and region; it does not give a Gujarat-specific calendar. Do not use another region's dates to rule out termite activity in ${name}; inspect for signs throughout the year.`;
}

function termiteEvidenceSection(state, name, slug) {
  const season = termiteSeasonNote(state,name,slug);
  return `<section class="alt"><div class="wrap"><h2>Termite evidence and treatment planning in ${esc(name)}</h2><p>The guide cites about 338 termite species recorded in India; a separate review estimates roughly 35 of 337 Indian species are harmful, and taxonomic totals vary between sources. These are national estimates, not a species count for ${esc(name)}. Workers feed and maintain colonies, while winged reproductives leave to start new ones. Subterranean activity can remain hidden, so an inspection should identify evidence rather than assume a species from location alone.</p><p>For homes, warehouses and construction sites in ${esc(name)}, useful clues include fresh shelter tubes, discarded wings, hollow or blistered timber, pellets and damp wall-floor joints. One clue alone cannot confirm active termites. Photograph the location, note moisture or recent building work, and have the evidence checked before choosing treatment. <a href="/termite-guide/is-6313.html#signs">See the guide to termite signs</a>.</p><p>${esc(season)} <a href="/termite-guide/is-6313.html#swarming">Read the cited swarming notes</a>.</p><p>IS 6313 separates constructional measures (Part 1), pre-construction soil treatment (Part 2) and treatment of existing buildings (Part 3). The appropriate approach in ${esc(name)} depends on the building stage, access and site conditions. The guide's rate tables summarize a named edition; always confirm the current BIS standard and registered product label before work. <a href="/termite-guide/is-6313.html#part2">Review the parts, tables and calculator</a>.</p></div></section>`;
}

function toolPanels(includeAudit) {
  const audit = includeAudit ? `<section class="alt"><div class="wrap"><div class="tool-panel tool" data-tool-panel="audit"><h2>B2B commercial audit-readiness quick check</h2><p>Mark controls already in place to see a live readiness score and practical next steps.</p><div class="tool-options"><label class="tool-option"><input type="checkbox" data-audit-check><span>Pallets stored clear of walls</span></label><label class="tool-option"><input type="checkbox" data-audit-check><span>Loading-bay air curtains or seals checked</span></label><label class="tool-option"><input type="checkbox" data-audit-check><span>Drain traps cleaned and maintained</span></label><label class="tool-option"><input type="checkbox" data-audit-check><span>Bait stations mapped and serviced</span></label><label class="tool-option"><input type="checkbox" data-audit-check><span>UV fly-catcher placement reviewed</span></label><label class="tool-option"><input type="checkbox" data-audit-check><span>MSDS / safety data sheets and audit logbooks current</span></label></div><p class="tool-cta">Audit readiness score: <span class="tool-score" data-audit-score>0 / 100</span></p><ul class="tool-list" data-audit-recommendations></ul><a class="btn" data-audit-whatsapp href="https://wa.me/919024362605">Book Free Commercial Site Audit</a><p class="tool-disclaimer">Checklist guidance only; it is not a formal certification or audit result.</p></div></div></section>` : '';
  return `<div class="pest-tools" data-pest-tools>
<section><div class="wrap"><div class="tool-panel tool"><h2>Interactive pest-control cost estimator</h2><p>Indicative planning range only. Final scope and price depend on a site inspection.</p><form class="tool-form" data-estimator-form>
<fieldset><legend>Property category</legend><div class="tool-options"><label class="tool-option"><input type="radio" name="category" value="residential" data-label="Residential home / villa" checked><span>Residential Home / Villa</span></label><label class="tool-option"><input type="radio" name="category" value="warehouse" data-label="Warehouse / logistics shed"><span>Warehouse / Logistics Shed</span></label><label class="tool-option"><input type="radio" name="category" value="factory" data-label="Factory / industrial unit"><span>Factory / Industrial Unit</span></label><label class="tool-option"><input type="radio" name="category" value="construction" data-label="Under-construction site"><span>Under-Construction Site</span></label></div></fieldset>
<fieldset><legend>Approximate area</legend><div class="tool-range-row"><label>Square feet<input data-area-range type="range" min="100" max="50000" step="100" value="1500" aria-label="Approximate property area in square feet"></label><label>Area (sq. ft.)<input data-area-number type="number" min="100" max="50000" step="100" value="1500"></label></div></fieldset>
<fieldset><legend>Service type</legend><div class="tool-options"><label class="tool-option"><input type="radio" name="service" value="preconstruction" data-label="Pre-Construction Anti-Termite" checked><span>Pre-Construction Anti-Termite</span></label><label class="tool-option"><input type="radio" name="service" value="postconstruction" data-label="Post-Construction Drill-Fill-Seal"><span>Post-Construction Drill-Fill-Seal</span></label><label class="tool-option"><input type="radio" name="service" value="commercial" data-label="Commercial General Pest AMC"><span>Commercial General Pest AMC</span></label></div></fieldset>
</form><div class="out tool-result" data-estimate-output aria-live="polite"></div><a class="btn tool-cta" data-estimate-whatsapp href="https://wa.me/919024362605">Send Estimate on WhatsApp</a><p class="tool-disclaimer">Illustrative range uses configurable assumptions in js/pest-tools.js; verify local pricing before publishing as an offer.</p></div></div></section>
<section class="alt"><div class="wrap"><div class="tool-panel tool"><h2>Identify your pest &amp; severity</h2><p>Choose the closest match. This guide is not a substitute for an inspection.</p><form class="tool-form tool-steps" data-diagnostic-form>
<fieldset><legend>Location / property</legend><div class="tool-options"><label class="tool-option"><input type="radio" name="diag-property" value="home" data-label="Home or apartment"><span>Home or apartment</span></label><label class="tool-option"><input type="radio" name="diag-property" value="warehouse" data-label="Warehouse or logistics shed"><span>Warehouse or logistics shed</span></label><label class="tool-option"><input type="radio" name="diag-property" value="factory" data-label="Factory or commercial kitchen"><span>Factory or commercial kitchen</span></label></div></fieldset>
<fieldset><legend>Visible signs</legend><div class="tool-options"><label class="tool-option"><input type="radio" name="diag-sign" value="termite"><span>Mud tubes or hollow wood</span></label><label class="tool-option"><input type="radio" name="diag-sign" value="cockroach"><span>Cockroaches in kitchen or drains</span></label><label class="tool-option"><input type="radio" name="diag-sign" value="fly"><span>Flies around loading bay or waste</span></label><label class="tool-option"><input type="radio" name="diag-sign" value="rodent"><span>Rodent tracks, droppings or gnawing</span></label></div></fieldset>
<fieldset><legend>Infestation scale</legend><div class="tool-options"><label class="tool-option"><input type="radio" name="diag-scale" value="isolated"><span>One isolated sign</span></label><label class="tool-option"><input type="radio" name="diag-scale" value="recurring"><span>Recurring or several signs</span></label><label class="tool-option"><input type="radio" name="diag-scale" value="widespread"><span>Widespread, rapidly increasing or affecting operations</span></label></div></fieldset>
</form><div class="out tool-result" data-diagnostic-result aria-live="polite">Complete all three steps for a tailored next action.</div></div></div></section>
${audit}</div>`;
}

function layout(location, state, slug, layoutNo) {
  const name = nameFor(slug);
  const faq = [
    {q:`What termite signs are most important in ${name}?`,a:`Look for mud shelter tubes, hollow or blistered wood, discarded wings and damp wall-floor junctions. An inspection is needed because these signs can also come from old damage or other moisture problems.`},
    {q:`When do termite swarmers appear near ${name}?`,a:termiteSeasonNote(state,name,slug)},
    {q:`Which part of IS 6313 may apply to a ${name} property?`,a:`IS 6313 Part 1 covers constructional measures, Part 2 covers pre-construction soil treatment and Part 3 covers existing buildings. The correct scope depends on the building stage and site conditions; check the current standard and product label.`},
    {q:`How should pre-construction protection be planned in ${name}?`,a:`Planning should begin before concreting and cover foundation trenches, plinth backfill, slab stages and service penetrations in line with the specification and product label. The approved IS 6313 approach and site records should be confirmed before work begins.`},
    {q:`Can pest and termite control be delivered in an occupied facility?`,a:`Occupied work is possible only after access, occupant safety, ventilation or re-entry guidance and product precautions are agreed. Facilities should receive a written scope and records of what was inspected or treated.`},
    {q:`How often should a warehouse or commercial site be inspected?`,a:`Frequency depends on risk, previous activity and audit needs. Many facilities use regular scheduled inspections plus immediate follow-up after leaks, structural changes or new stored goods are identified.`},
    {q:`How do I arrange service in ${name}?`,a:`Call +91 90243 62605 or use the enquiry form with the exact property location, building type and symptoms. Service availability and scope should be confirmed before a visit is scheduled.`}
  ];
  const commonStart = `
  <div class="ph"><div class="wrap"><div class="hgrid area-hero"><div>
  ${breadcrumb([{url:'/',name:'Home'},{url:'/serving-areas/',name:'Serving Areas'},{url:`/serving-areas/${state.slug}/`,name:state.name},{url:`/serving-areas/${state.slug}/${slug}.html`,name:name}])}
  <div class="eb">${esc(state.name)} · ${esc(name)}</div><h1>Pest &amp; Termite Control in ${esc(name)}</h1>
  <p>${esc(localPhrase(state,slug))} ${esc(name)} also needs a building-specific inspection because termite pressure, stored-product pests and general pest risk differ between homes, workshops and modern distribution facilities.</p>
  <a class="btn" href="tel:+919024362605">Call +91 90243 62605</a><a class="btn gh" href="/contact/">Request an inspection</a></div>
  <div class="tool area-enquiry"><h2>Request an inspection</h2><p>Share the property and concern for ${esc(name)}.</p>
  <form class="q" id="q"><label><input name="name" required autocomplete="name" maxlength="120" placeholder="Full name"></label><label><input name="phone" type="tel" required pattern="[+0-9() -]{8,20}" autocomplete="tel" maxlength="20" placeholder="Phone number"></label><label><input name="email" type="email" required autocomplete="email" maxlength="254" placeholder="Email address"></label><label><input name="customer_address" required autocomplete="street-address" maxlength="1000" placeholder="Property address"></label><label><select name="property_type" required><option value="" selected disabled>Property type</option><option>Home or flat</option><option>Under construction</option><option>Office or shop</option><option>Bank, school or hospital</option><option>Warehouse or factory</option></select></label><button class="btn" type="submit">Submit enquiry</button><div class="out" id="enquiry-status" role="status" aria-live="polite" hidden></div></form><p><small>By submitting, agree to the <a href="/privacy-policy/">Privacy Policy</a>.</small></p></div></div></div></div>`;

  let body = '';
  if (layoutNo===1) {
    body = `<section><div class="wrap"><h2>Local soil, moisture and termite risk in ${esc(name)}</h2><p>${esc(name)} sits within ${esc(state.name)}, where ${esc(state.soil)}. This matters because subterranean termites do not need a large open gap: a continuous moisture or timber route from soil to masonry can be enough. Around ${esc(name)}, common warning locations include foundation-wall joints, drain trenches, garden planters, wet service shafts and box-up areas. The soil around a slab may be dense, filled or periodically wet, so treatment must remain continuous around the accessible building perimeter rather than assuming that one drilling pattern suits every block.</p><p>${esc(riskText(state,name))} Facility and home managers should record leaks, visible mud tubes, damaged skirting, hollow-sounding wood and winged insect activity before an inspection. This evidence helps distinguish old damage from active termite pathways and allows a technician to protect construction joints and hidden voids deliberately.</p></div></section>
    <section class="alt"><div class="wrap"><h2>IS 6313 anti-termite specifications</h2><p>Pre-construction work may require staged soil application to trenches, plinth fill, floor beds and service entries. The exact sequence follows the approved project specification, product label and IS 6313 requirements. Existing buildings may need a different post-construction plan involving drill-fill-seal treatment, trenching or injectable material only where access and structural conditions allow. Reticulation piping can help document a planned network, but it requires correct commissioning and future maintenance.</p><div class="grid"><a class="card" href="/services/pre-construction-anti-termite-treatment/"><h3>Pre-construction barrier</h3><p>Soil treatment planned before slabs and floors limit access.</p></a><a class="card" href="/services/post-construction-anti-termite-treatment/"><h3>Post-construction treatment</h3><p>Accessible drilling, trenching or sealing after building occupation.</p></a><a class="card" href="/serving-areas/residential-termite-control.html"><h3>Residential protection</h3><p>Targeted checks for villas, flats and woodwork.</p></a><a class="card" href="/serving-areas/commercial-termite-control.html"><h3>Commercial control</h3><p>Warehouse, racking and factory risk planning.</p></a></div></div></section>
    <section><div class="wrap"><h2>Industrial estates and local facilities served</h2><p>${esc(name)} can include ${esc(state.estates)} and businesses serving ${esc(state.industries)}. In a warehouse, managers should review pallet stacks, carton moisture, expansion joints, fire-service rooms and high-bay racking bases. In a factory or workshop, the inspection should include maintenance areas, timber stores and any process water that reaches exterior walls. Residential sites should include door frames, wardrobes, terraces and landscaped soil close to the plinth.</p><p>Response plans should match the facility: occupied homes need staged access and re-entry instructions, while industrial work may require a shutdown window, work permit and documentation for auditors. Written inspection records, treatment locations and monitoring notes support the building's maintenance plan.</p></div></section>`;
  } else if (layoutNo===2) {
    body = `<section><div class="wrap hgrid"><div><h2>Commercial site-audit checklist</h2><p>A facility audit in ${esc(name)} begins with a room and exterior inspection, not a generic spray schedule. Record termite signs, cockroach harborage, fly breeding points, rodent gnaw marks, stored-product damage and dampness. Auditors should also examine loading bays, expansion joints, canteens, drains, warehouse racking, utility voids and refuse storage. This creates a risk map for ${esc(state.industries)} operations around ${esc(name)}.</p></div><div class="tool"><h3>Four audit questions</h3><ul class="list"><li>Where can pests enter or nest?</li><li>Which moisture, food or clutter supports them?</li><li>What can be corrected before pesticide use?</li><li>How will treatment and monitoring be documented?</li></ul></div></div></section>
    <section class="alt"><div class="wrap"><h2>Integrated pest management for audited facilities</h2><div class="steps"><div><h3>Inspect and map</h3><p>Survey production, storage, loading and welfare areas.</p></div><div><h3>Correct conditions</h3><p>Address leakage, sanitation, seals and waste movement.</p></div><div><h3>Target treatment</h3><p>Use approved, location-specific methods with label controls.</p></div><div><h3>Verify and report</h3><p>Trend findings, device status and corrective actions.</p></div></div></div></section>
    <section><div class="wrap"><h2>Termite protection for villas and societies</h2><p>Homes in ${esc(name)} benefit from separate checks of soil-to-wood contact, renovated joinery and concealed wall cavities. Apartments should include shared wet areas and terrace outlets in the plan. A pre-construction soil barrier, post-construction treatment or targeted wood treatment is selected only after inspection; no one method is appropriate for every flat or villa.</p><p>${esc(localPhrase(state,slug))} Householders should repair water seepage, keep timber and paper away from damp skirting, and follow all preparation and re-entry guidance from the technician.</p></div></section>`;
  } else if (layoutNo===3) {
    body = `<section><div class="wrap"><h2>Compare termite control approaches</h2><div class="tool" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left;padding:10px;border-bottom:1px solid var(--l)">Approach</th><th style="text-align:left;padding:10px;border-bottom:1px solid var(--l)">Best suited for</th><th style="text-align:left;padding:10px;border-bottom:1px solid var(--l)">Important limit</th></tr></thead><tbody><tr><td style="padding:10px;border-bottom:1px solid var(--l)">Repellent spot treatment</td><td style="padding:10px;border-bottom:1px solid var(--l)">Defined accessible areas</td><td style="padding:10px;border-bottom:1px solid var(--l)">Gaps may leave routes untreated</td></tr><tr><td style="padding:10px;border-bottom:1px solid var(--l)">Non-repellent soil barrier</td><td style="padding:10px;border-bottom:1px solid var(--l)">Pre/post-construction perimeter protection</td><td style="padding:10px;border-bottom:1px solid var(--l)">Continuity depends on access and specification</td></tr><tr><td style="padding:10px;border-bottom:1px solid var(--l)">Reticulation piping</td><td style="padding:10px;border-bottom:1px solid var(--l)">Large slabs and planned future maintenance</td><td style="padding:10px;border-bottom:1px solid var(--l)">Commissioning and later reuse are essential</td></tr></tbody></table></div></div></section>
    <section class="alt"><div class="wrap"><h2>Sector-specific solutions in ${esc(name)}</h2><div class="grid"><a class="card" href="/serving-areas/commercial-termite-control.html"><h3>Logistics parks</h3><p>Inspect slab joints, racking bases and loading bays.</p></a><a class="card" href="/serving-areas/commercial-pest-control.html"><h3>Manufacturing units</h3><p>Coordinate sanitation, utility voids and audit records.</p></a><a class="card" href="/serving-areas/rodent-and-warehouse-pest-management.html"><h3>Cold storage and warehousing</h3><p>Control moisture, stored food and perimeter entry.</p></a><a class="card" href="/serving-areas/residential-termite-control.html"><h3>Homes</h3><p>Protect frames, woodwork and damp wall junctions.</p></a></div></div></section>
    <section><div class="wrap"><h2>Approved formulation and safety standards</h2><p>Work in ${esc(name)} should use correctly labelled, registered products applied by trained personnel with suitable records. The proposal should state dilution or concentration, treatment location, re-entry time and any ventilation, aquatics, food or occupant precautions. Technicians should also explain the difference between a temporary visible reduction and a durable barrier assessment.</p><p>${esc(localPhrase(state,slug))} Civil, electrical and plumbing work can create new entry routes, so post-renovation inspections are useful where soil or wood systems have been changed.</p></div></section>`;
  } else if (layoutNo===4) {
    body = `<section><div class="wrap"><h2>Greenfield construction vs. retrofit</h2><div class="grid"><div class="card"><h3>Pre-construction</h3><p>Apply the specified soil barrier at accessible trench and plinth stages, verify coverage and retain stage photographs and quantity records. Reticulation can support planned distribution where designed and commissioned correctly.</p></div><div class="card"><h3>Existing warehouse retrofit</h3><p>Inspect slab edges, cracks, service entries and stored goods. Choose drill-fill-seal or targeted interventions only after access and structural checks, then schedule monitoring and leak correction.</p></div></div></div></section>
    <section class="alt"><div class="wrap"><h2>Loading bays and canteen exclusion</h2><p>Facilities in ${esc(name)} can prevent pest entry by sealing dock gaps, maintaining fly screens or air curtains, covering waste, cleaning grease and water collection points, and controlling stock rotation. Cockroaches can shelter beneath equipment and in wet drains; flies can develop where organic waste is exposed. Rodent bait stations should be tamper-proof, mapped and checked on a documented schedule.</p><div class="grid"><a class="card" href="/serving-areas/cockroach-control-services.html"><h3>Cockroach IPM</h3><p>Gel baiting and sanitation-focused control.</p></a><a class="card" href="/serving-areas/fly-control-management.html"><h3>Fly management</h3><p>Exclusion, UV catchers and breeding-source control.</p></a><a class="card" href="/serving-areas/rodent-and-warehouse-pest-management.html"><h3>Rodent control</h3><p>Perimeter stations and warehouse audit support.</p></a></div></div></section>
    <section><div class="wrap"><h2>Regional connectivity and response coverage</h2><p>${esc(name)} should be planned within its regional transport and industrial corridor. ${esc(state.industries)} create varied operating hours and access controls, so inspections may need to be coordinated with dispatch, maintenance or delivery teams. ${esc(localPhrase(state,slug))}</p><p>For large campuses, facilities should maintain a zone map, schedule, pest observations and corrective work register. This approach is more useful than an isolated spray and helps prevent a recurring problem from moving between connected buildings or tenant areas.</p></div></section>`;
  } else {
    body = `<section><div class="wrap"><h2>Diagnostic cards: where to look first</h2><div class="grid"><div class="card"><h3>Mud tubes on racking</h3><p>Inspect wall-racking joints, slab cracks and back corners. Active tubes may need a careful follow-up rather than immediate removal alone.</p></div><div class="card"><h3>Hollow woodwork</h3><p>Check doors, frames, skirtings and wardrobes for blistering or brittle timber, and document the exact locations before repair.</p></div><div class="card"><h3>Kitchen cockroach harborage</h3><p>Inspect warm voids, drains and behind equipment. Gel baiting should be paired with grease, waste and moisture control.</p></div><div class="card"><h3>Dock fly infestation</h3><p>Find breeding sources, maintain doors and screens, and use air curtains or physical exclusion as appropriate.</p></div></div></div></section>
    <section class="alt"><div class="wrap"><h2>Customized treatment and monitoring protocol</h2><p>After inspection in ${esc(name)}, the protocol should identify the suspected pest, observed evidence, affected zones and required non-chemical corrections. Termite work may involve soil barrier, drill-fill-seal or targeted wood protection. Cockroach and rodent work should include bait placement, access and regular trend review. Fly control should pair exclusion and waste handling with UV fly catchers or residual methods only where suitable and permitted.</p><p>The plan should specify preparation, safety data, exact product name or formulation, quantity or coverage, technician work notes and follow-up timing. A structural defect or recurring leak may remain after pest treatment unless the facility repairs it.</p></div></section>
    <section><div class="wrap"><h2>Warranty and documentation pack</h2><p>Commercial and residential clients should receive an inspection report, property map or treatment location record, product and dilution information, safety precautions, invoices and service terms. Any warranty should be read for exclusions, client-maintenance duties, re-infestation routes and renegotiation after renovations or building changes.</p><p>${esc(name)} facilities in ${esc(state.industries)} may also need photos, pest counts and corrective-action logs for internal compliance. These records are more reliable than an undocumented one-time visit and support future audits or insurance reviews.</p></div></section>`;
  }

  const faqHtml = faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const nearby = nearbyLinks(state,slug);
  const nearbyHtml = nearby.map(n=>`<a class="card" href="/serving-areas/${state.slug}/${n}.html"><h3>${esc(nameFor(n))}</h3><p>Local pest and termite control guidance.</p><strong>Explore area →</strong></a>`).join('');
  const serviceHtml = serviceDefs.map(x=>`<a class="card" href="/serving-areas/${x[0]}.html"><h3>${esc(x[1])}</h3><p>${esc(x[2])} in ${esc(name)}.</p><strong>View service →</strong></a>`).join('');

  return `<!doctype html><html lang="en-IN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pest &amp; Termite Control in ${esc(name)} | Pest Defence</title>
<meta name="description" content="Inspection-led termite, cockroach, fly and rodent control in ${esc(name)}. Practical local guidance for homes and commercial facilities.">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"><link rel="canonical" href="${base}/serving-areas/${state.slug}/${slug}.html">
<meta name="theme-color" content="#2a1608"><link rel="icon" type="image/png" href="/favicon-compressed.png"><meta property="og:type" content="website"><meta property="og:site_name" content="Pest Defence"><meta property="og:title" content="Pest &amp; Termite Control in ${esc(name)} | Pest Defence"><meta property="og:description" content="Local termite and commercial pest control guidance for ${esc(name)}."><meta property="og:url" content="${base}/serving-areas/${state.slug}/${slug}.html"><meta property="og:image" content="${base}/og-image.png">
<link rel="stylesheet" href="/style.css?v=8"><script>document.documentElement.className="js"</script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Service',name:`Pest and termite control in ${name}`,provider:{'@type':'Organization',name:'Pest Defence',telephone:'+919024362605',url:base},areaServed:{'@type':'AdministrativeArea',name:`${name}, ${state.name}`},serviceType:'Termite and commercial pest control'})}</script>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:`${base}/`},{'@type':'ListItem',position:2,name:'Serving Areas',item:`${base}/serving-areas/`},{'@type':'ListItem',position:3,name:state.name,item:`${base}/serving-areas/${state.slug}/`},{'@type':'ListItem',position:4,name,item:`${base}/serving-areas/${state.slug}/${slug}.html`}]})}</script>
<script type="application/ld+json">${faqJson(faq)}</script>
</head><body>${header}<main data-layout="${layoutNo}">${commonStart}${body}
${termiteEvidenceSection(state,name,slug)}
<section class="alt"><div class="wrap"><h2>Pest &amp; Termite Control Services in ${esc(name)}</h2><p>Compare the service that best matches the building and suspected pest. The final method should follow an inspection, product label and written scope.</p><div class="grid">${serviceHtml}</div></div></section>
<section><div class="wrap"><h2>Nearby areas and state coverage</h2><p>Explore adjoining locations and the parent hub for broader planning across ${esc(state.name)}.</p><div class="grid">${nearbyHtml}<a class="card" href="/serving-areas/${state.slug}/"><h3>${esc(state.name)} State Hub</h3><p>Browse every location in this state.</p><strong>Explore ${esc(state.name)} →</strong></a><a class="card" href="/serving-areas/"><h3>All Serving Areas</h3><p>Browse states and major industrial corridors.</p><strong>Explore coverage →</strong></a></div></div></section>
<section class="alt"><div class="wrap"><h2>${esc(name)} pest control FAQs</h2>${faqHtml}</div></section>
<section class="cta"><div class="wrap"><h2>Arrange an inspection in ${esc(name)}</h2><p>Describe the signs, property type and preferred visit window. We can explain the next step before work is scheduled.</p><a class="btn" href="tel:+919024362605">Call +91 90243 62605</a><a class="btn gh" href="/contact/">Send an enquiry</a></div></section></main>${footer}<a class="fl" href="https://wa.me/919024362605" rel="noopener">WhatsApp</a><script src="/app.js?v=7" defer></script></body></html>`;
}

function riskText(state,name) {
  if (/coastal|Gujarat/.test(state.name)) return `In humid or monsoon-affected districts, check external plaster cracks, dock drainage and loading-bay dampness before assuming damage is isolated to woodwork.`;
  if (state.name==='Rajasthan') return `Dry exterior soil can crack in heat, while planters and leaks create isolated wet zones that termites can use as stable routes.`;
  if (state.name==='Punjab') return `Canal irrigation and long-term storage moisture can keep lower wall areas damp, making regular lower-wall and drain checks important.`;
  return `Repeated leaks, compacted fill and changing tenant fit-outs can interrupt or create new pathways around the property.`;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,content);
}

const standardsGuideSection = `<section class="alt"><div class="wrap"><h2>Termite biology and IS 6313 guide</h2><p>The guide summarizes about 338 termite species recorded in India and explains why shelter tubes, discarded wings, hollow timber, pellets and damp areas are inspection clues rather than a diagnosis on their own. IS 6313 separates constructional measures (Part 1), pre-construction soil treatment (Part 2) and treatment of existing buildings (Part 3).</p><p>Its charts, source notes, rate tables, quantity calculator and FAQs are available in the <a href="/termite-guide/is-6313.html">complete termite guide</a>. National figures and summarized rates are not local forecasts or treatment instructions; confirm the current BIS edition, registered product label and site conditions.</p></div></section>`;

// State hubs
for (const state of states) {
  const cards = state.locations.map(slug=>`<a class="card rv" href="/serving-areas/${state.slug}/${slug}.html"><i aria-hidden="true">📍</i><h3>${esc(nameFor(slug))}</h3><p>Termite, cockroach, fly and rodent control guidance for homes and commercial facilities.</p><strong>Explore ${esc(nameFor(slug))} →</strong></a>`).join('');
  const html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pest &amp; Termite Control Across ${esc(state.name)} | Pest Defence</title><meta name="description" content="Explore Pest Defence termite and commercial pest control locations across ${esc(state.name)}."><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"><link rel="canonical" href="${base}/serving-areas/${state.slug}/"><meta name="theme-color" content="#2a1608"><link rel="icon" type="image/png" href="/favicon-compressed.png"><link rel="stylesheet" href="/style.css?v=8"><script>document.documentElement.className="js"</script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:`${base}/`},{'@type':'ListItem',position:2,name:'Serving Areas',item:`${base}/serving-areas/`},{'@type':'ListItem',position:3,name:state.name,item:`${base}/serving-areas/${state.slug}/`}]})}</script></head><body>${header}<main><div class="ph"><div class="wrap">${breadcrumb([{url:'/',name:'Home'},{url:'/serving-areas/',name:'Serving Areas'},{url:`/serving-areas/${state.slug}/`,name:state.name}])}<div class="eb">${esc(state.name)} coverage</div><h1>Pest &amp; Termite Control in ${esc(state.name)}</h1><p>Explore local treatment guidance for ${esc(state.industries)} across ${esc(state.estates)} and nearby urban centres.</p><a class="btn" href="tel:+919024362605">Call +91 90243 62605</a></div></div><section><div class="wrap"><h2>Choose a ${esc(state.name)} location</h2><div class="grid">${cards}</div></div></section><section class="alt"><div class="wrap"><h2>Regional pest and termite planning</h2><p>${esc(state.name)} includes ${esc(state.soil)}. The appropriate plan depends on building stage, industry, moisture and audit requirements. Local estate and logistics details should guide pre-construction barriers, warehouse AMC, loading-bay pest control and residential woodwork protection.</p><div class="grid">${serviceDefs.map(x=>`<a class="card" href="/serving-areas/${x[0]}.html"><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p><strong>View service →</strong></a>`).join('')}</div></div></section>${termiteEvidenceSection(state,state.name,null)}</main>${footer}<a class="fl" href="https://wa.me/919024362605" rel="noopener">WhatsApp</a><script src="/app.js?v=7" defer></script></body></html>`;
  write(path.join(root,'serving-areas',state.slug,'index.html'),html);

  // Generate location pages
  state.locations.forEach((slug, i) => {
    const globalIndex = states.slice(0,states.indexOf(state)).reduce((n,s)=>n+s.locations.length,0)+i;
    const layoutNo = ((Math.floor(globalIndex/10)%5)+1);
    write(path.join(root,'serving-areas',state.slug,slug+'.html'),layout(nameFor(slug),state,slug,layoutNo));
  });
}

// Dedicated service pages
for (const [slug,name,summary,targets] of serviceDefs) {
  const links = states.map(s=>`<a class="card" href="/serving-areas/${s.slug}/"><h3>${esc(s.name)}</h3><p>Explore cities and industrial corridors in ${esc(s.name)}.</p><strong>View ${esc(s.name)} →</strong></a>`).join('');
  const faqs = [
    {q:`What is included in ${name}?`,a:`The scope is based on an on-site inspection and should state target areas, method, approved product details, safety instructions, records and follow-up.`},
    {q:`How do you plan treatment for an operating facility?`,a:`Operating facilities need an access plan, area isolation where required, work-permit coordination and re-entry guidance before pesticides are applied.`},
    {q:`How soon can ${name} be arranged?`,a:`Call +91 90243 62605 to confirm location coverage, access and scheduling.`}
  ];
  const html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)} Across India | Pest Defence</title><meta name="description" content="${esc(summary)}. Inspection-led ${esc(name.toLowerCase())} for ${esc(targets)}."><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"><link rel="canonical" href="${base}/serving-areas/${slug}.html"><meta name="theme-color" content="#2a1608"><link rel="icon" type="image/png" href="/favicon-compressed.png"><link rel="stylesheet" href="/style.css?v=8"><link rel="stylesheet" href="/css/pest-tools.css?v=1"><script>document.documentElement.className="js"</script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Service',name,provider:{'@type':'Organization',name:'Pest Defence',telephone:'+919024362605',url:base},areaServed:states.map(s=>({'@type':'AdministrativeArea',name:s.name})),serviceType:name})}</script><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:`${base}/`},{'@type':'ListItem',position:2,name:'Serving Areas',item:`${base}/serving-areas/`},{'@type':'ListItem',position:3,name,item:`${base}/serving-areas/${slug}.html`}]})}</script><script type="application/ld+json">${faqJson(faqs)}</script></head><body>${header}<main><div class="ph"><div class="wrap">${breadcrumb([{url:'/',name:'Home'},{url:'/serving-areas/',name:'Serving Areas'},{url:`/serving-areas/${slug}.html`,name:name}])}<div class="eb">Inspection-led service</div><h1>${esc(name)}</h1><p>${esc(summary)}. Suitable for ${esc(targets)}, subject to an on-site risk assessment and the applicable product label.</p><a class="btn" href="tel:+919024362605">Call +91 90243 62605</a><a class="btn gh" href="/contact/">Request a service plan</a></div></div>
<section><div class="wrap"><h2>What the service includes</h2><p>We begin by identifying pest evidence, moisture or entry routes, occupied areas and operational constraints. The proposal should explain the inspection findings, non-chemical corrections, target zones, approved product or physical control method, preparation, safety measures, schedule and written follow-up.</p><p>For ${esc(targets)}, successful control usually depends on more than an isolated application. Leak repair, sealing, waste control, stock rotation, cleaning and monitoring may be required to prevent recurrence. Any warranty or AMC should clearly state exclusions and client responsibilities.</p></div></section>
<section class="alt"><div class="wrap"><h2>Regional hubs</h2><div class="grid">${links}</div></div></section>
${standardsGuideSection}
${toolPanels(['commercial-termite-control','commercial-pest-control','rodent-and-warehouse-pest-management'].indexOf(slug)>=0)}
<section><div class="wrap"><h2>Service documentation</h2><div class="steps"><div><h3>Inspection</h3><p>Map evidence and conducive conditions.</p></div><div><h3>Plan</h3><p>Define treatment and corrective actions.</p></div><div><h3>Execution</h3><p>Apply approved methods with safety controls.</p></div><div><h3>Verification</h3><p>Record findings and monitor recurrence.</p></div></div></div></section>
<section class="alt"><div class="wrap"><h2>${esc(name)} FAQs</h2>${faqs.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></section></main>${footer}<a class="fl" href="https://wa.me/919024362605" rel="noopener">WhatsApp</a><script src="/app.js?v=7" defer></script><script src="/js/pest-tools.js?v=3" defer></script></body></html>`;
  write(path.join(root,'serving-areas',slug+'.html'),html);
}

// Searchable main serving-areas hub
const stateCards = states.map(s=>`<a class="card rv" href="/serving-areas/${s.slug}/"><i aria-hidden="true">📍</i><h3>${esc(s.name)}</h3><p>${esc(s.locations.length)} city, district, industrial corridor and warehouse-location guides.</p><strong>Browse ${esc(s.name)} →</strong></a>`).join('');
const hubServiceCards = serviceDefs.map(x=>`<a class="card rv" href="/serving-areas/${x[0]}.html"><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p><strong>View service →</strong></a>`).join('');
const allLocationCards = states.flatMap(s=>s.locations.map(slug=>({state:s,slug,name:nameFor(slug)}))).map(x=>`<a class="card location-card" data-name="${esc(x.name.toLowerCase())}" href="/serving-areas/${x.state.slug}/${x.slug}.html"><h3>${esc(x.name)}</h3><p>${esc(x.state.name)}</p></a>`).join('');
const hubHtml = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pest &amp; Termite Control Serving Areas | Pest Defence</title><meta name="description" content="Find Pest Defence termite, cockroach, fly and warehouse pest control coverage across Rajasthan, Haryana, Uttar Pradesh, Gujarat, Punjab and Madhya Pradesh."><meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"><link rel="canonical" href="${base}/serving-areas/"><meta name="theme-color" content="#2a1608"><link rel="icon" type="image/png" href="/favicon-compressed.png"><link rel="stylesheet" href="/style.css?v=8"><script>document.documentElement.className="js"</script></head><body>${header}<main><div class="ph"><div class="wrap">${breadcrumb([{url:'/',name:'Home'},{url:'/serving-areas/',name:'Serving Areas'}])}<div class="eb">Regional coverage</div><h1>Pest &amp; Termite Control Serving Areas</h1><p>Choose a state or search for a city, district, industrial estate or warehouse corridor.</p><a class="btn" href="tel:+919024362605">Call +91 90243 62605</a></div></div>
<section><div class="wrap"><h2>Choose a state</h2><div class="grid">${stateCards}</div></div></section>
${standardsGuideSection}
<section class="alt"><div class="wrap"><h2>Commercial and pest control services</h2><div class="grid">${hubServiceCards}</div></div></section>
<section><div class="wrap"><h2>Search locations</h2><label for="area-search">Location name</label><input id="area-search" type="search" placeholder="Search Jaipur, GIDC, warehouse or district" style="width:100%;margin:8px 0 18px;padding:12px;border:1px solid var(--l);border-radius:10px"><div class="grid" id="area-results">${allLocationCards}</div></div></section></main>${footer}<a class="fl" href="https://wa.me/919024362605" rel="noopener">WhatsApp</a><script src="/app.js?v=7" defer></script><script>document.getElementById('area-search').addEventListener('input',function(){const q=this.value.toLowerCase().trim();document.querySelectorAll('.location-card').forEach(function(c){c.style.display=!q||c.dataset.name.includes(q)||c.textContent.toLowerCase().includes(q)?'block':'none'})})</script></body></html>`;
write(path.join(root,'serving-areas','index.html'),hubHtml);

// Update sitemap while retaining the existing index and static paths
let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
const urls = new Map();
urls.set(base+'/',now);
urls.set(base+'/serving-areas/',now);
urls.set(base+'/termite-guide/is-6313.html',now);
urls.set(base+'/track-warranty.html',now);
for (const state of states) {
  urls.set(`${base}/serving-areas/${state.slug}/`,now);
  for (const slug of state.locations) urls.set(`${base}/serving-areas/${state.slug}/${slug}.html`,now);
}
for (const [slug] of serviceDefs) urls.set(`${base}/serving-areas/${slug}.html`,now);

// Preserve non-serving-area sitemap entries and the standalone requested city hubs.
const old = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const standaloneCityHubs = new Set(['beawar','bhiwadi','jaipur','jodhpur','pali','kulana']);
for (const m of old.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = m[1];
  const cityHub = url.match(/^https:\/\/pestdefence\.in\/serving-areas\/([^/]+)\/$/);
  if (!url.startsWith(`${base}/serving-areas/`) || (cityHub && standaloneCityHubs.has(cityHub[1]))) urls.set(url,now);
}
for (const u of urls) sitemap += `<url><loc>${u[0]}</loc><lastmod>${u[1]}</lastmod></url>\n`;
sitemap += `</urlset>\n`;
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap);

console.log(`Generated ${states.reduce((n,s)=>n+s.locations.length,0)} location pages, ${states.length} state hubs and ${serviceDefs.length} service pages.`);
