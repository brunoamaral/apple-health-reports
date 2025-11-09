"""Repository for health metrics data access."""
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import HealthMetric


class HealthMetricsRepository:
    """Repository for accessing health metrics from the database."""

    def __init__(self, db: Session):
        """Initialize repository with database session.
        
        Args:
            db: SQLAlchemy database session
        """
        self.db = db

    def create_metric(self, **kwargs) -> HealthMetric:
        """Create and save a new health metric.
        
        Args:
            **kwargs: Fields for the HealthMetric
            
        Returns:
            Created HealthMetric instance
        """
        metric = HealthMetric(**kwargs)
        self.db.add(metric)
        self.db.commit()
        self.db.refresh(metric)
        return metric

    def get_by_date_range(
        self, metric_type: str, start_date: datetime, end_date: datetime
    ) -> List[HealthMetric]:
        """Get metrics for a date range.
        
        Args:
            metric_type: Type of metric (e.g., 'step_count')
            start_date: Start of date range
            end_date: End of date range
            
        Returns:
            List of HealthMetric objects
        """
        return (
            self.db.query(HealthMetric)
            .filter(
                HealthMetric.metric_type == metric_type,
                HealthMetric.date >= start_date,
                HealthMetric.date < end_date,
            )
            .order_by(HealthMetric.date)
            .all()
        )

    def get_by_date(self, metric_type: str, date: datetime) -> List[HealthMetric]:
        """Get all metrics for a specific day.
        
        Args:
            metric_type: Type of metric
            date: Target date
            
        Returns:
            List of HealthMetric objects for that day
        """
        start = datetime.combine(date.date(), datetime.min.time())
        end = start + timedelta(days=1)
        return self.get_by_date_range(metric_type, start, end)

    def get_daily_aggregate(
        self, metric_type: str, date: datetime
    ) -> Optional[Dict]:
        """Get daily aggregated data for a metric.
        
        Args:
            metric_type: Type of metric
            date: Target date
            
        Returns:
            Dictionary with aggregated values
        """
        start = datetime.combine(date.date(), datetime.min.time())
        end = start + timedelta(days=1)

        result = (
            self.db.query(
                func.sum(HealthMetric.value).label("total"),
                func.avg(HealthMetric.value).label("average"),
                func.min(HealthMetric.value).label("minimum"),
                func.max(HealthMetric.value).label("maximum"),
                func.count(HealthMetric.id).label("count"),
            )
            .filter(
                HealthMetric.metric_type == metric_type,
                HealthMetric.date >= start,
                HealthMetric.date < end,
            )
            .first()
        )

        if result:
            return {
                "date": date.date(),
                "metric_type": metric_type,
                "total": result.total or 0,
                "average": result.average or 0,
                "minimum": result.minimum,
                "maximum": result.maximum,
                "count": result.count,
            }
        return None

    def get_monthly_summary(
        self, metric_type: str, year: int, month: int
    ) -> List[Dict]:
        """Get daily summaries for a month.
        
        Args:
            metric_type: Type of metric
            year: Year
            month: Month (1-12)
            
        Returns:
            List of daily summary dictionaries
        """
        from datetime import date as date_class
        
        # Get first day of month
        start = datetime(year, month, 1)
        # Get first day of next month
        if month == 12:
            end = datetime(year + 1, 1, 1)
        else:
            end = datetime(year, month + 1, 1)

        daily_summaries = []
        current = start
        while current < end:
            summary = self.get_daily_aggregate(metric_type, current)
            if summary:
                daily_summaries.append(summary)
            current += timedelta(days=1)

        return daily_summaries

    def get_all_dates(self, metric_type: str) -> List[datetime]:
        """Get all unique dates that have data for a metric.
        
        Args:
            metric_type: Type of metric
            
        Returns:
            Sorted list of unique dates
        """
        dates = (
            self.db.query(func.date(HealthMetric.date))
            .filter(HealthMetric.metric_type == metric_type)
            .distinct()
            .all()
        )
        return sorted([d[0] for d in dates]) if dates else []

    def get_metric_types(self) -> List[str]:
        """Get all available metric types in database.
        
        Returns:
            List of unique metric types
        """
        types = (
            self.db.query(HealthMetric.metric_type)
            .distinct()
            .order_by(HealthMetric.metric_type)
            .all()
        )
        return [t[0] for t in types]

    def get_all_daily_aggregates(
        self, metric_type: str, start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> List[Dict]:
        """Get all daily aggregated data for a metric in a single query.
        
        Uses GROUP BY for efficiency instead of N individual queries.
        
        Args:
            metric_type: Type of metric
            start_date: Optional start date filter
            end_date: Optional end date filter
            
        Returns:
            List of daily aggregate dictionaries sorted by date
        """
        query = (
            self.db.query(
                func.date(HealthMetric.date).label("date"),
                func.sum(HealthMetric.value).label("total"),
                func.avg(HealthMetric.value).label("average"),
                func.min(HealthMetric.value).label("minimum"),
                func.max(HealthMetric.value).label("maximum"),
                func.count(HealthMetric.id).label("count"),
            )
            .filter(HealthMetric.metric_type == metric_type)
            .group_by(func.date(HealthMetric.date))
        )
        
        if start_date:
            query = query.filter(HealthMetric.date >= start_date)
        
        if end_date:
            query = query.filter(HealthMetric.date <= end_date)
        
        results = query.order_by(func.date(HealthMetric.date)).all()
        
        return [
            {
                "date": str(r.date),
                "total": r.total or 0,
                "average": float(r.average) if r.average else 0,
                "minimum": r.minimum,
                "maximum": r.maximum,
                "count": r.count,
            }
            for r in results
        ]

    def delete_all(self) -> int:
        """Delete all metrics (useful for reloading data).
        
        Returns:
            Number of deleted records
        """
        count = self.db.query(HealthMetric).delete()
        self.db.commit()
        return count
