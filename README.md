# Apple Health Reports

A simple web application that helps you visualize and understand your Apple Health data. Upload your health exports and see beautiful charts and statistics for your steps, stand hours, and stand time.

## What This Does

This app takes your Apple Health data and turns it into easy-to-read reports. You can:

- **Upload your health data** from Apple's export format
- **View daily statistics** for steps, stand time, and stand hours
- **See monthly trends** with charts and analytics
- **Filter by date range** to focus on specific periods
- **Compare metrics** side by side

## Getting Started

### What You Need

- Python 3.8 or newer
- Your Apple Health data file (export.xml)

### Installation

1. **Clone or download this project** to your computer

2. **Install dependencies** (run this command in the project folder):
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the application**:
   ```bash
   python main.py
   ```

4. **Open your browser** and go to:
   ```
   http://127.0.0.1:5000
   ```

## How to Use

### Getting Your Apple Health Data

1. Open the **Health** app on your iPhone or iPad
2. Tap your **profile picture** in the top-right corner
3. Select **Export All Health Data**
4. The app will create a file called `export.xml`
5. Transfer this file to your computer (email it to yourself, use AirDrop, etc.)

### Uploading Your Data

1. Click the **"📤 Choose Apple Health Export"** button on the home page
2. Select your `export.xml` file
3. Wait for the upload to complete - you'll see a progress bar
4. The database will refresh with your latest health information

### Viewing Your Health Data

1. Choose a **metric** from the dropdown (Steps, Stand Time, or Stand Hours)
2. Pick your **date range** using the date fields
3. View your data in two ways:
   - **Daily View**: See individual records with exact times and values
   - **Monthly View**: See trends and patterns across the full month

### Understanding Your Data

- **Total**: The sum of all values in your selected date range
- **Average**: The mean value (total ÷ number of records)
- **Maximum**: Your highest reading during the period
- **Minimum**: Your lowest reading during the period

## Troubleshooting

### "No data found for the selected date range"

- Make sure you've uploaded a health export file
- Check that your date range includes dates with recorded data
- Try selecting a broader date range

### App won't start

- Make sure Python is installed correctly
- Try running: `pip install -r requirements.txt` again
- Check that port 5000 is available on your computer

### Can't find your Apple Health data

- Make sure you're exporting from the Health app (not a third-party app)
- The file should be named `export.xml`
- Check your Downloads folder or email if you sent it to yourself

## Features

✅ **Multiple metrics** - Track steps, stand time, and stand hours  
✅ **Daily and monthly views** - See details or big-picture trends  
✅ **Date filtering** - Focus on specific time periods  
✅ **Statistics** - Automatic calculations of totals, averages, and ranges  
✅ **Clean interface** - Simple and easy to navigate  
✅ **Fast uploads** - Drag and drop your export file  

## Data Privacy

Your data stays on your computer. The app runs locally and doesn't send your health information anywhere.

## Support

If something isn't working:

1. Check that you're using the correct export file format
2. Make sure the app is running (you see the website load)
3. Try refreshing the page in your browser
4. Restart the app and try again

## Tips

- **Upload frequently** to keep your reports up to date
- **Use date ranges** to focus on specific goals or time periods
- **Compare metrics** across different months to spot patterns
- **Export a fresh file** from your phone if data seems outdated
