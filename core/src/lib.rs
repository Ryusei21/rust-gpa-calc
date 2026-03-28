use wasm_bindgen::prelude::*;
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct Subject {
    pub credit: f64,
    pub grade_point: f64,
}

pub fn calculate_gpa_internal(subjects: &[Subject]) -> f64 {
    let mut total_points = 0.0;
    let mut total_credits = 0.0;
    
    for subject in subjects {
        total_points += subject.credit * subject.grade_point;
        total_credits += subject.credit;
    }
    
    if total_credits == 0.0 {
        return 0.0;
    }
    
    total_points / total_credits
}

#[wasm_bindgen]
pub fn calculate_gpa(subjects: JsValue) -> Result<f64, JsValue> {
    let subjects: Vec<Subject> = serde_wasm_bindgen::from_value(subjects)?;
    Ok(calculate_gpa_internal(&subjects))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_calculate_gpa_internal() {
        let subjects = vec![
            Subject { credit: 2.0, grade_point: 4.0 },
            Subject { credit: 2.0, grade_point: 3.0 },
        ];
        
        let gpa = calculate_gpa_internal(&subjects);
        assert_eq!(gpa, 3.5);
    }
    
    #[test]
    fn test_zero_credits() {
        let subjects = vec![];
        let gpa = calculate_gpa_internal(&subjects);
        assert_eq!(gpa, 0.0);
    }
}
