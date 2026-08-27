def calibration_score(attempts: list[dict]) -> float:
    if not attempts:
        return 1.0
    error = 0.0
    for attempt in attempts:
        confidence = float(attempt.get("confidence", 0)) / 100
        correct = 1.0 if attempt.get("prediction") == attempt.get("correctOption") else 0.0
        error += abs(confidence - correct)
    return round(max(0.0, 1.0 - error / len(attempts)), 3)
