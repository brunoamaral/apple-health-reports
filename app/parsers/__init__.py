"""Apple Health XML parser."""
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Tuple
from app.config import TYPE_TO_METRIC, METRIC_CONFIGS


class HealthDataParser:
    """Parses Apple Health export XML files."""

    def __init__(self, xml_file_path: str):
        """Initialize parser with XML file path.
        
        Args:
            xml_file_path: Path to the export.xml file
        """
        self.xml_file_path = Path(xml_file_path)
        self.tree = ET.parse(self.xml_file_path)
        self.root = self.tree.getroot()

    def parse_records(self) -> List[Dict]:
        """Parse all health records from the XML file.
        
        Returns:
            List of dictionaries containing parsed record data
        """
        records = []
        
        for record_elem in self.root.findall(".//Record"):
            record_type = record_elem.get("type")
            
            # Check if this is a metric type we care about
            metric_type = TYPE_TO_METRIC.get(record_type)
            if not metric_type:
                continue
            
            try:
                parsed = self._parse_record_element(record_elem, metric_type)
                if parsed:
                    records.append(parsed)
            except (ValueError, KeyError) as e:
                print(f"Warning: Failed to parse record: {e}")
                continue
        
        return records

    def _parse_record_element(self, elem: ET.Element, metric_type: str) -> Dict:
        """Parse a single Record element.
        
        Args:
            elem: XML Element for the record
            metric_type: Type of metric (e.g., 'step_count', 'stand_time')
            
        Returns:
            Dictionary with parsed data
        """
        start_date_str = elem.get("startDate")
        
        if not start_date_str:
            raise ValueError("Record missing startDate")
        
        # Parse ISO 8601 datetime with timezone
        start_date = self._parse_datetime(start_date_str)
        
        value_str = elem.get("value")
        
        # Handle different value types
        if metric_type == "stand_hour":
            # Stand hours use categorical values: map "HKCategoryValueAppleStandHourStood" to 1, others to 0
            value = 1.0 if "Stood" in value_str else 0.0
        else:
            value = float(value_str) if value_str else None
        
        return {
            "metric_type": metric_type,
            "date": start_date,
            "value": value,
            "unit": elem.get("unit", METRIC_CONFIGS[metric_type]["unit"]),
            "source_name": elem.get("sourceName", "Unknown"),
        }

    def _parse_datetime(self, datetime_str: str) -> datetime:
        """Parse Apple Health datetime format (e.g., '2020-06-01 12:30:45 +0000').
        
        Args:
            datetime_str: String in Apple Health format
            
        Returns:
            datetime object
        """
        # Remove timezone info for simpler parsing
        if " +" in datetime_str:
            datetime_str = datetime_str.split(" +")[0]
        elif " -" in datetime_str:
            datetime_str = datetime_str.split(" -")[0]
        
        return datetime.strptime(datetime_str, "%Y-%m-%d %H:%M:%S")

    def get_date_range(self) -> Tuple[datetime, datetime]:
        """Get the date range of data in the export.
        
        Returns:
            Tuple of (earliest_date, latest_date)
        """
        records = self.parse_records()
        if not records:
            return None, None
        
        dates = [r["date"] for r in records]
        return min(dates), max(dates)

    def get_metrics_summary(self) -> Dict[str, int]:
        """Get a summary of available metrics.
        
        Returns:
            Dictionary with metric types as keys and counts as values
        """
        records = self.parse_records()
        summary = {}
        
        for record in records:
            metric_type = record["metric_type"]
            summary[metric_type] = summary.get(metric_type, 0) + 1
        
        return summary
