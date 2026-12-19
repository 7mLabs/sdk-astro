'use strict';
// Run old calls unchanged against a supported public baseline and the candidate.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const previousPath=path.resolve(process.env.BASELINE_ASTRO_MODULE||'artifacts/public-baseline/node_modules/@7mlabs/astrology');
const currentPath=path.resolve(process.env.ASTRO_ENGINE_MODULE||path.join(root,'bindings/node'));
const previous=require(previousPath),current=require(currentPath);
const baselineVersion=require(path.join(previousPath,'package.json')).version;
assert(['1.0.2','1.1.0','1.1.1','1.1.2','1.1.3','1.2.0','1.2.1','1.2.2','1.3.0','1.4.0','1.5.0'].includes(baselineVersion));
const strictBaseline=['1.1.2','1.1.3','1.2.0','1.2.1','1.2.2','1.3.0','1.4.0','1.5.0'].includes(baselineVersion);
const additions=[];
const extraFields=new Set(['operation','chartKind','inputProvenance','rulershipRulesVersion','houseAssignment','sourceBirth']);
const normalizeMessage=s=>s.replaceAll('`includeMetadata`, ','').replaceAll(', `includeMetadata`','').replaceAll('`sourceContext`, ','').replaceAll(', `sourceContext`','').replaceAll('`otherSourceContext`, ','').replaceAll(', `otherSourceContext`','').replaceAll('GeometryInput','Request');
const angularCorrections=[];
function compare(a,b,where='') {
 if(a===b)return;
 if(where.endsWith('/engineVersion'))return;
 if(!strictBaseline&&where.includes('/errors/')&&where.endsWith('/message')){assert.equal(normalizeMessage(b),normalizeMessage(a),where);return;}
 // The only intended numerical change to legacy results, kept explicit.
 if(!strictBaseline&&where.endsWith('/signedDelta')&&a===180&&b===-180){angularCorrections.push(where);return;}
 if(Array.isArray(a)){assert(Array.isArray(b),where);assert.equal(a.length,b.length,where);for(let i=0;i<a.length;i++)compare(a[i],b[i],`${where}/${i}`);return;}
 if(a!==null&&typeof a==='object'){assert(b!==null&&typeof b==='object',where);for(const key of Object.keys(b).filter(key=>!Object.hasOwn(a,key))){assert(!strictBaseline&&/(?:\/calculation(?:\/composite)?|\/sourceCalculations\/[AB])$/.test(where)&&extraFields.has(key),`Unexpected addition: ${where}/${key}`);additions.push(`${where}/${key}`);}for(const key of Object.keys(a))compare(a[key],b[key],`${where}/${key}`);return;}
 assert.deepEqual(b,a,where);
}
const cases=JSON.parse(fs.readFileSync(path.join(root,'tests/conformance/cases.json')));
for(const test of cases){const raw=test.rawRequest||JSON.stringify(test.request);compare(JSON.parse(previous.calculateJson(raw)),JSON.parse(current.calculateJson(raw)),test.name);}
if (['1.2.0', '1.2.1','1.2.2','1.3.0','1.4.0','1.5.0'].includes(baselineVersion)) {
  for (const fixture of ['horary-request.json', 'horary-polar-request.json']) {
    const request = JSON.parse(fs.readFileSync(path.join(root, 'examples', fixture), 'utf8'));
    const original = previous.calculate(request);
    compare(original, current.calculate(request), fixture);
    assert.equal(current.renderChartSvg(original), previous.renderChartSvg(original), fixture);
  }
}
if (baselineVersion === '1.5.0') {
  const request = require('../examples/horary-lilly-timeline.json');
  compare(previous.calculate(request), current.calculate(request), 'Lilly timeline');
}
if (['1.4.0','1.5.0'].includes(baselineVersion)) {
  for (const file of ['horary-lilly-request', 'horary-lilly-partner-money', 'forecast-transit-range-request']) {
    const request = require('../examples/' + file + '.json');
    compare(previous.calculate(request), current.calculate(request), file);
  }
}
if (baselineVersion === '1.3.0') {
  const request = require('../examples/horary-lilly-request.json');
  const oldChart = previous.calculate(request);
  const candidate = current.calculate(request);
  assert.equal(candidate.data.lillyEvidence.dignities.length, 7);
  delete candidate.data.lillyEvidence;
  compare(oldChart, candidate, 'previous Lilly fields');
  const range = require('../examples/forecast-transit-range-request.json');
  compare(previous.calculate(range), current.calculate(range), 'Transit Range');
}
const davisonVariants = baselineVersion === '1.0.2' ? [] : ['corrected', 'uncorrected'];
for (const variant of davisonVariants) {
  const raw = fs.readFileSync(path.join(root, 'examples', `davison-${variant}-request.json`), 'utf8');
  compare(JSON.parse(previous.calculateJson(raw)), JSON.parse(current.calculateJson(raw)), `davison/${variant}`);
}
const helpers=[['geometry','normalize',{longitude:-10}],['geometry','separation',{longitude1:350,longitude2:10}],['geometry','midpoint',{longitude1:350,longitude2:10}],['houses','locate',{longitude:350,houseCusps:Array.from({length:12},(_,i)=>i*30)}]];
for(const [group,action,input]of helpers)compare(previous[group][action](input),current[group][action](input),`${group}.${action}`);
const local={operation:'natalDomains',local:{year:1995,month:6,day:15,hour:14,minute:30},timeZone:'Asia/Ho_Chi_Minh',location:{latitude:10.8231,longitude:106.6297},additionalPoints:'all',domains:['love']};
const a=previous.calculateFromLocal(local),b=current.calculateFromLocal(local);compare(a,b,'calculateFromLocal');
for(const sdk of [previous,current])compare(sdk.calculateFromLocal(local),sdk.expandContext(sdk.compressPayload(sdk.calculateFromLocal(local))),'compression roundtrip');
const options={sections:['wheel','houseFocus'],focus:{house:7,mode:'highlight'}};
compare(previous.buildChartModel(a,options),current.buildChartModel(b,options),'buildChartModel');
// Pass the identical legacy payload so embedded metadata cannot differ by version.
assert.equal(current.renderChartSvg(a,options),previous.renderChartSvg(a,options),'legacy SVG');
compare(previous.resolveBirthTime({local:local.local,timeZone:local.timeZone}),current.resolveBirthTime({local:local.local,timeZone:local.timeZone}),'resolveBirthTime');
const report={result:'passed',baseline:baselineVersion,candidate:require(path.join(currentPath,'package.json')).version,platform:process.platform,arch:process.arch,cases:cases.length,davisonVariants,helpers:helpers.length,services:['calculateFromLocal','resolveBirthTime','SVG','model','compression roundtrip'],strictBaseline,ignoredFields:['engineVersion'],addedMetadataPaths:[...new Set(additions)],angularCorrections};
fs.mkdirSync(path.join(root,'artifacts'),{recursive:true});fs.writeFileSync(path.join(root,'artifacts/upgrade-compatibility.json'),JSON.stringify(report,null,2)+'\n');fs.writeFileSync(path.join(root,'artifacts/public-compatibility.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
