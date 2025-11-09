"""Apple Health Reports - Main entry point."""
import sys
from pathlib import Path

from app import create_app
from app.parsers import HealthDataParser
from app.database import SessionLocal, init_db
from app.repositories import HealthMetricsRepository


def import_health_data(xml_file_path: str) -> int:
    """Import health data from Apple Health export XML file.
    
    Args:
        xml_file_path: Path to the export.xml file
        
    Returns:
        Number of records imported
    """
    xml_path = Path(xml_file_path)
    if not xml_path.exists():
        print(f"Error: File not found: {xml_file_path}")
        return 0
    
    print(f"📂 Parsing Apple Health export: {xml_path}")
    parser = HealthDataParser(xml_file_path)
    
    # Show available data
    summary = parser.get_metrics_summary()
    if not summary:
        print("❌ No health metrics found in the export.")
        return 0
    
    print(f"📊 Found metrics:")
    for metric_type, count in summary.items():
        print(f"   - {metric_type}: {count} records")
    
    # Parse records
    records = parser.parse_records()
    print(f"\n💾 Importing {len(records)} health records...")
    
    # Initialize database and save records
    init_db()
    db = SessionLocal()
    repo = HealthMetricsRepository(db)
    
    # Clear existing data
    existing = repo.delete_all()
    if existing:
        print(f"   Cleared {existing} existing records")
    
    # Import new data
    saved_count = 0
    for record in records:
        try:
            repo.create_metric(**record)
            saved_count += 1
        except Exception as e:
            print(f"   Warning: Failed to save record: {e}")
    
    db.close()
    
    if saved_count > 0:
        print(f"✅ Successfully imported {saved_count} records")
        min_date, max_date = parser.get_date_range()
        if min_date and max_date:
            print(f"   Date range: {min_date.date()} to {max_date.date()}")
    else:
        print("❌ No records were imported")
    
    return saved_count


def run_server(host: str = "127.0.0.1", port: int = 5000, debug: bool = True):
    """Start the Flask development server.
    
    Args:
        host: Host to bind to
        port: Port to bind to
        debug: Enable debug mode
    """
    app = create_app()
    print(f"\n🚀 Starting Apple Health Reports server...")
    print(f"   Open your browser at http://{host}:{port}")
    app.run(host=host, port=port, debug=debug, threaded=True)


def main():
    """Main entry point."""
    if len(sys.argv) > 1:
        command = sys.argv[1]
        
        if command == "import" and len(sys.argv) > 2:
            xml_file = sys.argv[2]
            import_health_data(xml_file)
        elif command == "run":
            host = sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1"
            port = int(sys.argv[3]) if len(sys.argv) > 3 else 5000
            run_server(host, port, debug=True)
        else:
            print_usage()
    else:
        # Default behavior: run server
        run_server()


def print_usage():
    """Print usage information."""
    print("""
Apple Health Reports - Usage:

    python main.py [command] [options]

Commands:
    import <xml_file>    Import health data from Apple Health export
                         Example: python main.py import apple_health_export/export.xml
    
    run [host] [port]    Start the web server
                         Example: python main.py run 0.0.0.0 5000
                         Default: python main.py run 127.0.0.1 5000
    
    (no command)         Start the web server on 127.0.0.1:5000

Examples:
    python main.py                                  # Run server
    python main.py import apple_health_export/export.xml   # Import data
    python main.py run 0.0.0.0 8000               # Run on all interfaces, port 8000
""")


if __name__ == "__main__":
    main()
