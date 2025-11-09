"""API endpoints for health data."""
from flask import Blueprint, jsonify, request, current_app
from datetime import datetime, timedelta
import os
import tempfile
from pathlib import Path
from app.database import SessionLocal, init_db
from app.repositories import HealthMetricsRepository
from app.parsers import HealthDataParser

api = Blueprint("api", __name__, url_prefix="/api")


@api.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({"status": "ok"})


@api.route("/metrics/types", methods=["GET"])
def get_metric_types():
    """Get all available metric types."""
    db = SessionLocal()
    try:
        repo = HealthMetricsRepository(db)
        types = repo.get_metric_types()
        return jsonify({"metric_types": types})
    finally:
        db.close()


@api.route("/metrics/<metric_type>/daily/<date_str>", methods=["GET"])
def get_daily_summary(metric_type: str, date_str: str):
    """Get daily summary for a metric.
    
    Args:
        metric_type: Type of metric (e.g., 'step_count')
        date_str: Date in YYYY-MM-DD format
    """
    try:
        date = datetime.strptime(date_str, "%Y-%m-%d")
    except ValueError:
        return jsonify({"error": "Invalid date format. Use YYYY-MM-DD"}), 400

    db = SessionLocal()
    try:
        repo = HealthMetricsRepository(db)
        summary = repo.get_daily_aggregate(metric_type, date)
        if summary:
            return jsonify(summary)
        return jsonify({"error": "No data found"}), 404
    finally:
        db.close()


@api.route("/metrics/<metric_type>/range", methods=["GET"])
def get_range_data(metric_type: str):
    """Get data for a date range.
    
    Query parameters:
        start_date: Start date (YYYY-MM-DD)
        end_date: End date (YYYY-MM-DD)
    """
    start_date_str = request.args.get("start_date")
    end_date_str = request.args.get("end_date")

    if not start_date_str or not end_date_str:
        return (
            jsonify({"error": "start_date and end_date parameters required"}),
            400,
        )

    try:
        start_date = datetime.strptime(start_date_str, "%Y-%m-%d")
        end_date = datetime.strptime(end_date_str, "%Y-%m-%d")
        end_date = end_date.replace(hour=23, minute=59, second=59)
    except ValueError:
        return jsonify({"error": "Invalid date format. Use YYYY-MM-DD"}), 400

    db = SessionLocal()
    try:
        repo = HealthMetricsRepository(db)
        records = repo.get_by_date_range(metric_type, start_date, end_date)
        
        data = [
            {
                "date": r.date.isoformat(),
                "value": r.value,
                "unit": r.unit,
                "source": r.source_name,
            }
            for r in records
        ]
        
        return jsonify({
            "metric_type": metric_type,
            "start_date": start_date_str,
            "end_date": end_date_str,
            "records": data,
            "count": len(data),
        })
    finally:
        db.close()


@api.route("/metrics/<metric_type>/monthly", methods=["GET"])
def get_monthly_summary(metric_type: str):
    """Get monthly summary for a metric.
    
    Query parameters:
        year: Year (YYYY)
        month: Month (1-12)
    """
    year_str = request.args.get("year")
    month_str = request.args.get("month")

    if not year_str or not month_str:
        return jsonify({"error": "year and month parameters required"}), 400

    try:
        year = int(year_str)
        month = int(month_str)
        if not (1 <= month <= 12):
            raise ValueError
    except ValueError:
        return jsonify({"error": "Invalid year or month"}), 400

    db = SessionLocal()
    try:
        repo = HealthMetricsRepository(db)
        daily_data = repo.get_monthly_summary(metric_type, year, month)
        
        return jsonify({
            "metric_type": metric_type,
            "year": year,
            "month": month,
            "days": daily_data,
            "total_days": len(daily_data),
        })
    finally:
        db.close()


@api.route("/metrics/<metric_type>/dates", methods=["GET"])
def get_all_dates(metric_type: str):
    """Get all dates with data for a metric."""
    db = SessionLocal()
    try:
        repo = HealthMetricsRepository(db)
        dates = repo.get_all_dates(metric_type)
        
        return jsonify({
            "metric_type": metric_type,
            "dates": [d.isoformat() for d in dates],
            "count": len(dates),
        })
    finally:
        db.close()


@api.route("/metrics/<metric_type>/historical", methods=["GET"])
def get_historical_data(metric_type: str):
    """Get all historical data for a metric aggregated by day.
    
    This endpoint returns daily aggregates for all available data,
    useful for trend analysis and charting.
    
    Query parameters:
        start_date: Filter to data from this date (YYYY-MM-DD format)
        end_date: Filter to data up to this date (YYYY-MM-DD format)
        limit_months: Limit data to last N months (default: all, ignored if start_date specified)
    """
    limit_months = request.args.get("limit_months", type=int)
    start_date_str = request.args.get("start_date")
    end_date_str = request.args.get("end_date")
    
    # Parse date strings if provided
    start_date = None
    end_date = None
    if start_date_str:
        try:
            start_date = datetime.strptime(start_date_str, "%Y-%m-%d")
        except ValueError:
            return jsonify({"error": "Invalid start_date format. Use YYYY-MM-DD"}), 400
    
    if end_date_str:
        try:
            end_date = datetime.strptime(end_date_str, "%Y-%m-%d")
            # Include the entire end date by moving to end of day
            end_date = end_date.replace(hour=23, minute=59, second=59)
        except ValueError:
            return jsonify({"error": "Invalid end_date format. Use YYYY-MM-DD"}), 400
    
    db = SessionLocal()
    try:
        repo = HealthMetricsRepository(db)
        
        # If no explicit date range, calculate start date if limit_months is specified
        if not start_date and limit_months:
            start_date = datetime.now() - timedelta(days=limit_months * 30)
        
        # Get all daily aggregates in a single efficient query
        daily_data = repo.get_all_daily_aggregates(metric_type, start_date, end_date)
        
        return jsonify({
            "metric_type": metric_type,
            "data": daily_data,
            "count": len(daily_data),
            "limit_months": limit_months,
            "start_date": start_date_str,
            "end_date": end_date_str,
        })
    finally:
        db.close()


@api.route("/import", methods=["POST"])
def import_health_data():
    """Import health data from Apple Health export XML file.
    
    Expects multipart/form-data with a 'file' field containing the export.xml file.
    """
    # Check if file is in request
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400
    
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400
    
    # Validate file extension
    if not file.filename.endswith(".xml"):
        return jsonify({"error": "File must be an XML file"}), 400
    
    try:
        # Save file to temporary location
        with tempfile.NamedTemporaryFile(suffix=".xml", delete=False) as tmp:
            file.save(tmp.name)
            tmp_path = tmp.name
        
        # Parse the XML file
        parser = HealthDataParser(tmp_path)
        summary = parser.get_metrics_summary()
        
        if not summary:
            os.unlink(tmp_path)
            return jsonify({"error": "No health metrics found in the export"}), 400
        
        # Parse records
        records = parser.parse_records()
        
        if not records:
            os.unlink(tmp_path)
            return jsonify({"error": "No records could be parsed from the file"}), 400
        
        # Initialize database and import
        init_db()
        db = SessionLocal()
        repo = HealthMetricsRepository(db)
        
        # Clear existing data
        existing = repo.delete_all()
        
        # Import new records
        saved_count = 0
        for record in records:
            try:
                repo.create_metric(**record)
                saved_count += 1
            except Exception as e:
                print(f"Warning: Failed to save record: {e}")
                continue
        
        db.close()
        
        # Clean up temporary file
        os.unlink(tmp_path)
        
        # Get date range for response
        min_date, max_date = parser.get_date_range()
        date_range = ""
        if min_date and max_date:
            date_range = f" ({min_date.date()} to {max_date.date()})"
        
        return jsonify({
            "success": True,
            "message": f"Successfully imported {saved_count} health records{date_range}",
            "records_imported": saved_count,
            "records_cleared": existing,
            "metrics": summary,
        }), 200
        
    except Exception as e:
        # Clean up temporary file on error
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        
        return jsonify({
            "error": f"Import failed: {str(e)}"
        }), 500
