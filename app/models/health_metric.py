"""Base health metric model."""
from datetime import datetime
from sqlalchemy import Column, DateTime, Float, String, Integer
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class HealthMetric(Base):
    """Base class for all health metrics."""

    __tablename__ = "health_metrics"

    # Common columns for all health metrics
    id = Column(Integer, primary_key=True, autoincrement=True)
    metric_type = Column(String(50), nullable=False, index=True)
    date = Column(DateTime, nullable=False, index=True)
    source_name = Column(String(255), default="Unknown")
    value = Column(Float)
    unit = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self):
        return f"<{self.__class__.__name__} date={self.date}, type={self.metric_type}>"
