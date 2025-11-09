"""Stand time health metric model."""
from sqlalchemy import Column, Float, String
from datetime import datetime
from .health_metric import HealthMetric


class StandTime(HealthMetric):
    """Model for stand time data from Apple Health."""

    __tablename__ = "stand_times"
    __mapper_args__ = {
        "polymorphic_identity": "stand_time",
        "polymorphic_on": HealthMetric.metric_type,
    }

    id = Column(String, HealthMetric.id.property.columns[0].type, primary_key=True)
    value = Column(Float, nullable=False)  # Duration in minutes
    unit = Column(String(50), default="min")

    def __repr__(self):
        return f"<StandTime date={self.date}, value={self.value}>"
