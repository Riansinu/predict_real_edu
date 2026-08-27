from collections import Counter

CONCEPT_LABELS = [
    "current_conservation",
    "parallel_voltage",
    "resistance_brightness",
    "series_resistance",
    "ohms_law",
    "mixed_circuits",
]


def build_profile(attempts: list[dict]) -> dict:
    mastery = {concept: "UNKNOWN" for concept in CONCEPT_LABELS}
    misconception_counts: Counter[str] = Counter()
    correct_count = 0

    for attempt in attempts:
        concept = attempt.get("concept", "unknown")
        correct = attempt.get("prediction") == attempt.get("correctOption")
        if correct:
            correct_count += 1
        tutor = attempt.get("tutor") or {}
        misconception = tutor.get("misconception")
        corrected = bool(tutor.get("isConceptCorrected"))
        transfer = bool(attempt.get("transfer"))
        if misconception and misconception != "unknown":
            misconception_counts[misconception] += 1
        if concept not in mastery:
            mastery[concept] = "UNKNOWN"
        if corrected and transfer and correct:
            mastery[concept] = "MASTERED"
        elif corrected:
            mastery[concept] = "SELF-CORRECTED"
        elif not correct and mastery[concept] == "UNKNOWN":
            mastery[concept] = "STRUGGLING"
        elif not correct:
            mastery[concept] = "CONTESTED"
        elif correct and mastery[concept] in {"UNKNOWN", "STRUGGLING"}:
            mastery[concept] = "CONTESTED"

    accuracy = round(correct_count / len(attempts), 3) if attempts else 0
    insights = []
    if misconception_counts.get("parallel_dimming", 0):
        insights.append("You have predicted that adding a parallel branch makes an existing branch dimmer.")
    if misconception_counts.get("current_used_up", 0):
        insights.append("Your reasoning sometimes treats current as something consumed by components.")
    if misconception_counts.get("resistance_misunderstanding", 0):
        insights.append("Resistance and brightness are still being connected in your model.")
    if not insights and attempts:
        insights.append("Your profile is forming from real predictions, confidence, and corrections.")
    if not attempts:
        insights.append("Complete an experiment to generate evidence-based insights.")

    return {
        "mastery": mastery,
        "predictionAccuracy": accuracy,
        "misconceptionCounts": dict(misconception_counts),
        "insights": insights,
    }
