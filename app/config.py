"""Configuration for Apple Health metrics extraction."""

# Metric type configurations
METRIC_CONFIGS = {
    "step_count": {
        "type_identifier": "HKQuantityTypeIdentifierStepCount",
        "display_name": "Steps",
        "unit": "count",
        "aggregation": "sum",
    },
    "stand_time": {
        "type_identifier": "HKQuantityTypeIdentifierAppleStandTime",
        "display_name": "Stand Time",
        "unit": "min",
        "aggregation": "sum",
    },
    "stand_hour": {
        "type_identifier": "HKCategoryTypeIdentifierAppleStandHour",
        "display_name": "Stand Hours",
        "unit": "hours",
        "aggregation": "sum",
    },
    "medication": {
        "type_identifier": "PLACEHOLDER_MEDICATION",
        "display_name": "Medications",
        "unit": "dose",
        "aggregation": "list",
    },
}

# Map HealthKit type identifiers to our metric types
TYPE_TO_METRIC = {
    config["type_identifier"]: key for key, config in METRIC_CONFIGS.items()
}
