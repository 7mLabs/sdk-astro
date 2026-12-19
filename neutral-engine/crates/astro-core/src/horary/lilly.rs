//! Lilly, Christian Astrology pp. 101–104 and 112. Bounds are exclusive ends.
use super::{significator, CLASSICAL_BODIES};
use crate::{domains::TRADITIONAL, numbers, SIGNS};
use serde::Deserialize;
use serde_json::{json, Value};

const SUN: &str = "sun";
const MOON: &str = "moon";
const MERCURY: &str = "mercury";
const VENUS: &str = "venus";
const MARS: &str = "mars";
const JUPITER: &str = "jupiter";
const SATURN: &str = "saturn";

const EXALTATIONS: [Option<&str>; 12] = [
    Some(SUN),
    Some(MOON),
    None,
    Some(JUPITER),
    None,
    Some(MERCURY),
    Some(SATURN),
    None,
    None,
    Some(MARS),
    None,
    Some(VENUS),
];
pub(super) const TRIPLICITIES: [[&str; 2]; 4] = [
    [SUN, JUPITER],
    [VENUS, MOON],
    [SATURN, MERCURY],
    [MARS, MARS],
];
const TERMS: [[(&str, u8); 5]; 12] = [
    [
        (JUPITER, 6),
        (VENUS, 14),
        (MERCURY, 21),
        (MARS, 26),
        (SATURN, 30),
    ],
    [
        (VENUS, 8),
        (MERCURY, 15),
        (JUPITER, 22),
        (SATURN, 26),
        (MARS, 30),
    ],
    [
        (MERCURY, 7),
        (JUPITER, 14),
        (VENUS, 21),
        (SATURN, 25),
        (MARS, 30),
    ],
    [
        (MARS, 6),
        (JUPITER, 13),
        (MERCURY, 20),
        (VENUS, 27),
        (SATURN, 30),
    ],
    [
        (SATURN, 6),
        (MERCURY, 13),
        (VENUS, 19),
        (JUPITER, 25),
        (MARS, 30),
    ],
    [
        (MERCURY, 7),
        (VENUS, 13),
        (JUPITER, 18),
        (SATURN, 24),
        (MARS, 30),
    ],
    [
        (SATURN, 6),
        (VENUS, 11),
        (JUPITER, 19),
        (MERCURY, 24),
        (MARS, 30),
    ],
    [
        (MARS, 6),
        (JUPITER, 14),
        (VENUS, 21),
        (MERCURY, 27),
        (SATURN, 30),
    ],
    [
        (JUPITER, 8),
        (VENUS, 14),
        (MERCURY, 19),
        (SATURN, 25),
        (MARS, 30),
    ],
    [
        (VENUS, 6),
        (MERCURY, 12),
        (JUPITER, 19),
        (MARS, 25),
        (SATURN, 30),
    ],
    [
        (SATURN, 6),
        (MERCURY, 12),
        (VENUS, 20),
        (JUPITER, 25),
        (MARS, 30),
    ],
    [
        (VENUS, 8),
        (JUPITER, 14),
        (MERCURY, 20),
        (MARS, 26),
        (SATURN, 30),
    ],
];
const FACES: [&str; 7] = [MARS, SUN, VENUS, MERCURY, MOON, SATURN, JUPITER];
const NAMES: [&str; 5] = ["domicile", "exaltation", "triplicity", "term", "face"];

struct Degree {
    sign: usize,
    degree: f64,
    rulers: [Option<&'static str>; 5],
}

impl Degree {
    fn new(longitude: f64, day: bool) -> Self {
        let sign = (longitude / 30.).floor() as usize;
        let degree = longitude - 30. * sign as f64;
        let term = TERMS[sign]
            .iter()
            .find(|(_, end)| degree < f64::from(*end))
            .unwrap()
            .0;
        let face = FACES[((longitude / 10.).floor() as usize) % 7];
        Self {
            sign,
            degree,
            rulers: [
                Some(TRADITIONAL[sign]),
                EXALTATIONS[sign],
                Some(TRIPLICITIES[sign % 4][usize::from(!day)]),
                Some(term),
                Some(face),
            ],
        }
    }
    fn grounds(&self, receiver: &str) -> Vec<&'static str> {
        NAMES
            .iter()
            .zip(self.rulers)
            .filter_map(|(name, ruler)| (ruler == Some(receiver)).then_some(*name))
            .collect()
    }
    fn facts(&self, body: &str) -> Value {
        let opposite = (self.sign + 6) % 12;
        let rulers: std::collections::BTreeMap<_, _> = NAMES.into_iter().zip(self.rulers).collect();
        json!({"bodyId":body,"sign":SIGNS[self.sign],"degreeInSign":self.degree,
               "rulers":rulers,"ownDignities":self.grounds(body),
               "detriment":TRADITIONAL[opposite]==body,"fall":EXALTATIONS[opposite]==Some(body)})
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(super) struct Turn {
    #[serde(deserialize_with = "numbers::i32")]
    base_house: i32,
    #[serde(deserialize_with = "numbers::i32")]
    relative_house: i32,
}
impl Turn {
    pub(super) fn valid(&self) -> bool {
        (1..=12).contains(&self.base_house) && (1..=12).contains(&self.relative_house)
    }
    fn result(&self, chart: &Value, quesited: usize) -> Value {
        let house = ((self.base_house + self.relative_house - 2) % 12 + 1) as usize;
        let role = significator(chart, house);
        let mut shared = Vec::new();
        for (name, number) in [("querent", 1), ("quesited", quesited)] {
            if chart["houses"][number - 1]["rulerBodyId"] == role["rulerBodyId"] {
                shared.push(name);
            }
        }
        json!({"baseHouse":self.base_house,"relativeHouse":self.relative_house,"significator":role,"sharedRulerWith":shared})
    }
}

pub(super) fn evidence(
    chart: &Value,
    altitude: f64,
    turn: Option<&Turn>,
    quesited: usize,
) -> Value {
    let day = altitude >= 0.;
    let positions: Vec<_> = chart["placements"]
        .as_array()
        .unwrap()
        .iter()
        .map(|body| {
            (
                body["id"].as_str().unwrap(),
                Degree::new(body["longitude"].as_f64().unwrap(), day),
            )
        })
        .collect();
    let dignities: Vec<_> = positions
        .iter()
        .map(|(id, position)| position.facts(id))
        .collect();
    let mut receptions = Vec::new();
    for (guest, occupied) in &positions {
        for (host, host_degree) in &positions {
            if host == guest {
                continue;
            }
            let grounds = occupied.grounds(host);
            if !grounds.is_empty() {
                receptions.push(
                    json!({"receiverBodyId":host,"receivedBodyId":guest,"grounds":grounds,
                                       "mutual":!host_degree.grounds(guest).is_empty()}),
                );
            }
        }
    }
    debug_assert_eq!(positions.len(), CLASSICAL_BODIES.len());
    json!({"sect":if day {"day"} else {"night"},"sunAltitudeDegrees":altitude,
           "dignities":dignities,"receptions":receptions,"turnedHouse":turn.map(|t|t.result(chart,quesited))})
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn terms_faces_and_sect_at_boundaries() {
        for (sign, terms) in TERMS.iter().enumerate() {
            let start = sign as f64 * 30.;
            let mut previous_end = 0;
            for &(ruler, end) in terms {
                assert!(end > previous_end);
                for offset in [f64::from(previous_end), f64::from(end) - 1e-8] {
                    assert_eq!(Degree::new(start + offset, true).rulers[3], Some(ruler));
                }
                previous_end = end;
            }
            assert_eq!(previous_end, 30);
            for (offset, face) in [
                (0., 0),
                (9.999999, 0),
                (10., 1),
                (19.999999, 1),
                (20., 2),
                (29.999999, 2),
            ] {
                assert_eq!(
                    Degree::new(start + offset, true).rulers[4],
                    Some(FACES[(sign * 3 + face) % 7])
                );
            }
        }
        assert_eq!(
            Degree::new(0., true).grounds(SUN),
            vec!["exaltation", "triplicity"]
        );
        assert_eq!(
            Degree::new(0., false).grounds(JUPITER),
            vec!["triplicity", "term"]
        );
        assert_eq!(
            Degree::new(90., true).grounds(MARS),
            Degree::new(90., false).grounds(MARS)
        );
        assert_eq!(Degree::new(210., true).facts(MOON)["fall"], true);
        assert_eq!(Degree::new(180., true).facts(MARS)["detriment"], true);
    }
}
