//! CA pp.121–123, 483–484. Return separate observations, never a fitness verdict.
use super::{analysis::position, *};
use astro_provider_swiss::EphemerisSession;

fn nature(id: &str) -> &'static str {
    match id {
        "mars" | "sun" => "hotDry",
        "moon" | "venus" => "coldMoist",
        "jupiter" => "hotMoist",
        "mercury" | "saturn" => "coldDry",
        _ => unreachable!(),
    }
}

fn ascendant(lon: f64) -> Value {
    let d = lon % 30.;
    json!({"degreeInSign":d,"early":d<3.,"late":d>=27.,"shortAscensionList":!(90.0..270.).contains(&lon)})
}

fn lunar(lon: f64, voc: bool) -> Value {
    let sign = (lon / 30.) as usize;
    json!({"degreeInSign":lon%30.,"lastThreeDegrees":lon%30.>=27.,
      "lateSignList":matches!(sign,2|7|9),"viaCombusta":(195.0..225.).contains(&lon),
      "voidOfCourse":voc,"voidExceptionSign":matches!(sign,1|3|8|11)})
}

// Bracket geometric local horizon crossings to match the existing Lilly sect.
fn crossing(
    eph: &mut EphemerisSession,
    jd: f64,
    lat: f64,
    lon: f64,
    day: bool,
    dir: f64,
) -> Result<Option<f64>, String> {
    let mut inside = jd;
    for step in 1..=288 {
        let mut outside = jd + dir * f64::from(step) / 288.;
        if (eph.solar_altitude(outside, lat, lon)? >= 0.) != day {
            for _ in 0..24 {
                let mid = (inside + outside) / 2.;
                if (eph.solar_altitude(mid, lat, lon)? >= 0.) == day {
                    inside = mid;
                } else {
                    outside = mid;
                }
            }
            return Ok(Some((inside + outside) / 2.));
        }
        inside = outside;
    }
    Ok(None)
}

fn hour(jd: f64, lon: f64, day: bool, start: f64, end: f64, sign: usize, asc: &str) -> Value {
    const ORDER: [&str; 7] = [
        "saturn", "jupiter", "mars", "sun", "venus", "mercury", "moon",
    ];
    // Weekday of local solar sunrise (day) or sunset (night), Sunday=0.
    let weekday = ((start + lon / 360. + 1.5).floor() as i64).rem_euclid(7) as usize;
    let day_index = (3 + weekday * 3) % 7;
    let length = (end - start) / 12.;
    let k = (((jd - start) / length).floor() as usize).min(11);
    let n = k + if day { 0 } else { 12 };
    let ruler = ORDER[(day_index + n) % 7];
    let trip = lilly::TRIPLICITIES[sign % 4];
    json!({"status":"available","dayRuler":ORDER[day_index],"number":n+1,"ruler":ruler,
        "startJulianDayUt1":start+k as f64*length,"endJulianDayUt1":start+(k+1) as f64*length,
        "sameRuler":ruler==asc,"rulesRisingTriplicity":trip.contains(&ruler),
        "activeTriplicityRuler":trip[usize::from(!day)]==ruler,
        "sameBaseNature":nature(asc)==nature(ruler)})
}

pub(super) fn facts(
    chart: &Value,
    data: &Value,
    table: &Value,
    jd: f64,
    quesited: i32,
) -> Result<Value, String> {
    let ev = &data["lillyEvidence"];
    let asc = chart["houses"][0]["longitude"].as_f64().unwrap();
    let ruler = chart["houses"][0]["rulerBodyId"].as_str().unwrap();
    let seventh = chart["houses"][6]["rulerBodyId"].as_str().unwrap();
    let day = ev["sect"] == "day";
    let lat = chart["location"]["latitude"].as_f64().unwrap();
    let lon = chart["location"]["longitude"].as_f64().unwrap();
    let mut eph = EphemerisSession::new()?;
    let planetary = match (
        crossing(&mut eph, jd, lat, lon, day, -1.)?,
        crossing(&mut eph, jd, lat, lon, day, 1.)?,
    ) {
        (Some(start), Some(end)) if end - start < 1. => {
            hour(jd, lon, day, start, end, (asc / 30.) as usize, ruler)
        }
        _ => json!({"status":"noBracket"}),
    };
    let moon = position(chart, "moon")["longitude"].as_f64().unwrap();
    let saturn = position(chart, "saturn");
    let row = |id: &str| CLASSICAL_BODIES.iter().position(|x| *x == id).unwrap();
    let dignity = &ev["dignities"]
        .as_array()
        .unwrap()
        .iter()
        .find(|v| v["bodyId"] == seventh)
        .unwrap();
    let term = &dignity["rulers"]["term"];
    Ok(
        json!({"source":"CA1647-pp121-123","planetaryHour":planetary,
      "ascendant":ascendant(asc),
      "ascendantRulerCombust":table["bodies"][row(ruler)]["solar"]["condition"]=="combust",
      "moon":lunar(moon,data["voidOfCourseMoon"]["isVoidOfCourse"].as_bool().unwrap()),
      "saturn":{"effectiveHouse":effective_house(saturn),"inFirst":effective_house(saturn)==1,"inSeventh":effective_house(saturn)==7,
      "retrograde":saturn["speed"].as_f64().unwrap() < -1e-8},
      "seventh":{"isQuesited":quesited==7,"ruler":seventh,"rulerRetrograde":position(chart,seventh)["speed"].as_f64().unwrap() < -1e-8,
        "rulerInFall":dignity["fall"],"rulerInMaleficTerm":term=="mars"||term=="saturn"},
      "requiresContext":["ageAndAppearance","eventTimeQuestion","significatorStrength","affliction","balanceOfTestimonies"]}),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn early_late_and_moon() {
        for (d, key, yes) in [
            (2.999, "early", true),
            (3., "early", false),
            (26.999, "late", false),
            (27., "late", true),
        ] {
            assert_eq!(ascendant(d)[key], yes);
        }
        for (lon, yes) in [
            (194.999, false),
            (195., true),
            (224.999, true),
            (225., false),
        ] {
            assert_eq!(lunar(lon, false)["viaCombusta"], yes);
        }
        assert_eq!(lunar(30., true)["voidExceptionSign"], true);
        assert_eq!(lunar(60., true)["voidExceptionSign"], false);
    }
    #[test]
    fn unequal_hours_and_lilly_examples() {
        // Sunday 2000-01-02. Fourth hour is the Moon. Tuesday starts with Mars.
        let start = 2451545.75;
        let h = |d| hour(start + d, 0., true, start, start + 0.5, 0, "mars");
        assert_eq!(h(0.)["ruler"], "sun");
        assert_eq!(h(0.125)["ruler"], "moon");
        let night = hour(start + 0.9, 0., false, start + 0.5, start + 1., 0, "mars");
        assert_eq!(night["dayRuler"], "sun");
        assert_eq!(night["number"], 22);
        for (sign, asc, key) in [
            (11, "jupiter", "rulesRisingTriplicity"),
            (0, "mars", "sameRuler"),
            (4, "sun", "sameBaseNature"),
        ] {
            let h = hour(start + 2., 0., true, start + 2., start + 2.6, sign, asc);
            assert_eq!(h[key], true);
        }
        assert_eq!(h(0.)["sameRuler"], false);
    }
    #[test]
    fn midnight_sun_has_no_fabricated_hour() {
        let mut eph = EphemerisSession::new().unwrap();
        assert!(crossing(&mut eph, 2461213., 80., 0., true, 1.)
            .unwrap()
            .is_none());
    }
}
