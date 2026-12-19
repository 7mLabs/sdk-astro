'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const sdk = require(process.env.ASTRO_ENGINE_MODULE || path.join(root, 'bindings/node'));
const Ajv = require(process.env.AJV_2020_MODULE || 'ajv/dist/2020');
const ajv = new Ajv({strict: true, allErrors: true});
for (const filename of fs.readdirSync(path.join(root, 'schemas'))) {
  ajv.addSchema(JSON.parse(fs.readFileSync(path.join(root, 'schemas', filename))));
}
const schema = name => ajv.getSchema('urn:7mlabs:astrology:' + name + ':1.0');
const check = (name, value, valid = true) => {
  const validate = schema(name);
  assert.equal(validate(value), valid, JSON.stringify(validate.errors));
};
const request = require('../../examples/horary-request.json');
check('horary-request', request);
const expected = sdk.calculate(request);
check('horary-response', expected);
assert.equal(expected.calculation.houseOrder, 'increasingLongitude');
assert.deepEqual(sdk.calculate({...request, ruleset: 'western-traditional-v1'}), expected);
const {utc, location} = request.moment;
const local = {...request, moment: {local: {...utc, hour: 15}, timeZone: 'Asia/Ho_Chi_Minh', location}};
check('calculate-from-local', local);
const resolved = sdk.calculateFromLocal(local);
check('horary-response', resolved);
assert.deepEqual(resolved.data, expected.data);
const beforeIngress = {...request, moment: {utc: {...utc, day: 20, hour: 3}, location}};
const voidResult = sdk.calculate(beforeIngress);
check('horary-response', voidResult);
assert.equal(voidResult.data.voidOfCourseMoon.isVoidOfCourse, true);
assert.equal(voidResult.data.voidOfCourseMoon.nextAspect, null);
assert.equal(expected.data.voidOfCourseMoon.nextAspect.otherBodyId, 'sun');
const lillyRequest = require('../../examples/horary-lilly-request.json');
check('horary-request', lillyRequest);
const lilly = sdk.calculate(lillyRequest);
check('horary-response', lilly);
const legacy = sdk.calculate({...lillyRequest, ruleset: 'western-traditional-v1'});
assert.deepEqual(lilly.data.chart.houseCusps, legacy.data.chart.houseCusps);
assert.equal(legacy.data.voidOfCourseMoon.isVoidOfCourse, true);
const trine = lilly.data.chart.aspects.find(a => a.body1 === 'sun' && a.body2 === 'saturn');
assert.equal(trine.angle, 120);
assert.equal(trine.maxOrb, 13.5);
assert.ok(Math.abs(trine.orb - 10.48029) < 1e-5);
assert.ok(!legacy.data.chart.aspects.some(a => a.body1 === 'sun' && a.body2 === 'saturn'));
const lunar = lilly.data.voidOfCourseMoon;
assert.equal(lunar.isVoidOfCourse, false);
assert.equal(lunar.hasSeparatingContact, true);
assert.equal(lunar.nextAspect.otherBodyId, 'saturn');
assert.equal(lunar.nextAspect.angle, 0);
assert.ok(lunar.nextAspect.julianDayUt1 > lunar.nextIngress.julianDayUt1);
assert.equal(lunar.nextAspect.utc.hour, 20);
assert.equal(lunar.nextAspect.utc.minute, 44);
const localLilly = {...lillyRequest, moment: {local: {...lillyRequest.moment.utc, hour: 10}, timeZone: 'Asia/Ho_Chi_Minh', location}};
check('calculate-from-local', localLilly);
assert.deepEqual(sdk.calculateFromLocal(localLilly).data, lilly.data);
assert.deepEqual(sdk.expandContext(sdk.compressPayload(lilly)), lilly);
assert.match(sdk.renderChartSvg(lilly, {chart: 'horary'}), /<svg/);
for (const [day, hour, separating, application] of [[1, 15, false, 'saturn'], [3, 0, true, undefined]]) {
  const utc = {...lillyRequest.moment.utc, day, hour};
  const chart = sdk.calculate({...lillyRequest, moment: {utc, location}});
  check('horary-response', chart);
  const moon = chart.data.voidOfCourseMoon;
  assert.equal(moon.hasSeparatingContact, separating);
  assert.equal(moon.isVoidOfCourse, true);
  assert.equal(moon.nextAspect, null);
  assert.equal(moon.applicationWithoutSeparation?.otherBodyId, application);
}
const wrongHouse = {...lillyRequest, moment: {...lillyRequest.moment, houseSystem: 'wholeSign'}};
check('horary-request', wrongHouse, false);
assert.equal(JSON.parse(sdk.calculateJson(JSON.stringify(wrongHouse))).errors[0].code, 'INVALID_INPUT');
const polarRequest = require('../../examples/horary-polar-request.json');
check('horary-request', polarRequest);
const polar = sdk.calculate(polarRequest);
check('horary-response', polar);
assert.equal(polar.calculation.houseSystem, 'regiomontanus');
assert.equal(polar.calculation.houseOrder, 'decreasingLongitude');
const southernMoment = {
  utc: {...polarRequest.moment.utc, hour: 4},
  location: {...polarRequest.moment.location, latitude: -polarRequest.moment.location.latitude},
};
const south = sdk.calculate({...polarRequest, moment: southernMoment});
check('horary-response', south);
assert.equal(south.calculation.houseOrder, 'decreasingLongitude');
// Direct Swiss house positions with ecliptic latitude fixed at zero.
const bodyHouses = result => Object.fromEntries(result.data.chart.placements.map(p => [p.id, p.house]));
assert.deepEqual(bodyHouses(polar), {sun: 4, moon: 11, mercury: 4, venus: 4, mars: 9, jupiter: 10, saturn: 11});
assert.deepEqual(bodyHouses(south), {sun: 10, moon: 5, mercury: 10, venus: 11, mars: 3, jupiter: 4, saturn: 5});
const polarModel = sdk.buildChartModel(polar, {chart: 'horary'});
assert.equal(polarModel.houses.length, 12);
assert.ok(polarModel.houses.every(house => house.signedWidth === -house.width));
assert.ok(Math.abs(polarModel.houses.reduce((total, house) => total + house.width, 0) - 360) < 1e-7);
assert.deepEqual(sdk.expandContext(sdk.compressPayload(polar)), polar);
const wholeSign = sdk.calculate({...polarRequest, moment: {...polarRequest.moment, houseSystem: 'wholeSign'}});
assert.equal(wholeSign.calculation.houseOrder, 'increasingLongitude');
assert.notDeepEqual(polar.data.chart.houseCusps, wholeSign.data.chart.houseCusps);
for (const patch of [{ruleset: 'unknown'}, {quesitedHouse: 0}, {quesitedHouse: 13}]) {
  const invalid = {...request, ...patch};
  check('horary-request', invalid, false);
  const failure = JSON.parse(sdk.calculateJson(JSON.stringify(invalid)));
  check('horary-response', failure);
  assert.equal(failure.errors[0].code, 'INVALID_INPUT');
}

// Same instant and roles as the public 1.3.0 Lilly example.
const money = require('../../examples/horary-lilly-partner-money.json');
check('horary-request', money);
const result = sdk.calculate(money);
check('horary-response', result);
const evidence = result.data.lillyEvidence;
assert.equal(evidence.sect, 'day');
assert.ok(evidence.sunAltitudeDegrees > 57 && evidence.sunAltitudeDegrees < 59);
assert.equal(evidence.turnedHouse.significator.houseNumber, 8);
assert.equal(evidence.turnedHouse.significator.rulerBodyId, 'mercury');
assert.deepEqual(evidence.turnedHouse.sharedRulerWith, []);
assert.equal(evidence.dignities.find(p => p.bodyId === 'saturn').fall, true);
assert.deepEqual(evidence.dignities.find(p => p.bodyId === 'venus').ownDignities, ['domicile']);
const reception = (host, guest) => evidence.receptions.find(r => r.receiverBodyId === host && r.receivedBodyId === guest);
assert.deepEqual(reception('saturn', 'sun').grounds, ['term']);
assert.deepEqual(reception('sun', 'saturn').grounds, ['exaltation','triplicity']);
assert.equal(reception('saturn', 'sun').mutual, true);
assert.equal(reception('sun', 'jupiter').mutual, false);
assert.equal(reception('jupiter', 'sun'), undefined);
assert.ok(evidence.receptions.every(r => r.receiverBodyId !== r.receivedBodyId));
assert.equal(lilly.data.lillyEvidence.turnedHouse, null);
assert.equal(legacy.data.lillyEvidence, undefined);
const night = sdk.calculate({...money, moment:{...money.moment, utc:{...money.moment.utc, hour:16}}});
assert.equal(night.data.lillyEvidence.sect, 'night');
for (const d of night.data.lillyEvidence.dignities) {
  const signs = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
  assert.equal(d.rulers.triplicity, ['jupiter','moon','mercury','mars'][signs.indexOf(d.sign)%4]);
}
const wrapped = sdk.calculate({...money, quesitedHouse:1, turnedHouse:{baseHouse:12,relativeHouse:2}});
assert.deepEqual(wrapped.data.lillyEvidence.turnedHouse.sharedRulerWith,['querent','quesited']);
assert.equal(wrapped.data.lillyEvidence.turnedHouse.significator.houseNumber,1);
const localMoney = {...localLilly, turnedHouse:money.turnedHouse};
check('calculate-from-local',localMoney);
assert.deepEqual(sdk.calculateFromLocal(localMoney).data,result.data);
for (const bad of [
  {...money,ruleset:'western-traditional-v1'}, {...money,turnedHouse:null},
  {...money,turnedHouse:{baseHouse:0,relativeHouse:1}}, {...money,turnedHouse:{baseHouse:7,relativeHouse:13}},
  {...money,turnedHouse:{baseHouse:7,relativeHouse:2.5}},
]) {
  check('horary-request',bad,false);
  assert.equal(JSON.parse(sdk.calculateJson(JSON.stringify(bad))).errors[0].code,'INVALID_INPUT');
}
console.log('Horary schemas, time, lunar contacts, dignities, directional reception and turned houses passed');

const timelineRequest = require('../../examples/horary-lilly-timeline.json');
const timelineFixture = require('../conformance/horary-lilly-timeline.json');
check('horary-request', timelineRequest);
const full = sdk.calculate(timelineRequest);
check('horary-response', full);
const extended = full.data.lillyEvidence;
assert.equal(extended.timeline.status, timelineFixture.status);
assert.deepEqual(extended.timeline.events.map(e => [e.type,e.bodyIds,e.phase]), timelineFixture.events);
assert.equal(extended.accidentalDignities.bodies.length, 7);
const localTimeline = {...localMoney, lillyAnalysis:timelineRequest.lillyAnalysis};
check('calculate-from-local',localTimeline);
assert.deepEqual(sdk.calculateFromLocal(localTimeline).data,full.data);
assert.equal(result.data.lillyEvidence.timeline,undefined);
assert.equal(result.data.lillyEvidence.accidentalDignities,undefined);
function scanOn(day,hour,bodyIds,historyDays,futureDays) {
  const moment = {...money.moment,utc:{year:2026,month:1,day,hour,minute:0}};
  const result = sdk.calculate({...money,moment,lillyAnalysis:{timeline:{bodyIds,historyDays,futureDays}}});
  check('horary-response',result);
  return result.data.lillyEvidence.timeline;
}
const fullMoon = scanOn(2,16,['moon','sun'],1,1);
const exact = fullMoon.events.find(e => e.id === fullMoon.segmentEventId);
assert.equal(fullMoon.status,'exact');
assert.equal(exact.details.angle,180);
const usno = require('../../neutral-engine/crates/astro-core/tests/fixtures/usno-moon-phases-2026.json');
const reference = usno.phases[0];
const u = exact.utc;
const expectedUtc = Date.UTC(usno.year,reference.month-1,reference.day,reference.hour,reference.minute);
assert.ok(Math.abs(Date.UTC(u.year,u.month-1,u.day,u.hour,u.minute,u.second)-expectedUtc)<=usno.toleranceSeconds*1000);
assert.ok(fullMoon.mechanisms.some(m => m.kind === 'direct' && m.eventIds.includes(exact.id)));
const afterMoon = scanOn(3,11,['moon','sun'],1,1);
assert.equal(afterMoon.status,'separating');
assert.equal(afterMoon.events.find(e=>e.id===afterMoon.segmentEventId).phase,'history');
assert.equal(scanOn(1,12,['venus','mars'],0,1).status,'openAtEnd');
const query = timelineRequest.lillyAnalysis.timeline;
for (const invalid of [{}, {accidentalDignities:false}, {timeline:null},
  {timeline:{...query,bodyIds:['mars','mars']}},{timeline:{...query,futureDays:32}},
  {timeline:{...query,historyDays:-1}}, {timeline:{...query,bodyIds:['venus','pluto']}}]) {
  const req = {...money,lillyAnalysis:invalid};
  check('horary-request',req,false);
  assert.equal(JSON.parse(sdk.calculateJson(JSON.stringify(req))).errors[0].code,'INVALID_INPUT');
}
console.log('Optional Lilly timeline, published lunar opposition, history and open boundaries passed');

for (const sample of timelineFixture.mechanismCases) {
  const {bodyIds, historyDays, futureDays} = sample;
  const response = sdk.calculate({...money, moment:{...money.moment,utc:sample.utc},
    lillyAnalysis:{timeline:{bodyIds,historyDays,futureDays}}});
  const result = response.data.lillyEvidence.timeline;
  assert.equal(result.status,sample.status);
  const match = result.mechanisms.find(f => f.kind === sample.kind && f.thirdOrTurningBodyId === sample.thirdOrTurningBodyId);
  assert.ok(match,sample.kind);
  const trace = match.eventIds.map(id => result.events.find(event => event.id === id));
  assert.equal(trace.length,sample.trace.length);
  trace.forEach((e,i) => {
    assert.equal(e.type,sample.trace[i].type);
    assert.deepEqual(e.bodyIds,sample.trace[i].bodyIds);
    assert.ok(Math.abs(e.julianDayUt1-sample.trace[i].julianDayUt1)*86400 < 1);
  });
}

const request16 = require('../../examples/horary-lilly-extended.json');
const sample16 = require('../conformance/horary-lilly-extended.json');
check('horary-request',request16);
const output16 = sdk.calculate(request16);
check('horary-response',output16);
const {fortitudes,considerations,timeline:timeline16} = output16.data.lillyEvidence;
const {review} = timeline16;
for (const key of ['phase','firstFutureLimit','pairContacts']) assert.deepEqual(review[key],sample16[key]);
assert.ok(Math.abs(review.gapDegrees-sample16.gapDegrees)<1e-5);
const byId = new Map(timeline16.events.map(e => [e.id,e]));
assert.deepEqual(review.futureBoundaryIds.map(id=>byId.get(id).type),sample16.futureBoundaries);
assert.ok(timeline16.mechanisms.some(m=>m.kind==='refranation'));
assert.ok(review.chains.some(c=>c.bodyIds.join()===sample16.chain.join() && c.boundaryIds.length>0));
for(const chain of review.chains){
  assert.equal(chain.contactIds.length+1,chain.bodyIds.length);
  chain.contactIds.forEach((id,i)=>{
    const e=byId.get(id);
    assert.equal(e.type,'planetaryAspect');
    assert.ok(chain.bodyIds.slice(i,i+2).every(b=>e.bodyIds.includes(b)));
    if(i) assert.ok(e.julianDayUt1>byId.get(chain.contactIds[i-1]).julianDayUt1);
  });
}
const hour16=considerations.planetaryHour;
assert.equal(hour16.number,sample16.hour);
assert.equal(hour16.ruler,sample16.hourRuler);
assert.ok(hour16.startJulianDayUt1<=timeline16.questionJulianDayUt1 && timeline16.questionJulianDayUt1<hour16.endJulianDayUt1);
const [planet16,star16,points16]=sample16.starContact;
assert.ok(fortitudes.bodies.find(p=>p.bodyId===planet16).contacts.some(c=>c.targetId===star16&&c.points===points16));
assert.equal(fortitudes.bodies.find(p=>p.bodyId==='sun').solar,null);
assert.equal(extended.fortitudes,undefined);
assert.equal(extended.timeline.review,undefined);
const local16={...localMoney,lillyAnalysis:{extended:true}};
check('calculate-from-local',local16);
const single16=sdk.calculateFromLocal(local16);
check('horary-response',single16);
assert.deepEqual(single16.data,sdk.calculate({...money,lillyAnalysis:{extended:true}}).data);
assert.equal(single16.data.lillyEvidence.timeline,undefined);
for(const bad of [{...money,lillyAnalysis:{extended:false}},{...money,lillyAnalysis:{extended:1}},
  {...request,lillyAnalysis:{extended:true}}]){
  check('horary-request',bad,false);
  assert.equal(JSON.parse(sdk.calculateJson(JSON.stringify(bad))).errors[0].code,'INVALID_INPUT');
}
const opposition16 = sdk.calculate({...money,moment:{...money.moment,utc:{year:2026,month:1,day:2,hour:16,minute:0}},
 lillyAnalysis:{extended:true,timeline:{bodyIds:['moon','sun'],historyDays:1,futureDays:1}}}).data.lillyEvidence;
assert.equal(opposition16.timeline.review.pairContacts[0].eventId,exact.id);
assert.ok(Math.abs(opposition16.timeline.review.pairContacts[0].offsetDaysUt1-0.752018)<1e-5);
assert.equal(opposition16.fortitudes.bodies.find(p=>p.bodyId==='venus').solar.condition,'combust');
assert.equal(opposition16.fortitudes.bodies.find(p=>p.bodyId==='mercury').solar.condition,'underBeams');
console.log('Lilly 1.6 extended table, hours, chains, boundaries, physical timing and compatibility passed');
