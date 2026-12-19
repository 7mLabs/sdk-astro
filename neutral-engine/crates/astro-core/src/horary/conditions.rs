//! Christian Astrology, pp. 106, 113–115, 178. No aggregate score.
use super::{analysis::position, *};
use astro_provider_swiss::{additional_points, EphemerisSession};

const EPS: f64 = 1e-10;
// Sun through Saturn. Mars follows the worked example p.178, not the units on p.65.
const MEAN_ARC_SECONDS: [u32; 7] = [3548, 47436, 3548, 3548, 1887, 299, 121];

fn solar(lon: f64, sun: f64) -> Value {
    let delta = signed_difference(lon, sun);
    let gap = delta.abs();
    let same = (lon / 30.).floor() == (sun / 30.).floor();
    let (kind, points) = if gap <= 17. / 60. + EPS {
        ("cazimi", 5)
    } else if same && gap < 8.5 - EPS {
        ("combust", -5)
    } else if gap < 17. - EPS {
        ("underBeams", -4)
    } else {
        ("free", 5)
    };
    json!({"condition":kind,"points":points,"sameSign":same,"distanceDegrees":gap,
      "side":if gap < EPS || gap >= 180.-EPS {None} else if delta<0. {Some("oriental")} else {Some("occidental")}})
}

fn rate(arc: f64, mean: f64) -> (&'static str, i32) {
    if (arc.abs() - mean).abs() <= EPS {
        ("equal", 0)
    } else if arc.abs() > mean {
        ("swift", 2)
    } else {
        ("slow", -2)
    }
}

// Operational partile convention: identical numbered degree in the relevant signs.
// Always return the actual continuous distance from exactitude as well.
fn contact(lon: f64, other: f64, target: &str) -> Option<Value> {
    let angle = signed_difference(lon.floor(), other.floor()).abs() as i32;
    let distance = signed_difference(lon, other).abs();
    let points = match (target, angle) {
        ("venus" | "jupiter", 0) => 5,
        ("venus" | "jupiter", 120) => 4,
        ("venus" | "jupiter", 60) => 3,
        ("mars" | "saturn", 0) => -5,
        ("mars" | "saturn", 180) => -4,
        ("mars" | "saturn", 90) => -3,
        ("northNode", 0) => 4,
        ("southNode", 0) => -4,
        // p.179 gives the two limits omitted on p.115.
        ("regulus", _) if distance <= 6. + EPS => 6,
        ("spica", _) if distance <= 5. + EPS => 5,
        ("algol", _) if distance <= 5. + EPS => -5,
        _ => return None,
    };
    let angle = if matches!(target, "regulus" | "spica" | "algol") {
        0
    } else {
        angle
    };
    Some(
        json!({"targetId":target,"angle":angle,"orbDegrees":(distance-f64::from(angle)).abs(),"points":points}),
    )
}

fn besieged(lon: f64, mars: f64, saturn: f64) -> bool {
    let sign = |v: f64| (v / 30.).floor();
    sign(lon) == sign(mars)
        && sign(lon) == sign(saturn)
        && lon > mars.min(saturn)
        && lon < mars.max(saturn)
}

pub(super) fn table(chart: &Value, jd: f64) -> Result<Value, String> {
    // Fetch the node before acquiring the session mutex.
    let north = additional_points(jd, &[("meanNorthNode", 10)])?[0][0];
    let mut eph = EphemerisSession::new()?;
    let [regulus, spica, algol] = eph.lilly_stars(jd)?;
    let tomorrow = eph.positions(jd + 1., &[0, 1, 2, 3, 4, 5, 6])?;
    let get = |id| position(chart, id)["longitude"].as_f64().unwrap();
    let targets = [
        ("venus", get("venus")),
        ("jupiter", get("jupiter")),
        ("mars", get("mars")),
        ("saturn", get("saturn")),
        ("northNode", north),
        ("southNode", normalize(north + 180.)),
        ("regulus", regulus),
        ("spica", spica),
        ("algol", algol),
    ];
    let mut bodies = vec![];
    for (i, id) in CLASSICAL_BODIES.iter().copied().enumerate() {
        let lon = get(id);
        let arc = signed_difference(tomorrow[i][0], lon);
        let mean = f64::from(MEAN_ARC_SECONDS[i]) / 3600.;
        let (speed, points) = rate(arc, mean);
        let solar = if id == "sun" {
            Value::Null
        } else {
            solar(lon, get("sun"))
        };
        let orientation = solar["side"].as_str().map(|side| {
            let west = side == "occidental";
            let positive = if matches!(id, "mars" | "jupiter" | "saturn") {
                !west
            } else {
                west
            };
            let rule = if id == "moon" {
                if west {
                    "increasingLight"
                } else {
                    "decreasingLight"
                }
            } else {
                side
            };
            json!({"rule":rule,"points":if positive{2}else{-2}})
        });
        let contacts: Vec<_> = targets
            .iter()
            .filter(|(other, _)| *other != id)
            .filter_map(|(other, x)| contact(lon, *x, other))
            .collect();
        let enclosed = besieged(lon, get("mars"), get("saturn"));
        bodies.push(
            json!({"bodyId":id,"solar":solar,"orientation":orientation,"motion24h":{
            "signedDegrees":arc,"meanDegrees":mean,"rule":speed,"points":points},
            "contacts":contacts,"besiegementPoints":if enclosed{-5}else{0}}),
        );
    }
    Ok(
        json!({"source":"CA1647-p115","nodeModel":"mean","partile":"sameNumberedDegree",
        "targetLongitudes":targets.into_iter().collect::<std::collections::BTreeMap<_,_>>(),"bodies":bodies}),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn solar_boundaries_and_cross_sign() {
        for s in [-1., 1.] {
            for (distance, before, at, after) in [
                (17. / 60., "cazimi", "cazimi", "combust"),
                (8.5, "combust", "underBeams", "underBeams"),
                (17., "underBeams", "free", "free"),
            ] {
                for (d, expected) in [(-1e-6, before), (0., at), (1e-6, after)] {
                    assert_eq!(solar(15. + s * (distance + d), 15.)["condition"], expected);
                    assert_eq!(
                        solar(normalize(s * (distance + d)), 0.)["condition"],
                        if s < 0. && expected == "combust" {
                            "underBeams"
                        } else {
                            expected
                        }
                    );
                }
            }
        }
        assert_eq!(solar(10., 12.)["condition"], "combust");
        assert_eq!(solar(359., 1.)["condition"], "underBeams");
        assert_eq!(solar(1., 359.)["condition"], "underBeams");
        assert_eq!(solar(359.9, 0.1)["condition"], "cazimi");
        assert_eq!(solar(359., 1.)["side"], "oriental");
        assert_eq!(solar(1., 359.)["side"], "occidental");
        assert!(solar(180., 0.)["side"].is_null());
    }
    #[test]
    fn partile_besiegement_and_motion() {
        for (target, angle, points) in [
            ("venus", 60., 3),
            ("jupiter", 120., 4),
            ("venus", 0., 5),
            ("mars", 90., -3),
            ("saturn", 180., -4),
            ("mars", 0., -5),
            ("northNode", 0., 4),
            ("southNode", 0., -4),
        ] {
            assert_eq!(
                contact(10.999, 10. + angle, target).unwrap()["points"],
                points
            );
            assert!(contact(11., 10.999 + angle, target).is_none());
        }
        for (star, limit) in [("regulus", 6.), ("spica", 5.)] {
            assert!(contact(0., limit, star).is_some());
            assert!(contact(0., limit + 1e-6, star).is_none());
        }
        assert_eq!(contact(359., 4., "algol").unwrap()["points"], -5);
        assert!(contact(359., 4.001, "algol").is_none());
        assert!(besieged(13., 10., 15.));
        assert!(!besieged(10., 10., 15.));
        assert!(!besieged(29., 25., 31.));
        assert_eq!(rate(-120. / 3600., 121. / 3600.), ("slow", -2));
        assert_eq!(rate(35. / 60., 1887. / 3600.), ("swift", 2));
        assert_eq!(rate(1., 1.), ("equal", 0));
    }
    #[test]
    fn date_specific_stars() {
        let mut eph = EphemerisSession::new().unwrap();
        let stars = eph.lilly_stars(2451545.).unwrap();
        for ((current, old), expected) in stars
            .into_iter()
            .zip(eph.lilly_stars(2322615.).unwrap())
            .zip([149.83, 203.84, 56.17])
        {
            assert!((current - expected).abs() < 0.05, "{current}");
            assert!((4.7..5.2).contains(&(current - old)));
        }
    }
}
