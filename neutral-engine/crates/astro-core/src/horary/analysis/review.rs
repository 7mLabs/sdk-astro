//! Bounded geometric audit for CA pp.110–113, 125–126 and 175–176.
//! Paths describe contact order; the conservative classifications stay separate.
use super::*;

fn context(chart: &Value, id: &str) -> Value {
    let p = position(chart, id);
    let sign = (p["longitude"].as_f64().unwrap() / 30.) as usize;
    let house = effective_house(p);
    json!({"bodyId":id,"speedDegreesPerDay":p["speed"],"sign":SIGNS[sign],
      "modality":(["cardinal","fixed","mutable"][sign%3]),
      "effectiveHouse":house,"houseType":(["angular","succedent","cadent"][((house-1)%3) as usize])})
}

fn aspect(e: &Value) -> bool {
    e["type"] == "planetaryAspect"
}
fn boundary(e: &Value, a: &str, b: &str) -> bool {
    if e["type"] == "relativeStation" {
        pair(e, a, b)
    } else {
        matches!(e["type"].as_str(), Some("ingress" | "station"))
            && (involves(e, a) || involves(e, b))
    }
}

fn other<'a>(e: &'a Value, body: &str) -> &'a str {
    e["bodyIds"]
        .as_array()
        .unwrap()
        .iter()
        .find(|v| *v != body)
        .unwrap()
        .as_str()
        .unwrap()
}

// Starting from either principal, follow only the very next contact of
// each intermediary. Ties, cycles and incomplete paths cannot establish order.
fn chains(events: &[Value], a: &str, b: &str) -> Vec<Value> {
    let mut out = vec![];
    for (source, target) in [(a, b), (b, a)] {
        for (i, first) in events
            .iter()
            .enumerate()
            .filter(|(_, e)| aspect(e) && involves(e, source) && !involves(e, target))
        {
            let mut current = other(first, source);
            let mut path = vec![source, current];
            let mut contacts = vec![&first["id"]];
            let mut breaks = vec![];
            let mut prev = i;
            while current != target {
                let Some((j, next)) = events
                    .iter()
                    .enumerate()
                    .skip(prev + 1)
                    .find(|(_, e)| aspect(e) && involves(e, current))
                else {
                    break;
                };
                let dest = other(next, current);
                if path.contains(&dest)
                    || time(next) - time(&events[prev]) <= TIE
                    || events.iter().enumerate().any(|(idx, e)| {
                        idx != j
                            && idx != prev
                            && aspect(e)
                            && involves(e, current)
                            && ((time(e) - time(next)).abs() <= TIE
                                || (time(e) - time(&events[prev])).abs() <= TIE)
                    })
                {
                    break;
                }
                for e in &events[prev + 1..j] {
                    if boundary(e, current, dest) || boundary(e, current, path[path.len() - 2]) {
                        breaks.push(&e["id"]);
                    }
                }
                contacts.push(&next["id"]);
                path.push(dest);
                current = dest;
                prev = j;
            }
            if current == target {
                out.push(json!({"bodyIds":path,"contactIds":contacts,"boundaryIds":breaks}));
            }
        }
    }
    out.sort_by_key(|c| events.iter().position(|e| e["id"] == c["contactIds"][0]));
    out
}

pub(super) fn trace(sky: &Sky, a: &str, b: &str, primary: &Option<Leg>) -> Value {
    let mut contacts = vec![];
    let mut boundaries = vec![];
    let mut intervening = vec![];
    let mut first_pair = None;
    let mut first_break = None;
    for e in sky.events {
        let dt = time(e) - sky.now;
        if dt > TIE && boundary(e, a, b) {
            first_break.get_or_insert(time(e));
            boundaries.push(&e["id"]);
        }
        if aspect(e) && pair(e, a, b) {
            if dt > TIE {
                first_pair.get_or_insert(time(e));
            }
            contacts.push(json!({"eventId":e["id"],"offsetDaysUt1":dt,
                "boundaryIds":sky.events.iter().filter(|v|boundary(v,a,b) &&
                    time(v)>=sky.now.min(time(e))-TIE && time(v)<=sky.now.max(time(e))+TIE)
                    .map(|v|&v["id"]).collect::<Vec<_>>()}));
        }
    }
    let limit = match (first_break, first_pair) {
        (Some(x), Some(y)) => Some(f64::min(x, y)),
        (x, y) => x.or(y),
    };
    for e in sky.events {
        if time(e) > sky.now + TIE
            && limit.is_none_or(|t| time(e) < t - TIE)
            && aspect(e)
            && (involves(e, a) ^ involves(e, b))
        {
            intervening.push(&e["id"]);
        }
    }
    let leg = primary.as_ref();
    let phase = match leg {
        None => "outsideOrb",
        Some(l) if l.exact_now => "exact",
        Some(l) if l.stationary => "stationary",
        Some(l) if l.applying => "applying",
        _ => "separating",
    };
    let end = if first_break
        .zip(first_pair)
        .is_some_and(|(x, y)| (x - y).abs() <= TIE)
    {
        "coincident"
    } else if first_pair.is_some() && limit == first_pair {
        "pairContact"
    } else if first_break.is_some() {
        "boundary"
    } else {
        "windowEnd"
    };
    json!({"phase":phase,"gapDegrees":leg.map(|l|l.gap),"bodies":[context(sky.chart,a),context(sky.chart,b)],
        "pairContacts":contacts,"futureBoundaryIds":boundaries,"interveningContactIds":intervening,
        "firstFutureLimit":end,"chains":chains(sky.events,a,b)})
}

#[cfg(test)]
mod tests {
    use super::*;
    fn ev(id: i32, t: f64, kind: &str, bodies: &[&str]) -> Value {
        json!({"id":id.to_string(),"julianDayUt1":t,"bodyIds":bodies,"type":kind})
    }
    #[test]
    fn chain_requires_adjacent_contacts_and_distinct_times() {
        let mut seq = vec![
            ev(1, -1., "planetaryAspect", &["sun", "moon"]),
            ev(2, 1., "ingress", &["moon"]),
            ev(3, 2., "planetaryAspect", &["moon", "venus"]),
            ev(4, 3., "planetaryAspect", &["venus", "mars"]),
        ];
        assert_eq!(
            chains(&seq, "sun", "mars")[0],
            json!({"bodyIds":["sun","moon","venus","mars"],"contactIds":["1","3","4"],"boundaryIds":["2"]})
        );
        assert!(chains(&seq[..3], "sun", "mars").is_empty());
        seq[3]["julianDayUt1"] = json!(2. + TIE / 2.);
        assert!(chains(&seq, "sun", "mars").is_empty());
        seq[3]["julianDayUt1"] = json!(3.);
        seq.insert(2, ev(5, 1.1, "planetaryAspect", &["moon", "saturn"]));
        assert!(chains(&seq, "sun", "mars").is_empty());
    }
    #[test]
    fn station_then_contact_is_not_the_original_leg() {
        let chart = json!({"placements":[{"id":"mars","longitude":10.,"house":1,"speed":0.3},{"id":"sun","longitude":5.,"house":3,"speed":1.}]});
        let seq = vec![
            ev(1, 1., "planetaryAspect", &["moon", "sun"]),
            ev(2, 2., "station", &["mars"]),
            ev(3, 3., "ingress", &["sun"]),
            ev(4, 4., "planetaryAspect", &["sun", "mars"]),
        ];
        let mut sky = Sky {
            chart: &chart,
            evidence: &Value::Null,
            events: &seq,
            now: 0.,
        };
        let review = |s: &Sky| trace(s, "mars", "sun", &s.leg("mars", "sun"));
        let v = review(&sky);
        assert_eq!(v["firstFutureLimit"], "boundary");
        assert_eq!(v["pairContacts"][0]["boundaryIds"], json!(["2", "3"]));
        assert_eq!(v["interveningContactIds"], json!(["1"]));
        assert_eq!(v["gapDegrees"], 5.);
        assert_eq!(v["phase"], "applying");
        sky.events = &seq[..1];
        assert_eq!(review(&sky)["firstFutureLimit"], "windowEnd");
        assert_eq!(review(&sky)["pairContacts"], json!([]));
    }
}
