//! Optional, bounded evidence for a pair chosen by the caller.
use super::*;
use crate::events::ScanResult;
mod review;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(super) struct Options {
    #[serde(default)]
    pub accidental_dignities: bool,
    #[serde(default)]
    pub extended: bool,
    #[serde(default, deserialize_with = "natal::present")]
    pub timeline: Option<Query>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(super) struct Query {
    body_ids: [String; 2],
    #[serde(deserialize_with = "numbers::i32")]
    pub history_days: i32,
    #[serde(deserialize_with = "numbers::i32")]
    pub future_days: i32,
}
impl Options {
    pub fn validate(&self, lilly: bool) -> Result<(), String> {
        if !lilly || (!self.extended && !self.accidental_dignities && self.timeline.is_none()) {
            return Err("lillyAnalysis requires Lilly and at least one enabled analysis".into());
        }
        if let Some(q) = &self.timeline {
            if !(0..=31).contains(&q.history_days)
                || !(1..=31).contains(&q.future_days)
                || q.body_ids[0] == q.body_ids[1]
                || !q
                    .body_ids
                    .iter()
                    .all(|b| CLASSICAL_BODIES.contains(&b.as_str()))
            {
                return Err("timeline requires distinct classical bodyIds, historyDays 0..31, futureDays 1..31".into());
            }
        }
        Ok(())
    }
}

pub fn accidentals(chart: &Value) -> Value {
    // Lilly p.115, house and direction rows only. Apply Lilly's cusp allowance.
    let rows: Vec<_> = chart["placements"]
        .as_array()
        .unwrap()
        .iter()
        .map(|p| {
            let house = effective_house(p);
            let points = match house {
                1 | 10 => 5,
                4 | 7 | 11 => 4,
                2 | 5 => 3,
                9 => 2,
                3 => 1,
                6 | 8 => -2,
                12 => -5,
                _ => unreachable!(),
            };
            let speed = p["speed"].as_f64().unwrap();
            let motion = if matches!(p["id"].as_str(), Some("sun" | "moon")) || speed.abs() <= 1e-8
            {
                Value::Null
            } else {
                json!({"rule":if speed>0. {"direct"} else {"retrograde"},
            "points":if speed>0. {4} else {-5}})
            };
            json!({"bodyId":p["id"],"radixHouse":p["house"],"effectiveHouse":house,
            "housePoints":points,"speedDegreesPerDay":speed,"motion":motion})
        })
        .collect();
    json!({"source":"CA1647-p115","scope":"houseAndDirection","bodies":rows})
}

// Treat contacts within two scanner brackets as unordered.
const TIE: f64 = 0.5 / 86400.;
const WEIGHT: [&str; 7] = [
    "moon", "mercury", "venus", "sun", "mars", "jupiter", "saturn",
];
fn weight(id: &str) -> usize {
    WEIGHT.iter().position(|b| *b == id).unwrap()
}
fn time(e: &Value) -> f64 {
    e["julianDayUt1"].as_f64().unwrap()
}
fn involves(e: &Value, id: &str) -> bool {
    e["bodyIds"].as_array().unwrap().iter().any(|b| b == id)
}
fn pair(e: &Value, a: &str, b: &str) -> bool {
    involves(e, a) && involves(e, b)
}
pub(super) fn position<'a>(chart: &'a Value, id: &str) -> &'a Value {
    chart["placements"]
        .as_array()
        .unwrap()
        .iter()
        .find(|p| p["id"] == id)
        .unwrap()
}
fn index(id: &str) -> usize {
    CLASSICAL_BODIES.iter().position(|b| *b == id).unwrap()
}

struct Sky<'a> {
    chart: &'a Value,
    events: &'a [Value],
    evidence: &'a Value,
    now: f64,
}

struct Leg<'a> {
    gap: f64,
    angle: f64,
    applying: bool,
    exact_now: bool,
    stationary: bool,
    contact: Option<&'a Value>,
    boundary: Option<&'a Value>,
}
impl<'a> Sky<'a> {
    /// Follow the oriented branch occupied at the question, inside its moiety.
    /// An ingress, a station or a change in relative motion ends this segment.
    fn leg(&self, a: &str, b: &str) -> Option<Leg<'a>> {
        let (a, b) = if index(a) < index(b) { (a, b) } else { (b, a) };
        let p = position(self.chart, a);
        let q = position(self.chart, b);
        let separation =
            normalize(p["longitude"].as_f64().unwrap() - q["longitude"].as_f64().unwrap());
        let velocity = p["speed"].as_f64().unwrap() - q["speed"].as_f64().unwrap();
        let (branch, delta) = [0., 60., 90., 120., 180., 240., 270., 300.]
            .into_iter()
            .map(|v| (v, signed_difference(v, separation)))
            .min_by(|a, b| a.1.abs().total_cmp(&b.1.abs()))?;
        if delta.abs() > lilly_pair_orb(index(a), index(b)) {
            return None;
        }
        let applying = delta * velocity > 0.;
        let stationary = velocity.abs() <= 1e-8;
        let at_contact = self.events.iter().find(|e| {
            (time(e) - self.now).abs() <= TIE
                && pair(e, a, b)
                && e["type"] == "planetaryAspect"
                && e["details"]["branchLongitude"] == branch
        });
        let exact_now = delta.abs() <= 1e-8 || at_contact.is_some();
        let angle = branch.min(360. - branch);
        let relevant = |e: &&Value| {
            let dt = time(e) - self.now;
            if (applying && dt <= TIE) || (!applying && dt >= -TIE) {
                return false;
            }
            (pair(e, a, b)
                && (e["type"] == "relativeStation"
                    || (e["type"] == "planetaryAspect"
                        && e["details"]["branchLongitude"] == branch)))
                || ((e["type"] == "ingress" || e["type"] == "station")
                    && (involves(e, a) || involves(e, b)))
        };
        let first = if applying {
            self.events.iter().find(relevant)
        } else {
            self.events.iter().rev().find(relevant)
        };
        let contact = if exact_now {
            at_contact
        } else if stationary {
            None
        } else {
            first.filter(|e| e["type"] == "planetaryAspect")
        };
        let boundary =
            first.filter(|e| !exact_now && !stationary && e["type"] != "planetaryAspect");
        Some(Leg {
            gap: delta.abs(),
            angle,
            applying,
            exact_now,
            stationary,
            contact,
            boundary,
        })
    }

    fn received(&self, host: &str, guest: &str, translation: bool) -> bool {
        self.evidence["receptions"]
            .as_array()
            .unwrap()
            .iter()
            .any(|r| {
                r["receiverBodyId"] == host
                    && r["receivedBodyId"] == guest
                    && (!translation
                        || r["grounds"].as_array().unwrap().iter().any(|v| {
                            matches!(v.as_str(), Some("domicile" | "triplicity" | "term"))
                        }))
            })
    }

    fn future(&self, a: &str, b: &str) -> Option<&'a Value> {
        self.leg(a, b)
            .filter(|leg| leg.applying && !leg.exact_now)?
            .contact
    }

    fn findings(&self, a: &str, b: &str, primary: &Option<Leg>) -> Vec<Value> {
        let mut out = Vec::new();
        let (light, heavy) = if weight(a) < weight(b) {
            (a, b)
        } else {
            (b, a)
        };
        let direct = self.future(a, b);
        let mut impeded = false;
        for third in CLASSICAL_BODIES
            .into_iter()
            .filter(|id| *id != a && *id != b)
        {
            if weight(third) < weight(light)
                && primary
                    .as_ref()
                    .is_some_and(|l| !l.applying && !l.exact_now && !l.stationary)
            {
                for (source, dest) in [(a, b), (b, a)] {
                    let last = self
                        .leg(source, third)
                        .filter(|l| !l.applying && !l.exact_now && !l.stationary)
                        .and_then(|l| l.contact);
                    if let (Some(last), Some(next)) = (last, self.future(third, dest)) {
                        let intervenes = self.events.iter().any(|e| {
                            e["id"] != last["id"]
                                && e["id"] != next["id"]
                                && e["type"] == "planetaryAspect"
                                && involves(e, third)
                                && time(e) >= time(last) - TIE
                                && time(e) <= time(next) + TIE
                        });
                        if self.received(source, third, true) && !intervenes {
                            out.push(finding("translation", third, &[last, next]));
                        }
                    }
                }
            }
            let sign =
                |id| (position(self.chart, id)["longitude"].as_f64().unwrap() / 30.).floor() as i32;
            let distance = (sign(a) - sign(b)).unsigned_abs();
            if weight(third) > weight(heavy)
                && primary.is_none()
                && matches!(distance, 1 | 5 | 7 | 11)
                && self.received(a, third, false)
                && self.received(b, third, false)
            {
                if let (Some(first), Some(second)) = (self.future(a, third), self.future(b, third))
                {
                    out.push(finding("collection", third, &[first, second]));
                }
            }
            if let Some(end) = direct {
                if let Some(h) = self
                    .future(third, heavy)
                    .filter(|h| time(h) < time(end) - TIE)
                {
                    if weight(third) < weight(light) {
                        if let Some(l) = self
                            .future(third, light)
                            .filter(|l| time(l) < time(h) - TIE)
                        {
                            out.push(finding("prohibition", third, &[l, h, end]));
                            impeded = true;
                        }
                    } else if weight(third) > weight(heavy)
                        && h["details"]["angle"] == 0.
                        && end["details"]["angle"] == 0.
                    {
                        out.push(finding("frustration", third, &[h, end]));
                        impeded = true;
                    }
                }
            }
        }
        if let Some(end) = direct {
            if !impeded {
                out.push(finding("direct", "", &[end]));
            }
        } else if let Some(leg) = primary
            .as_ref()
            .filter(|l| l.applying && l.angle == 0. && !l.exact_now)
        {
            // Lilly's concrete refranation: lighter applicant turns retrograde
            // while its heavier target stays direct. A relative turn alone is insufficient.
            if let Some(boundary) = leg.boundary {
                let stop = self.events.iter().find(|e| {
                    time(e) > self.now + TIE
                        && ((e["type"] == "station" || e["type"] == "ingress")
                            && (involves(e, a) || involves(e, b))
                            || e["type"] == "planetaryAspect" && pair(e, a, b))
                });
                if let Some(stop) = stop.filter(|e| {
                    e["type"] == "station"
                        && involves(e, light)
                        && e["details"]["direction"] == "retrograde"
                }) {
                    let l = position(self.chart, light);
                    let h = position(self.chart, heavy);
                    if l["speed"].as_f64().unwrap() > h["speed"].as_f64().unwrap()
                        && h["speed"].as_f64().unwrap() > 0.
                        && signed_difference(
                            h["longitude"].as_f64().unwrap(),
                            l["longitude"].as_f64().unwrap(),
                        ) > 0.
                    {
                        let mut trace = vec![boundary];
                        if boundary["id"] != stop["id"] {
                            trace.push(stop)
                        }
                        out.push(finding("refranation", light, &trace));
                    }
                }
            }
        }
        out
    }
}
fn finding(kind: &str, body: &str, events: &[&Value]) -> Value {
    let mut trace = events.to_vec();
    trace.sort_by(|a, b| time(a).total_cmp(&time(b)));
    json!({"kind":kind,"thirdOrTurningBodyId":if body.is_empty(){None}else{Some(body)},
        "eventIds":trace.iter().map(|e|&e["id"]).collect::<Vec<_>>()})
}
pub fn timeline(
    q: &Query,
    now: f64,
    chart: &Value,
    evidence: &Value,
    scan: ScanResult,
    extended: bool,
) -> Result<Value, String> {
    let [a, b] = &q.body_ids;
    let sky = Sky {
        chart,
        events: &scan.events,
        evidence,
        now,
    };
    let primary = sky.leg(a, b);
    let findings = sky.findings(a, b, &primary);
    let status = match &primary {
        None => "outsideOrb",
        Some(l) if l.exact_now => "exactAtQuestion",
        Some(l) if l.stationary => "relativeStationAtQuestion",
        Some(l) if !l.applying => "separating",
        Some(l) if l.contact.is_some() => "exact",
        Some(l) if l.boundary.is_some() => "segmentEnded",
        Some(_) => "openAtEnd",
    };
    let evidence_ids: HashSet<_> = findings
        .iter()
        .flat_map(|f| f["eventIds"].as_array().unwrap())
        .filter_map(Value::as_str)
        .collect();
    let events:Vec<_>=scan.events.iter().filter(|e|extended||involves(e,a)||involves(e,b)||evidence_ids.contains(e["id"].as_str().unwrap())).map(|e|{
        json!({"id":e["id"],"type":e["type"],"bodyIds":e["bodyIds"],"utc":e["utc"],"julianDayUt1":e["julianDayUt1"],
            "phase":if time(e)<now-TIE{"history"}else if time(e)>now+TIE{"future"}else{"atQuestion"},"details":e["details"]})
    }).collect();
    let mut result = json!({"bodyIds":q.body_ids,"window":scan.period,"questionJulianDayUt1":now,"status":status,
        "angleAtQuestion":primary.as_ref().map(|l|l.angle),"segmentEventId":primary.as_ref().and_then(|l|l.contact.or(l.boundary)).map(|e|&e["id"]),
        "events":events,"mechanisms":findings});
    if extended {
        result["review"] = review::trace(&sky, a, b, &primary);
    }
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;
    // Synthetic longitudes and ordered exact contacts isolate the rule from
    // the ephemeris. The service fixture separately exercises root finding.
    fn chart(points: &[(&str, f64, f64)]) -> Value {
        let rows: Vec<_> = CLASSICAL_BODIES
            .iter()
            .enumerate()
            .map(|(i, b)| {
                let (_, lon, speed) =
                    points
                        .iter()
                        .find(|p| p.0 == *b)
                        .copied()
                        .unwrap_or((b, 200. + i as f64, 0.));
                json!({"id":b,"longitude":lon,"speed":speed,"house":i+1})
            })
            .collect();
        json!({"placements":rows})
    }
    fn aspect(c: &Value, a: &str, b: &str, t: f64) -> Value {
        let (a, b) = if index(a) < index(b) { (a, b) } else { (b, a) };
        let gap = position(c, a)["longitude"].as_f64().unwrap()
            - position(c, b)["longitude"].as_f64().unwrap();
        let v = [0., 60., 90., 120., 180., 240., 270., 300.]
            .into_iter()
            .min_by(|a, b| {
                signed_difference(*a, gap)
                    .abs()
                    .total_cmp(&signed_difference(*b, gap).abs())
            })
            .unwrap();
        json!({"id":format!("{a}-{b}-{t}"),"type":"planetaryAspect","bodyIds":[a,b],"julianDayUt1":t,"details":{"angle":v.min(360.-v),"branchLongitude":v}})
    }
    fn has(c: &Value, mut ev: Vec<Value>, receptions: Value, a: &str, b: &str, kind: &str) -> bool {
        ev.sort_by(|p, q| time(p).total_cmp(&time(q)));
        let e = json!({"receptions":receptions});
        let sky = Sky {
            chart: c,
            events: &ev,
            now: 0.,
            evidence: &e,
        };
        sky.findings(a, b, &sky.leg(a, b))
            .iter()
            .any(|v| v["kind"] == kind)
    }
    #[test]
    fn translation_requires_reception_and_an_uninterrupted_relay() {
        let c = chart(&[
            ("mars", 10., 0.5),
            ("jupiter", 12., 0.8),
            ("moon", 11., 13.),
        ]);
        let pair = vec![
            aspect(&c, "mars", "moon", -0.1),
            aspect(&c, "moon", "jupiter", 0.1),
        ];
        let r = json!([{"receiverBodyId":"mars","receivedBodyId":"moon","grounds":["term"]}]);
        assert!(has(
            &c,
            pair.clone(),
            r.clone(),
            "mars",
            "jupiter",
            "translation"
        ));
        assert!(!has(
            &c,
            pair.clone(),
            json!([]),
            "mars",
            "jupiter",
            "translation"
        ));
        let mut blocked = pair;
        blocked.push(aspect(&c, "moon", "venus", 0.05));
        assert!(!has(&c, blocked, r, "mars", "jupiter", "translation"));
    }
    #[test]
    fn collection_checks_both_receivers_and_both_perfections() {
        let c = chart(&[
            ("moon", 58., 13.),
            ("venus", 89., 1.),
            ("saturn", 150., 0.1),
        ]);
        let pair = vec![
            aspect(&c, "moon", "saturn", 0.15),
            aspect(&c, "venus", "saturn", 1.),
        ];
        let r = json!([{"receiverBodyId":"moon","receivedBodyId":"saturn","grounds":["face"]},{"receiverBodyId":"venus","receivedBodyId":"saturn","grounds":["term"]}]);
        assert!(has(
            &c,
            pair.clone(),
            r.clone(),
            "venus",
            "moon",
            "collection"
        ));
        assert!(!has(
            &c,
            pair[..1].to_vec(),
            r.clone(),
            "venus",
            "moon",
            "collection"
        ));
        assert!(!has(&c, pair, json!([r[0]]), "venus", "moon", "collection"));
    }
    #[test]
    fn prohibition_needs_order_and_frustration_needs_conjunctions() {
        let c = chart(&[("sun", 6., 1.), ("mars", 7., 0.5), ("saturn", 12., 0.03)]);
        let direct = aspect(&c, "mars", "saturn", 10.);
        let mut pair = vec![
            aspect(&c, "sun", "mars", 2.),
            aspect(&c, "sun", "saturn", 6.),
            direct.clone(),
        ];
        assert!(has(
            &c,
            pair.clone(),
            json!([]),
            "mars",
            "saturn",
            "prohibition"
        ));
        assert!(!has(
            &c,
            pair.clone(),
            json!([]),
            "mars",
            "saturn",
            "direct"
        ));
        pair[1]["julianDayUt1"] = json!(10.);
        assert!(!has(&c, pair, json!([]), "mars", "saturn", "prohibition"));
        assert!(has(&c, vec![direct], json!([]), "mars", "saturn", "direct"));
        let c = chart(&[
            ("moon", 10., 13.),
            ("mars", 12., 0.6),
            ("saturn", 12.02, 0.03),
        ]);
        let direct = aspect(&c, "moon", "mars", 0.16);
        let mut h = aspect(&c, "mars", "saturn", 0.04);
        assert!(has(
            &c,
            vec![h.clone(), direct.clone()],
            json!([]),
            "mars",
            "moon",
            "frustration"
        ));
        h["julianDayUt1"] = json!(0.25);
        assert!(!has(
            &c,
            vec![h, direct],
            json!([]),
            "mars",
            "moon",
            "frustration"
        ));
    }
    #[test]
    fn refranation_requires_the_applicant_to_turn_before_conjunction() {
        let c = chart(&[("mars", 10., 0.4), ("saturn", 12., 0.08)]);
        let r = json!({"id":"turn","bodyIds":["mars","saturn"],"type":"relativeStation","julianDayUt1":0.9});
        let s = json!({"id":"station","bodyIds":["mars"],"type":"station","julianDayUt1":1.0,"details":{"direction":"retrograde"}});
        assert!(has(
            &c,
            vec![r.clone(), s.clone()],
            json!([]),
            "mars",
            "saturn",
            "refranation"
        ));
        assert!(!has(
            &c,
            vec![r.clone()],
            json!([]),
            "mars",
            "saturn",
            "refranation"
        ));
        let ingress = json!({"id":"sign","type":"ingress","bodyIds":["saturn"],"julianDayUt1":0.5});
        assert!(!has(
            &c,
            vec![r, s, ingress],
            json!([]),
            "mars",
            "saturn",
            "refranation"
        ));
    }
    #[test]
    fn house_and_direction_rows_keep_evidence_and_exempt_luminaries() {
        let mut c = chart(&[("mercury", 1., -0.2), ("venus", 1., 0.), ("mars", 1., 0.3)]);
        let expected = [5, 3, 1, 4, 3, -2, 4, -2, 2, 5, 4, -5];
        for (i, points) in expected.iter().enumerate() {
            c["placements"][0]["house"] = json!(i + 1);
            assert_eq!(accidentals(&c)["bodies"][0]["housePoints"], *points);
        }
        c["placements"][0]["nextCuspWithinFiveDegrees"] = json!({"houseNumber":1});
        let rows = accidentals(&c);
        assert_eq!(rows["bodies"][0]["effectiveHouse"], 1);
        for i in [0, 1, 3] {
            assert!(rows["bodies"][i]["motion"].is_null())
        }
        assert_eq!(rows["bodies"][2]["motion"]["points"], -5);
        assert_eq!(rows["bodies"][4]["motion"]["points"], 4);
    }
}
