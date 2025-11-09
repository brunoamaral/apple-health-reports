"""Step count health metric model."""
from sqlalchemy import Column, Float, String
from datetime import datetime
from .health_metric import HealthMetric


class StepCount(HealthMetric):
    """Model for step count data from Apple Health."""

    __tablename__ = "step_counts"
    __mapper_args__ = {
        "polymorphic_identity": "step_count",
        "polymorphic_on": HealthMetric.metric_type,
    }

    id = Column(String, HealthMetric.id.property.columns[0].type, primary_key=True)
    value = Column(Float, nullable=False)  # Number of steps
    unit = Column(String(50), default="count")

    def __repr__(self):
        return f"<StepCount date={self.date}, value={self.value}>"
