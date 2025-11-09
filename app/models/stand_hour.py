"""Stand hour health metric model."""
from sqlalchemy import Column, Integer, String
from datetime import datetime
from .health_metric import HealthMetric


class StandHour(HealthMetric):
    """Model for Apple Stand Hour data from Apple Health."""

    __tablename__ = "stand_hours"
    __mapper_args__ = {
        "polymorphic_identity": "stand_hour",
        "polymorphic_on": HealthMetric.metric_type,
    }

    id = Column(String, HealthMetric.id.property.columns[0].type, primary_key=True)
    # Value is typically 1 (stood for at least 1 minute during the hour) or 0
    value = Column(Integer, nullable=False)
    hour_index = Column(Integer)  # Which hour of the day (0-23)

    def __repr__(self):
        return f"<StandHour date={self.date}, hour={self.hour_index}, stood={self.value}>"
