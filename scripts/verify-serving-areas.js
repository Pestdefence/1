const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const states = [
  ['rajasthan',['jaipur','kalwara-jaipur','sanganer-jaipur','sitapura-industrial-area-jaipur','vki-industrial-area-jaipur','jhotwara-jaipur','kaladera-jaipur','bagru-jaipur','bassi-jaipur','chaksu-jaipur','chomu-jaipur','shahpura-jaipur','dudu-jaipur','ajmer-road-warehousing-jaipur','bhiwadi','khushkhera','tapukara','chopanki','neemrana','behror','ghiloth','alwar','matsya-industrial-area-alwar','ajmer','kishangarh','gegal-ajmer','beawar','bijainagar','jodhpur','boranada-sez-jodhpur','basni-jodhpur','pali','rohat-pali','sojat','sumerpur','udaipur','madri-udaipur','kaladwas-udaipur','bhilwara','chittorgarh','nimbahera','kota','indraprastha-industrial-area-kota','ranpur-kota','ramganj-mandi','bundi','baran','sri-ganganagar','suratgarh','hanumangarh','bikaner','bichhwal-bikaner','nokha','barmer','pachpadra','balotra','abu-road','sirohi']],
  ['haryana',['kulana-jhajjar','jhajjar','badli-jhajjar','rel-met-city-jhajjar','bahadurgarh','gurugram','imt-manesar','bilaspur-tauru-road-warehousing','farrukhnagar','sohna','rewari','imt-bawal','dharuhera','sonipat','kundli-sonipat','rai-sonipat','kharkhoda','panipat','samalkha','faridabad','imt-faridabad','ballabgarh','palwal','prithla','hisar','sirsa','rohtak']],
  ['uttar-pradesh',['dadri-up','greater-noida','surajpur-greater-noida','ecotech-greater-noida','noida','jewar-yeida','ghaziabad','sahibabad','loni-ghaziabad','tronica-city','hapur','pilkhuwa','sikandrabad','khurja','bulandshahr','aligarh','talanagri-aligarh','mathura','kosi-kotwan','agra','sikandra-agra','kuberpur-agra','meerut']],
  ['delhi',['delhi','okhla-industrial-area-delhi','mohan-cooperative-delhi','bawana-industrial-area-delhi','narela-industrial-area-delhi','mayapuri-delhi','kirti-nagar-delhi','naraina-delhi','mundka-delhi','nangloi-delhi','patparganj-delhi','lawrence-road-delhi','azadpur-mandi-delhi']],
  ['gujarat',['ahmedabad','sanand-gidc','changodar-ahmedabad','bavla-ahmedabad','naroda-gidc','vatva-gidc','dholera-sir','gandhinagar','kalol-gidc','mehsana','kadi-gidc','palanpur','deesa','surat','hazira-surat','sachin-gidc','vapi-gidc','vadodara','savli-gidc','halol-gidc','bharuch','ankleshwar-gidc','dahej-sez','gandhidham','mundra-sez','morbi','rajkot','metoda-gidc']],
  ['punjab',['ludhiana','focal-point-ludhiana','sahnewal-ludhiana','khanna-punjab','mohali','derabassi','lalru','zirakpur','patiala','rajpura','jalandhar','kartarpur-jalandhar','amritsar','bathinda','mandi-gobindgarh']],
  ['madhya-pradesh',['indore','pithampur-sez-dhar','sanwer-road-indore','dewas','ujjain','vikram-udyogpuri-ujjain','bhopal','mandideep-industrial-area','govindpura-bhopal','gwalior','malanpur-industrial-area','neemuch','nayagaon-neemuch','mandsaur','ratlam']]
];
const services=['anti-termite-treatment','commercial-termite-control','residential-termite-control','commercial-pest-control','cockroach-control-services','fly-control-management','rodent-and-warehouse-pest-management'];
const pages=[];
for (const [state,locations] of states) {
  pages.push(path.join(root,'serving-areas',state,'index.html'));
  for (const slug of locations) pages.push(path.join(root,'serving-areas',state,slug+'.html'));
}
for (const slug of services) pages.push(path.join(root,'serving-areas',slug+'.html'));
pages.push(path.join(root,'serving-areas','index.html'));

const failures=[];
for (const file of pages) {
  if (!fs.existsSync(file) || fs.statSync(file).size===0) failures.push(`Missing or empty: ${path.relative(root,file)}`);
  else {
    const html=fs.readFileSync(file,'utf8');
    if (/name=["']robots["'][^>]*noindex/i.test(html)) failures.push(`Noindex: ${path.relative(root,file)}`);
    for (const m of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      const ref=m[1];
      if (/^(https?:|tel:|mailto:|javascript:)/.test(ref)) continue;
      if (ref.startsWith('data:')) continue;
      const clean=decodeURIComponent(ref.split('?')[0]);
      let target;
      if (clean.startsWith('/')) target=path.join(root,clean.replace(/^\/+/,''));
      else target=path.resolve(path.dirname(file),clean);
      if (clean.startsWith('/') && clean.endsWith('/')) target=path.join(target,'index.html');
      if (!fs.existsSync(target) && !fs.existsSync(target+'.html') && !fs.existsSync(path.join(target,'index.html'))) failures.push(`Broken link ${ref}: ${path.relative(root,file)}`);
    }
  }
}

const locationPages=[];
for (const [state,locations] of states) for (const slug of locations) locationPages.push(path.join(root,'serving-areas',state,slug+'.html'));
for (let i=0;i<locationPages.length;i++) {
  const html=fs.readFileSync(locationPages[i],'utf8');
  const m=html.match(/<main data-layout="([1-5])">/);
  if (!m) failures.push(`Missing layout marker: ${path.relative(root,locationPages[i])}`);
  if (i%10===0) {
    const batch=[];
    for (let j=i;j<Math.min(i+10,locationPages.length);j++) {
      const text=fs.readFileSync(locationPages[j],'utf8');
      const x=text.match(/<main data-layout="([1-5])">/)?.[1];
      batch.push(x);
    }
    if (new Set(batch).size!==1) failures.push(`Batch ${Math.floor(i/10)+1} does not use one consistent layout`);
  }
}

if (failures.length) {
  console.error(failures.slice(0,100).join('\n'));
  process.exit(1);
}
console.log(`Verified ${pages.length} pages, ${locationPages.length} location pages, relative assets and internal links.`);
