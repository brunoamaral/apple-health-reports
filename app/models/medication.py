"""Medication model (placeholder for future use)."""
from sqlalchemy import Column, Float, String, Text
from datetime import datetime
from .health_metric import HealthMetric


class Medication(HealthMetric):
    """Model for medication data from Apple Health.
    
    Currently a placeholder - will be populated when medication data
    becomes available in Apple Health exports.
    """

    __tablename__ = "medications"
    __mapper_args__ = {
        "polymorphic_identity": "medication",
        "polymorphic_on": HealthMetric.metric_type,
    }

    id = Column(String, HealthMetric.id.property.columns[0].type, primary_key=True)
    medication_name = Column(String(255), nullable=False)
    dosage = Column(String(255))
    dosage_amount = Column(Float)
    dosage_unit = Column(String(50))
    notes = Column(Text)

    def __repr__(self):
        return f"<Medication date={self.date}, name={self.medication_name}, dosage={self.dosage}>"
