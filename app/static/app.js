/**
 * Apple Health Reports - Main Application Script
 */

class DatePicker {
  constructor(inputId, buttonId, calendarId) {
    this.input = document.getElementById(inputId);
    this.button = document.getElementById(buttonId);
    this.calendar = document.getElementById(calendarId);
    this.currentDate = new Date();
    this.selectedDate = null;
    this.otherDatePicker = null; // Reference to the other date picker (start/end)
    
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.button.addEventListener('click', () => this.toggleCalendar());
    this.input.addEventListener('click', () => this.toggleCalendar());
    document.addEventListener('click', (e) => this.handleClickOutside(e));
  }

  setOtherDatePicker(otherPicker) {
    this.otherDatePicker = otherPicker;
  }

  toggleCalendar() {
    const isOpen = this.calendar.classList.contains('open');
    this.closeAllCalendars();
    if (!isOpen) {
      this.openCalendar();
    }
  }

  openCalendar() {
    this.calendar.classList.add('open');
    this.renderCalendar();
  }

  closeCalendar() {
    this.calendar.classList.remove('open');
  }

  closeAllCalendars() {
    document.querySelectorAll('.date-picker-calendar.open').forEach(cal => {
      cal.classList.remove('open');
    });
  }

  handleClickOutside(e) {
    if (!e.target.closest('.date-picker-wrapper')) {
      this.closeCalendar();
    }
  }

  renderCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    
    // Clear calendar
    this.calendar.innerHTML = '';
    
    // Header with navigation
    const header = document.createElement('div');
    header.className = 'calendar-header';
    
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '◀';
    prevBtn.onclick = () => this.previousMonth();
    
    const title = document.createElement('div');
    title.className = 'calendar-header-title';
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];
    title.textContent = `${monthNames[month]} ${year}`;
    
    const nextBtn = document.createElement('button');
    nextBtn.textContent = '▶';
    nextBtn.onclick = () => this.nextMonth();
    
    header.appendChild(prevBtn);
    header.appendChild(title);
    header.appendChild(nextBtn);
    this.calendar.appendChild(header);
    
    // Weekday headers
    const weekdaysContainer = document.createElement('div');
    weekdaysContainer.className = 'calendar-weekdays';
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    weekdays.forEach(day => {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-weekday';
      dayEl.textContent = day;
      weekdaysContainer.appendChild(dayEl);
    });
    this.calendar.appendChild(weekdaysContainer);
    
    // Days grid
    const daysContainer = document.createElement('div');
    daysContainer.className = 'calendar-days';
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    // Previous month's days
    for (let i = firstDay - 1; i >= 0; i--) {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-day other-month';
      dayEl.textContent = daysInPrevMonth - i;
      daysContainer.appendChild(dayEl);
    }
    
    // Current month's days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-day';
      dayEl.textContent = day;
      
      const currentDate = new Date(year, month, day);
      
      // Check if it's today
      if (currentDate.toDateString() === today.toDateString()) {
        dayEl.classList.add('today');
      }
      
      // Check if it's selected
      if (this.selectedDate && currentDate.toDateString() === this.selectedDate.toDateString()) {
        dayEl.classList.add('selected');
      }
      
      // Check if it's in range (between start and end dates)
      if (this.otherDatePicker && this.selectedDate && this.otherDatePicker.selectedDate) {
        const start = this.selectedDate < this.otherDatePicker.selectedDate ? this.selectedDate : this.otherDatePicker.selectedDate;
        const end = this.selectedDate < this.otherDatePicker.selectedDate ? this.otherDatePicker.selectedDate : this.selectedDate;
        
        if (currentDate > start && currentDate < end) {
          dayEl.classList.add('in-range');
        }
      }
      
      dayEl.addEventListener('click', () => this.selectDate(new Date(year, month, day)));
      daysContainer.appendChild(dayEl);
    }
    
    // Next month's days
    const totalCells = daysContainer.children.length;
    const remainingCells = 42 - totalCells; // 6 rows * 7 days
    for (let day = 1; day <= remainingCells; day++) {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-day other-month';
      dayEl.textContent = day;
      daysContainer.appendChild(dayEl);
    }
    
    this.calendar.appendChild(daysContainer);
    
    // Add footer with Apply button
    const footer = document.createElement('div');
    footer.className = 'calendar-footer';
    const applyBtn = document.createElement('button');
    applyBtn.textContent = 'Apply';
    applyBtn.className = 'calendar-apply-btn';
    applyBtn.onclick = () => this.applySelection();
    footer.appendChild(applyBtn);
    this.calendar.appendChild(footer);
  }

  previousMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() - 1);
    this.renderCalendar();
  }

  nextMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() + 1);
    this.renderCalendar();
  }

  selectDate(date) {
    this.selectedDate = new Date(date);
    this.updateInputDisplay();
    this.renderCalendar(); // Keep calendar open
    
    // Re-render other date picker if it exists to show range
    if (this.otherDatePicker) {
      this.otherDatePicker.renderCalendar();
    }
  }

  updateInputDisplay() {
    this.input.value = this.formatDateToYYYYMMDD(this.selectedDate);
  }

  applySelection() {
    this.closeCalendar();
    // Trigger change event
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  formatDateToYYYYMMDD(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  setValueFromString(dateString) {
    if (dateString) {
      const parts = dateString.split('-');
      if (parts.length === 3) {
        const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        if (!isNaN(date.getTime())) {
          this.selectedDate = new Date(date);
          this.currentDate = new Date(date);
        }
      }
    }
  }
}

class MonthPicker {
  constructor(inputId, buttonId, calendarId) {
    this.input = document.getElementById(inputId);
    this.button = document.getElementById(buttonId);
    this.calendar = document.getElementById(calendarId);
    this.currentYear = new Date().getFullYear();
    this.selectedMonths = new Set(); // Store selected months as "YYYY-MM"
    
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.button.addEventListener('click', () => this.toggleCalendar());
    this.input.addEventListener('click', () => this.toggleCalendar());
    document.addEventListener('click', (e) => this.handleClickOutside(e));
  }

  toggleCalendar() {
    const isOpen = this.calendar.classList.contains('open');
    this.closeAllCalendars();
    if (!isOpen) {
      this.openCalendar();
    }
  }

  openCalendar() {
    this.calendar.classList.add('open');
    this.renderCalendar();
  }

  closeCalendar() {
    this.calendar.classList.remove('open');
  }

  closeAllCalendars() {
    document.querySelectorAll('.date-picker-calendar.open').forEach(cal => {
      cal.classList.remove('open');
    });
  }

  handleClickOutside(e) {
    if (!e.target.closest('.date-picker-wrapper')) {
      this.closeCalendar();
    }
  }

  renderCalendar() {
    // Clear calendar
    this.calendar.innerHTML = '';
    
    // Header with year navigation
    const header = document.createElement('div');
    header.className = 'calendar-header';
    
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '◀';
    prevBtn.onclick = () => this.previousYear();
    
    const title = document.createElement('div');
    title.className = 'calendar-header-title';
    title.textContent = `${this.currentYear}`;
    
    const nextBtn = document.createElement('button');
    nextBtn.textContent = '▶';
    nextBtn.onclick = () => this.nextYear();
    
    header.appendChild(prevBtn);
    header.appendChild(title);
    header.appendChild(nextBtn);
    this.calendar.appendChild(header);
    
    // Months grid
    const monthsContainer = document.createElement('div');
    monthsContainer.className = 'months-grid';
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const today = new Date();
    
    monthNames.forEach((monthName, monthIndex) => {
      const monthEl = document.createElement('div');
      monthEl.className = 'month-cell';
      monthEl.textContent = monthName;
      
      const monthKey = `${this.currentYear}-${String(monthIndex + 1).padStart(2, '0')}`;
      
      // Check if it's today
      if (monthIndex === today.getMonth() && this.currentYear === today.getFullYear()) {
        monthEl.classList.add('today');
      }
      
      // Check if it's selected
      if (this.selectedMonths.has(monthKey)) {
        monthEl.classList.add('selected');
      }
      
      monthEl.addEventListener('click', () => this.toggleMonth(monthIndex, monthKey));
      monthsContainer.appendChild(monthEl);
    });
    
    this.calendar.appendChild(monthsContainer);
    
    // Add footer with Apply button
    const footer = document.createElement('div');
    footer.className = 'calendar-footer';
    const applyBtn = document.createElement('button');
    applyBtn.textContent = 'Apply';
    applyBtn.className = 'calendar-apply-btn';
    applyBtn.onclick = () => this.applySelection();
    footer.appendChild(applyBtn);
    this.calendar.appendChild(footer);
  }

  applySelection() {
    this.closeCalendar();
    // Trigger change event when Apply is clicked
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  previousYear() {
    this.currentYear--;
    this.renderCalendar();
  }

  nextYear() {
    this.currentYear++;
    this.renderCalendar();
  }

  toggleMonth(monthIndex, monthKey) {
    if (this.selectedMonths.has(monthKey)) {
      this.selectedMonths.delete(monthKey);
    } else {
      this.selectedMonths.add(monthKey);
    }
    this.updateDisplayWithoutTrigger();
    this.renderCalendar();
  }

  updateDisplayWithoutTrigger() {
    if (this.selectedMonths.size === 0) {
      this.input.value = '';
    } else {
      const sortedMonths = Array.from(this.selectedMonths).sort();
      this.input.value = sortedMonths.join(', ');
    }
    // Don't trigger change event - wait for Apply button
  }

  updateDisplay() {
    if (this.selectedMonths.size === 0) {
      this.input.value = '';
    } else {
      const sortedMonths = Array.from(this.selectedMonths).sort();
      this.input.value = sortedMonths.join(', ');
    }
    
    // Trigger change event
    this.input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  getSelectedMonths() {
    return Array.from(this.selectedMonths).sort();
  }

  setValueFromString(dateStrings) {
    this.selectedMonths.clear();
    if (Array.isArray(dateStrings)) {
      dateStrings.forEach(str => this.selectedMonths.add(str));
    } else if (dateStrings) {
      this.selectedMonths.add(dateStrings);
    }
    this.updateDisplay();
  }
}

class HealthDataApp {
  constructor() {
    console.log("HealthDataApp constructor called");
    this.currentMetricType = "step_count";
    this.currentView = "daily"; // daily, monthly
    this.chartAggregation = "daily"; // daily, weekly - for monthly view charts
    this.trendLineType = "linear"; // linear, lowess - type of trend line to display
    this.metricTypes = [];
    this.trendChart = null; // Store chart instance for cleanup
    this.startDatePicker = null;
    this.endDatePicker = null;
    this.monthPicker = null;
    this.lastAggregatedDays = null; // Store last aggregated data for re-rendering
    this.lastSelectedMonths = null;
    this.lastChartData = null; // Store last chart data for CSV download
    this.lastChartMetadata = null; // Store metadata like metric type and date range
    this.init();
  }

  /**
   * Format a date object to YYYY-MM-DD string format
   * @param {Date} date - The date to format
   * @returns {string} - Date in YYYY-MM-DD format
   */
  formatDateToYYYYMMDD(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Validate and format date input to YYYY-MM-DD format
   * @param {HTMLElement} inputElement - The date input element
   */
  validateDateInput(inputElement) {
    const value = inputElement.value.trim();
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    
    if (value && !dateRegex.test(value)) {
      // If format is incorrect, show error
      inputElement.classList.add('error');
      console.warn(`Invalid date format: ${value}. Please use YYYY-MM-DD format.`);
      inputElement.focus();
    } else if (value) {
      // Validate that it's an actual valid date
      const date = new Date(value + 'T00:00:00');
      if (isNaN(date.getTime())) {
        inputElement.classList.add('error');
        console.warn(`Invalid date value: ${value}`);
        inputElement.focus();
      } else {
        inputElement.classList.remove('error');
      }
    }
  }

  /**
   * Calculate linear regression for trend line
   * @param {Array<number>} yValues - The y-axis values (data points)
   * @returns {Object} - Object with slope and intercept for trend line equation: y = slope*x + intercept
   */
  calculateLinearRegression(yValues) {
    if (!yValues || yValues.length < 2) {
      return { slope: 0, intercept: 0 };
    }

    const n = yValues.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    // X values are index positions: 0, 1, 2, ..., n-1
    for (let i = 0; i < n; i++) {
      const x = i;
      const y = yValues[i];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }

    // Linear regression formulas
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept };
  }

  /**
   * Generate trend line data points using linear regression
   * @param {Array<number>} yValues - The original data points
   * @param {Object} regression - Regression object with slope and intercept
   * @returns {Array<number>} - Array of trend line values
   */
  generateTrendLine(yValues, regression) {
    if (!yValues || yValues.length === 0) {
      return [];
    }

    const { slope, intercept } = regression;
    return yValues.map((_, index) => slope * index + intercept);
  }

  /**
   * Calculate LOWESS (Locally Weighted Scatterplot Smoothing) trend line
   * @param {Array<number>} yValues - The original data points
   * @param {number} frac - Fraction of data to use in each local regression (default: 0.3)
   * @returns {Array<number>} - Array of LOWESS smoothed values
   */
  calculateLowess(yValues, frac = 0.3) {
    console.log("calculateLowess called with:", {yValues, frac, length: yValues?.length});
    if (!yValues || yValues.length < 2) {
      console.log("Early return - insufficient data");
      return yValues || [];
    }

    // Ensure all values are valid numbers
    const validatedValues = yValues.map(v => {
      const num = Number(v);
      return isNaN(num) ? 0 : num;
    });
    console.log("Validated values:", {original: yValues, validated: validatedValues});

    const n = validatedValues.length;
    const result = new Array(n);

    // Number of points to use in each local regression
    const numPoints = Math.max(3, Math.ceil(n * frac));

    for (let i = 0; i < n; i++) {
      // Create array of distances from current point
      const distances = [];
      for (let j = 0; j < n; j++) {
        distances.push({
          index: j,
          distance: Math.abs(i - j),
          value: validatedValues[j]
        });
      }

      // Sort by distance and take closest points
      distances.sort((a, b) => a.distance - b.distance);
      const neighbors = distances.slice(0, numPoints);

      // Find maximum distance for weight calculation
      const maxDistance = Math.max(...neighbors.map(d => d.distance));

      // Calculate weights using tricube function
      let sumWeights = 0;
      let sumWeightedValues = 0;

      neighbors.forEach(neighbor => {
        // Tricube weight function: (1 - |u|^3)^3 where u is normalized distance
        const u = maxDistance > 0 ? neighbor.distance / maxDistance : 0;
        const weight = Math.pow(1 - Math.pow(u, 3), 3);
        sumWeights += weight;
        sumWeightedValues += weight * neighbor.value;
      });

      // Calculate weighted average
      result[i] = sumWeights > 0 ? sumWeightedValues / sumWeights : validatedValues[i];
    }

    console.log("calculateLowess result:", {resultLength: result.length, firstFive: result.slice(0, 5)});
    return result;
  }

  async init() {
    console.log("Initializing Health Data App...");
    // Register the datalabels plugin for Chart.js
    Chart.register(ChartDataLabels);
    await this.loadMetricTypes();
    this.setupEventListeners();
    await this.loadDailyData();
    await this.loadAndRenderTrendChart();
  }

  setupEventListeners() {
    console.log("Setting up event listeners...");
    // Initialize date pickers
    this.startDatePicker = new DatePicker('startDate', 'startDateBtn', 'startDateCalendar');
    this.endDatePicker = new DatePicker('endDate', 'endDateBtn', 'endDateCalendar');
    this.monthPicker = new MonthPicker('monthYear', 'monthYearBtn', 'monthYearCalendar');
    
    // Link date pickers for range highlighting
    this.startDatePicker.setOtherDatePicker(this.endDatePicker);
    this.endDatePicker.setOtherDatePicker(this.startDatePicker);

    // Metric type selector
    document.getElementById("metricType").addEventListener("change", (e) => {
      this.currentMetricType = e.target.value;
      this.handleViewChange();
    });

    // Date inputs with format validation
    document.getElementById("startDate").addEventListener("change", (e) => {
      this.validateDateInput(e.target);
      this.handleViewChange();
    });
    document.getElementById("endDate").addEventListener("change", (e) => {
      this.validateDateInput(e.target);
      this.handleViewChange();
    });

    // Month/Year inputs
    document.getElementById("monthYear").addEventListener("change", () =>
      this.handleViewChange()
    );

    // View tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        this.currentView = e.target.dataset.view;
        this.handleViewChange();
      });
    });

    // Set default dates
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    // Format dates as YYYY-MM-DD strings
    const startDateStr = this.formatDateToYYYYMMDD(thirtyDaysAgo);
    const endDateStr = this.formatDateToYYYYMMDD(today);
    
    document.getElementById("startDate").value = startDateStr;
    document.getElementById("endDate").value = endDateStr;
    
    // Set date pickers' selected dates
    this.startDatePicker.setValueFromString(startDateStr);
    this.endDatePicker.setValueFromString(endDateStr);
    
    // Set month picker to current and previous month by default
    const currentMonthStr = String(today.getMonth() + 1).padStart(2, '0');
    const currentMonthYearStr = `${today.getFullYear()}-${currentMonthStr}`;
    const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const prevMonthStr = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
    const prevMonthYearStr = `${prevMonthDate.getFullYear()}-${prevMonthStr}`;
    
    this.monthPicker.setValueFromString([prevMonthYearStr, currentMonthYearStr]);

    // Chart view toggle for monthly view - use event delegation on content div
    const content = document.getElementById("content");
    if (content) {
      content.addEventListener("click", (e) => {
        if (e.target.classList.contains("chart-view-btn")) {
          document.querySelectorAll(".chart-view-btn").forEach((b) => b.classList.remove("active"));
          e.target.classList.add("active");
          this.chartAggregation = e.target.dataset.view;
          // Re-render chart with new aggregation
          if (this.lastAggregatedDays && this.lastSelectedMonths) {
            this.renderAggregatedTrendChart(this.lastAggregatedDays, this.lastSelectedMonths);
          }
        }
      });
    };

    // Trend line type selection (Linear vs LOWESS) - use event delegation
    const self = this;
    document.addEventListener("change", (e) => {
      if (e.target.name === "trendLine") {
        self.trendLineType = e.target.value;
        // Re-render current chart with new trend line type
        if (self.currentView === "daily") {
          self.loadAndRenderTrendChart();
        } else if (self.currentView === "monthly") {
          if (self.lastAggregatedDays && self.lastSelectedMonths) {
            self.renderAggregatedTrendChart(self.lastAggregatedDays, self.lastSelectedMonths);
          }
        }
      }
    });

    // Download CSV button - use event delegation since button is created dynamically
    document.addEventListener("click", (e) => {
      console.log("Document click detected on:", e.target.id, e.target.tagName);
      if (e.target.id === "downloadCsvBtn" || e.target.closest("#downloadCsvBtn")) {
        console.log("Download button clicked - calling method");
        self.downloadChartDataAsCSV();
      }
    });
  }

  async loadMetricTypes() {
    try {
      const response = await fetch("/api/metrics/types");
      const data = await response.json();
      this.metricTypes = data.metric_types;

      const select = document.getElementById("metricType");
      select.innerHTML = "";

      const metricLabels = {
        step_count: "📱 Steps",
        stand_time: "⏰ Stand Time",
        stand_hour: "📊 Stand Hours",
        medication: "💊 Medications",
      };

      this.metricTypes.forEach((type) => {
        const option = document.createElement("option");
        option.value = type;
        option.textContent = metricLabels[type] || type;
        select.appendChild(option);
      });

      if (this.metricTypes.length === 0) {
        this.showError("No health data found. Please import data first.");
      }
    } catch (error) {
      console.error("Error loading metric types:", error);
      this.showError("Failed to load available metrics");
    }
  }

  async handleViewChange() {
    if (this.currentView === "daily") {
      await this.loadDailyData();
    } else if (this.currentView === "monthly") {
      await this.loadMonthlyData();
    }
    
    // Always load historical chart data regardless of view
    await this.loadAndRenderTrendChart();
  }

  async loadDailyData() {
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (!startDate || !endDate) {
      this.showError("Please select both start and end dates");
      return;
    }

    this.showLoading();

    try {
      const response = await fetch(
        `/api/metrics/${this.currentMetricType}/range?start_date=${startDate}&end_date=${endDate}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }

      const data = await response.json();
      this.renderDailyView(data);
    } catch (error) {
      console.error("Error loading daily data:", error);
      this.showError("Failed to load data");
    }
  }

  async loadMonthlyData() {
    const selectedMonths = this.monthPicker.getSelectedMonths();

    if (selectedMonths.length === 0) {
      this.showError("Please select at least one month");
      return;
    }

    this.showLoading();

    try {
      // Fetch data for all selected months
      const monthDataPromises = selectedMonths.map(monthStr => {
        const [year, month] = monthStr.split('-');
        return fetch(
          `/api/metrics/${this.currentMetricType}/monthly?year=${year}&month=${month}`
        ).then(res => {
          if (!res.ok) throw new Error(`Failed to fetch data for ${monthStr}`);
          return res.json();
        });
      });

      const allData = await Promise.all(monthDataPromises);
      
      // Combine data from all months for aggregated view
      const aggregatedDays = [];
      allData.forEach((data, index) => {
        if (data.days) {
          data.days.forEach(day => {
            // Add month info to each day
            aggregatedDays.push({
              ...day,
              month: selectedMonths[index]
            });
          });
        }
      });

      // Store for re-rendering when toggling between daily/weekly views
      this.lastAggregatedDays = aggregatedDays;
      this.lastSelectedMonths = selectedMonths;

      this.renderAggregatedMonthlyView(aggregatedDays, selectedMonths);
    } catch (error) {
      console.error("Error loading monthly data:", error);
      this.showError("Failed to load monthly data");
    }
  }

  async loadAndRenderTrendChart() {
    try {
      let url = `/api/metrics/${this.currentMetricType}/historical`;
      
      // Build query parameters based on current view
      const params = new URLSearchParams();
      
      if (this.currentView === "daily") {
        // For daily view, use the selected date range
        const startDate = document.getElementById("startDate").value;
        const endDate = document.getElementById("endDate").value;
        
        if (startDate) {
          params.append("start_date", startDate);
        }
        if (endDate) {
          params.append("end_date", endDate);
        }
      } else if (this.currentView === "monthly") {
        // For monthly view, use the selected month
        const monthYear = new Date(document.getElementById("monthYear").value);
        const year = monthYear.getFullYear();
        const month = monthYear.getMonth() + 1;
        
        // Calculate start and end dates for the month
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);
        
        params.append("start_date", startDate.toISOString().split("T")[0]);
        params.append("end_date", endDate.toISOString().split("T")[0]);
      }
      
      if (params.toString()) {
        url += "?" + params.toString();
      }
      
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch historical data");
      }

      const data = await response.json();
      if (data.data && data.data.length > 0) {
        this.renderTrendChart(data);
      }
    } catch (error) {
      console.error("Error loading trend chart data:", error);
      // Don't show error to user for chart - it's optional
    }
  }

  renderTrendChart(data) {
    const chartData = data.data;
    const metricType = data.metric_type;
    const metricLabel = this.getMetricLabel(metricType);

    // Store chart data for CSV download
    this.lastChartData = chartData;
    this.lastChartMetadata = {
      metricType: metricType,
      metricLabel: metricLabel,
      startDate: data.start_date || null,
      endDate: data.end_date || null
    };

    const chartContainer = document.getElementById("chartContainer");
    const canvas = document.getElementById("trendChart");

    if (!chartData || chartData.length === 0) {
      chartContainer.style.display = "none";
      return;
    }

    chartContainer.style.display = "block";

    // Destroy previous chart if it exists
    if (this.trendChart) {
      this.trendChart.destroy();
    }

    // Prepare chart data
    const labels = chartData.map((d) => d.date);
    const totals = chartData.map((d) => d.total);

    // Calculate trend line based on selected type
    let trendLineData;
    let trendLineLabel;
    let trendLineColor;

    if (this.trendLineType === "lowess") {
      trendLineData = this.calculateLowess(totals);
      trendLineLabel = "Trend Line (LOWESS)";
      trendLineColor = "#5AC8FA";
      console.log("LOWESS trend line data:", {length: trendLineData?.length, totalsLength: totals.length, data: trendLineData});
    } else {
      const regression = this.calculateLinearRegression(totals);
      trendLineData = this.generateTrendLine(totals, regression);
      trendLineLabel = "Trend Line (Linear Regression)";
      trendLineColor = "#FF9500";
    }

    // Determine chart type based on metric
    const isSteps = metricType === "step_count";
    const chartType = isSteps ? "bar" : "line";

    // Create new chart
    const ctx = canvas.getContext("2d");
    this.trendChart = new Chart(ctx, {
      type: chartType,
      data: {
        labels: labels,
        datasets: [
          {
            label: metricLabel,
            data: totals,
            borderColor: "#007AFF",
            backgroundColor: isSteps
              ? "rgba(0, 122, 255, 0.1)"
              : "rgba(0, 122, 255, 0.2)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: "#007AFF",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointHoverRadius: 5,
            borderRadius: isSteps ? 4 : 0,
            type: chartType, // Ensure individual dataset type is correct
          },
          {
            label: trendLineLabel,
            data: trendLineData,
            borderColor: trendLineColor,
            backgroundColor: "transparent",
            borderWidth: 2,
            borderDash: this.trendLineType === "lowess" ? [] : [5, 5],
            fill: false,
            tension: this.trendLineType === "lowess" ? 0.4 : 0,
            pointRadius: 5,
            pointHoverRadius: 7,
            type: "line", // Always line for trend
            pointBackgroundColor: trendLineColor,
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointStyle: "circle",
            datalabels: {
              display: true,
              align: "top",
              anchor: "end",
              color: trendLineColor,
              font: {
                weight: "bold",
                size: 11,
              },
              formatter: function(value, context) {
                const index = context.dataIndex;
                const totalPoints = context.dataset.data.length;
                // Only show labels at start and end
                if (index === 0 || index === totalPoints - 1) {
                  return value.toFixed(1);
                }
                return "";
              },
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        interaction: {
          intersect: false,
          mode: "index",
        },
        plugins: {
          legend: {
            display: true,
            labels: {
              font: {
                size: 12,
                weight: "500",
              },
              color: "#1D1D1D",
              padding: 12,
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            padding: 12,
            titleFont: { size: 13, weight: "bold" },
            bodyFont: { size: 12 },
            borderRadius: 6,
            displayColors: true,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${context.parsed.y.toFixed(
                  0
                )}`;
              },
            },
          },
          datalabels: {
            display: true,
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
              drawBorder: true,
              color: "#D2D2D7",
            },
            ticks: {
              font: {
                size: 11,
              },
              color: "#86868B",
              maxRotation: 45,
              minRotation: 0,
            },
          },
          y: {
            beginAtZero: true,
            grid: {
              color: "#F5F5F7",
              drawBorder: false,
            },
            ticks: {
              font: {
                size: 11,
              },
              color: "#86868B",
            },
          },
        },
      },
    });
  }

  renderDailyView(data) {
    const content = document.getElementById("content");
    const records = data.records || [];

    if (records.length === 0) {
      content.innerHTML = `
        <div id="chartViewToggle" class="chart-view-toggle" style="display: none; margin-bottom: 16px;">
          <button class="chart-view-btn active" data-view="daily">📅 Daily</button>
          <button class="chart-view-btn" data-view="weekly">📊 Weekly</button>
        </div>
        <div id="chartContainer" class="chart-container" style="display: none;">
          <div class="chart-header">
            <div class="chart-title-and-controls">
              <h3>📈 Trend Analysis</h3>
              <div class="trend-line-controls">
                <label>
                  <input type="radio" name="trendLine" value="linear" checked />
                  Linear Regression
                </label>
                <label>
                  <input type="radio" name="trendLine" value="lowess" />
                  LOWESS
                </label>
              </div>
            </div>
            <button id="downloadCsvBtn" class="btn btn-secondary" title="Download chart data as CSV">
              📥 Download CSV
            </button>
          </div>
          <canvas id="trendChart"></canvas>
        </div>
        <div class="empty-state">
          <p>📭 No data found for the selected date range</p>
        </div>
      `;
      return;
    }

    // Calculate summary stats
    const total = records.reduce((sum, r) => sum + (r.value || 0), 0);
    const avg = total / records.length;
    const max = Math.max(...records.map((r) => r.value));
    const min = Math.min(...records.map((r) => r.value));

    const metricLabel = this.getMetricLabel(this.currentMetricType);
    const unit = records[0]?.unit || "";

    let html = `
      <div id="chartViewToggle" class="chart-view-toggle" style="display: none; margin-bottom: 16px;">
        <button class="chart-view-btn active" data-view="daily">📅 Daily</button>
        <button class="chart-view-btn" data-view="weekly">📊 Weekly</button>
      </div>
      <div id="chartContainer" class="chart-container" style="display: none;">
        <div class="chart-header">
          <div class="chart-title-and-controls">
            <h3>📈 Trend Analysis</h3>
            <div class="trend-line-controls">
              <label>
                <input type="radio" name="trendLine" value="linear" checked />
                Linear Regression
              </label>
              <label>
                <input type="radio" name="trendLine" value="lowess" />
                LOWESS
              </label>
            </div>
          </div>
          <button id="downloadCsvBtn" class="btn btn-secondary" title="Download chart data as CSV">
            📥 Download CSV
          </button>
        </div>
        <canvas id="trendChart"></canvas>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <h3>Total</h3>
          <div class="metric-value">${total.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Average</h3>
          <div class="metric-value">${avg.toFixed(1)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Maximum</h3>
          <div class="metric-value">${max.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Minimum</h3>
          <div class="metric-value">${min.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Value</th>
              <th>Unit</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
    `;

    records.forEach((record) => {
      const date = new Date(record.date);
      const dateStr = date.toLocaleString();
      html += `
        <tr>
          <td>${dateStr}</td>
          <td><strong>${record.value}</strong></td>
          <td>${record.unit}</td>
          <td>${record.source}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    content.innerHTML = html;
    this.hideLoading();
  }

  renderMonthlyView(data) {
    const content = document.getElementById("content");
    const days = data.days || [];

    if (days.length === 0) {
      content.innerHTML = `
        <div id="chartContainer" class="chart-container" style="display: none;">
          <div class="chart-header">
            <div class="chart-title-and-controls">
              <h3>📈 Trend Analysis</h3>
              <div class="trend-line-controls">
                <label>
                  <input type="radio" name="trendLine" value="linear" checked />
                  Linear Regression
                </label>
                <label>
                  <input type="radio" name="trendLine" value="lowess" />
                  LOWESS
                </label>
              </div>
            </div>
            <button id="downloadCsvBtn" class="btn btn-secondary" title="Download chart data as CSV">
              📥 Download CSV
            </button>
          </div>
          <canvas id="trendChart"></canvas>
        </div>
        <div class="empty-state">
          <p>📭 No data found for this month</p>
        </div>
      `;
      return;
    }

    // Calculate month stats
    const total = days.reduce((sum, d) => sum + d.total, 0);
    const avg = total / days.length;

    const unit = days[0]?.metric_type === "step_count" ? "steps" : "min";

    let html = `
      <div id="chartContainer" class="chart-container" style="display: none;">
        <div class="chart-header">
          <div class="chart-title-and-controls">
            <h3>📈 Trend Analysis</h3>
            <div class="trend-line-controls">
              <label>
                <input type="radio" name="trendLine" value="linear" checked />
                Linear Regression
              </label>
              <label>
                <input type="radio" name="trendLine" value="lowess" />
                LOWESS
              </label>
            </div>
          </div>
          <button id="downloadCsvBtn" class="btn btn-secondary" title="Download chart data as CSV">
            📥 Download CSV
          </button>
        </div>
        <canvas id="trendChart"></canvas>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <h3>Total for Month</h3>
          <div class="metric-value">${total.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Daily Average</h3>
          <div class="metric-value">${avg.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Days with Data</h3>
          <div class="metric-value">${days.length}</div>
          <div class="metric-unit">days</div>
        </div>
      </div>

      <h3 style="margin-top: 24px; margin-bottom: 16px;">Daily Breakdown</h3>
      <div class="month-grid">
    `;

    days.forEach((day) => {
      const date = new Date(day.date);
      const dayNum = date.getDate();
      html += `
        <div class="day-box">
          <div class="day-box-date">${dayNum}</div>
          <div class="day-box-value">${day.total.toFixed(0)}</div>
          <div class="day-box-unit">${unit}</div>
        </div>
      `;
    });

    html += `
      </div>
    `;

    content.innerHTML = html;
    this.hideLoading();
  }

  renderAggregatedMonthlyView(aggregatedDays, selectedMonths) {
    const content = document.getElementById("content");

    if (aggregatedDays.length === 0) {
      content.innerHTML = `
        <div id="chartViewToggle" class="chart-view-toggle" style="display: none; margin-bottom: 16px;">
          <button class="chart-view-btn active" data-view="daily">📅 Daily</button>
          <button class="chart-view-btn" data-view="weekly">📊 Weekly</button>
        </div>
        <div id="chartContainer" class="chart-container" style="display: none;">
          <div class="chart-header">
            <div class="chart-title-and-controls">
              <h3>📈 Trend Analysis</h3>
              <div class="trend-line-controls">
                <label>
                  <input type="radio" name="trendLine" value="linear" checked />
                  Linear Regression
                </label>
                <label>
                  <input type="radio" name="trendLine" value="lowess" />
                  LOWESS
                </label>
              </div>
            </div>
            <button id="downloadCsvBtn" class="btn btn-secondary" title="Download chart data as CSV">
              📥 Download CSV
            </button>
          </div>
          <canvas id="trendChart"></canvas>
        </div>
        <div class="empty-state">
          <p>📭 No data found for selected months</p>
        </div>
      `;
      return;
    }

    // Calculate aggregated stats
    const total = aggregatedDays.reduce((sum, d) => sum + d.total, 0);
    const avg = total / aggregatedDays.length;
    const max = Math.max(...aggregatedDays.map(d => d.total));
    const min = Math.min(...aggregatedDays.map(d => d.total));

    // Group by month for display
    const monthGroups = {};
    selectedMonths.forEach(month => {
      monthGroups[month] = aggregatedDays.filter(d => d.month === month);
    });

    const unit = aggregatedDays[0]?.metric_type === "step_count" ? "steps" : "min";
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    let html = `
      <div id="chartViewToggle" class="chart-view-toggle" style="display: flex; margin-bottom: 16px;">
        <button class="chart-view-btn active" data-view="daily">📅 Daily</button>
        <button class="chart-view-btn" data-view="weekly">📊 Weekly</button>
      </div>
      <div id="chartContainer" class="chart-container" style="display: none;">
        <div class="chart-header">
          <div class="chart-title-and-controls">
            <h3>📈 Trend Analysis</h3>
            <div class="trend-line-controls">
              <label>
                <input type="radio" name="trendLine" value="linear" checked />
                Linear Regression
              </label>
              <label>
                <input type="radio" name="trendLine" value="lowess" />
                LOWESS
              </label>
            </div>
          </div>
          <button id="downloadCsvBtn" class="btn btn-secondary" title="Download chart data as CSV">
            📥 Download CSV
          </button>
        </div>
        <canvas id="trendChart"></canvas>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <h3>Total for Period</h3>
          <div class="metric-value">${total.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Daily Average</h3>
          <div class="metric-value">${avg.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Maximum</h3>
          <div class="metric-value">${max.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Minimum</h3>
          <div class="metric-value">${min.toFixed(0)}</div>
          <div class="metric-unit">${unit}</div>
        </div>
        <div class="metric-card">
          <h3>Days with Data</h3>
          <div class="metric-value">${aggregatedDays.length}</div>
          <div class="metric-unit">days</div>
        </div>
        <div class="metric-card">
          <h3>Months Selected</h3>
          <div class="metric-value">${selectedMonths.length}</div>
          <div class="metric-unit">months</div>
        </div>
      </div>
    `;

    // Add monthly breakdowns
    selectedMonths.forEach(monthStr => {
      const [year, month] = monthStr.split('-');
      const monthIndex = parseInt(month) - 1;
      const monthName = monthNames[monthIndex];
      const monthDays = monthGroups[monthStr];
      const monthTotal = monthDays.reduce((sum, d) => sum + d.total, 0);
      const monthAvg = monthTotal / monthDays.length;

      html += `
        <div style="margin-top: 24px; padding: 16px; background: var(--gray-bg); border-radius: 12px;">
          <h3 style="margin-bottom: 16px;">${monthName} ${year}</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
            <div class="metric-card">
              <h3>Month Total</h3>
              <div class="metric-value">${monthTotal.toFixed(0)}</div>
              <div class="metric-unit">${unit}</div>
            </div>
            <div class="metric-card">
              <h3>Daily Avg</h3>
              <div class="metric-value">${monthAvg.toFixed(0)}</div>
              <div class="metric-unit">${unit}</div>
            </div>
          </div>
          <div class="month-grid">
      `;

      monthDays.forEach((day) => {
        const date = new Date(day.date);
        const dayNum = date.getDate();
        html += `
          <div class="day-box">
            <div class="day-box-date">${dayNum}</div>
            <div class="day-box-value">${day.total.toFixed(0)}</div>
            <div class="day-box-unit">${unit}</div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    });

    content.innerHTML = html;
    this.hideLoading();

    // Render trend chart after DOM is updated
    this.renderAggregatedTrendChart(aggregatedDays, selectedMonths);
  }

  aggregateDataByWeek(aggregatedDays) {
    if (!aggregatedDays || aggregatedDays.length === 0) {
      return [];
    }

    // Sort by date
    const sortedDays = [...aggregatedDays].sort((a, b) => new Date(a.date) - new Date(b.date));

    const weekGroups = {};
    
    sortedDays.forEach(day => {
      const date = new Date(day.date);
      // Get the Monday of the week
      const dayOfWeek = date.getDay();
      const diff = date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      const monday = new Date(date.setDate(diff));
      const weekKey = this.formatDateToYYYYMMDD(monday);
      
      if (!weekGroups[weekKey]) {
        weekGroups[weekKey] = [];
      }
      weekGroups[weekKey].push(day);
    });

    // Aggregate each week
    const weekData = Object.entries(weekGroups).map(([weekStart, days]) => {
      const total = days.reduce((sum, d) => sum + d.total, 0);
      const avg = total / days.length;
      return {
        date: weekStart,
        total: avg, // Use average for weekly view
        week_start: weekStart,
        week_end: this.formatDateToYYYYMMDD(new Date(new Date(weekStart).getTime() + 6 * 24 * 60 * 60 * 1000)),
        days_in_week: days.length,
        original_total: total,
      };
    });

    return weekData;
  }

  renderAggregatedTrendChart(aggregatedDays, selectedMonths) {
    const chartContainer = document.getElementById("chartContainer");
    const canvas = document.getElementById("trendChart");

    if (!aggregatedDays || aggregatedDays.length < 2) {
      chartContainer.style.display = "none";
      return;
    }

    chartContainer.style.display = "block";

    // Destroy previous chart if it exists
    if (this.trendChart) {
      this.trendChart.destroy();
    }

    // Determine data based on aggregation mode
    let dataToDisplay;
    if (this.chartAggregation === "weekly") {
      dataToDisplay = this.aggregateDataByWeek(aggregatedDays);
    } else {
      dataToDisplay = [...aggregatedDays].sort((a, b) => new Date(a.date) - new Date(b.date));
    }

    if (dataToDisplay.length < 2) {
      chartContainer.style.display = "none";
      return;
    }

    // Prepare chart data
    const labels = dataToDisplay.map(d => {
      const date = new Date(d.date);
      if (this.chartAggregation === "weekly") {
        const endDate = new Date(d.week_end);
        return `Week ${date.getMonth() + 1}/${date.getDate()} - ${endDate.getMonth() + 1}/${endDate.getDate()}`;
      }
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });
    const totals = dataToDisplay.map(d => d.total);

    // Calculate trend line based on selected type
    let trendLineData;
    let trendLineLabel;
    let trendLineColor;

    if (this.trendLineType === "lowess") {
      trendLineData = this.calculateLowess(totals);
      trendLineLabel = "Trend Line (LOWESS)";
      trendLineColor = "#5AC8FA";
    } else {
      const regression = this.calculateLinearRegression(totals);
      trendLineData = this.generateTrendLine(totals, regression);
      trendLineLabel = "Trend Line (Linear Regression)";
      trendLineColor = "#FF9500";
    }

    // Determine chart type based on metric
    const isSteps = this.currentMetricType === "step_count";
    const chartType = isSteps ? "bar" : "line";
    const metricLabel = this.getMetricLabel(this.currentMetricType);
    const aggregationLabel = this.chartAggregation === "weekly" ? " (Weekly Avg)" : "";

    // Create new chart
    const ctx = canvas.getContext("2d");
    this.trendChart = new Chart(ctx, {
      type: chartType,
      data: {
        labels: labels,
        datasets: [
          {
            label: metricLabel + aggregationLabel,
            data: totals,
            borderColor: "#007AFF",
            backgroundColor: isSteps
              ? "rgba(0, 122, 255, 0.1)"
              : "rgba(0, 122, 255, 0.2)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: "#007AFF",
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointHoverRadius: 5,
            borderRadius: isSteps ? 4 : 0,
            type: chartType,
          },
          {
            label: trendLineLabel,
            data: trendLineData,
            borderColor: trendLineColor,
            backgroundColor: "transparent",
            borderWidth: 2,
            borderDash: this.trendLineType === "lowess" ? [] : [5, 5],
            fill: false,
            tension: this.trendLineType === "lowess" ? 0.4 : 0,
            pointRadius: 5,
            pointHoverRadius: 7,
            type: "line",
            pointBackgroundColor: trendLineColor,
            pointBorderColor: "#fff",
            pointBorderWidth: 2,
            pointStyle: "circle",
            datalabels: {
              display: true,
              align: "top",
              anchor: "end",
              color: trendLineColor,
              font: {
                weight: "bold",
                size: 11,
              },
              formatter: function(value, context) {
                const index = context.dataIndex;
                const totalPoints = context.dataset.data.length;
                // Only show labels at start and end
                if (index === 0 || index === totalPoints - 1) {
                  return value.toFixed(1);
                }
                return "";
              },
            },
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        interaction: {
          intersect: false,
          mode: "index",
        },
        plugins: {
          legend: {
            display: true,
            labels: {
              font: {
                size: 12,
                weight: "500",
              },
              color: "#1D1D1D",
              padding: 12,
              usePointStyle: true,
            },
          },
          tooltip: {
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            padding: 12,
            titleFont: { size: 13, weight: "bold" },
            bodyFont: { size: 12 },
            borderRadius: 6,
            displayColors: true,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${context.parsed.y.toFixed(0)}`;
              },
            },
          },
          datalabels: {
            display: true,
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
              drawBorder: true,
              color: "#D2D2D7",
            },
            ticks: {
              font: {
                size: 11,
              },
              color: "#86868B",
              maxRotation: 45,
              minRotation: 0,
            },
          },
          y: {
            beginAtZero: true,
            grid: {
              color: "#F5F5F7",
              drawBorder: false,
            },
            ticks: {
              font: {
                size: 11,
              },
              color: "#86868B",
            },
          },
        },
      },
    });
  }

  getMetricLabel(type) {
    const labels = {
      step_count: "Steps",
      stand_time: "Stand Time",
      stand_hour: "Stand Hours",
      medication: "Medications",
    };
    return labels[type] || type;
  }

  showLoading() {
    const content = document.getElementById("content");
    content.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <span>Loading data...</span>
      </div>
    `;
  }

  hideLoading() {
    // Already handled by rendering functions
  }

  downloadChartDataAsCSV() {
    console.log("Download button clicked");
    console.log("lastChartData:", this.lastChartData);
    console.log("lastChartMetadata:", this.lastChartMetadata);
    
    if (!this.lastChartData || this.lastChartData.length === 0) {
      alert("No chart data available to download");
      return;
    }

    const metadata = this.lastChartMetadata;
    const metricLabel = metadata.metricLabel;
    
    // Prepare CSV content
    let csvContent = "Date,Value\n";
    
    this.lastChartData.forEach(row => {
      const date = row.date;
      const value = row.total;
      csvContent += `${date},${value}\n`;
    });

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    // Generate filename with metric and date range
    let filename = `health-data-${metricLabel.toLowerCase().replace(/\s+/g, '-')}`;
    if (metadata.startDate && metadata.endDate) {
      filename += `-${metadata.startDate}-to-${metadata.endDate}`;
    }
    filename += `.csv`;
    
    console.log("Generated filename:", filename);
    console.log("CSV content length:", csvContent.length);
    
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log("Download triggered");
  }

  showError(message) {
    const alert = document.getElementById("errorAlert");
    alert.textContent = message;
    alert.classList.add("show");
    setTimeout(() => alert.classList.remove("show"), 5000);
  }
}

/**
 * Import Handler for Apple Health Export Files
 */
class HealthDataImporter {
  constructor() {
    this.fileInput = document.getElementById("importFile");
    this.uploadBtn = document.getElementById("importBtn");
    this.progressContainer = document.getElementById("importProgress");
    this.progressBar = document.getElementById("progressFill");
    this.progressText = document.getElementById("progressText");
    this.statusContainer = document.getElementById("importStatus");
    this.setupEventListeners();
  }

  setupEventListeners() {
    if (this.uploadBtn) {
      this.uploadBtn.addEventListener("click", () => this.fileInput.click());
    }
    if (this.fileInput) {
      this.fileInput.addEventListener("change", (e) => this.handleFileSelect(e));
    }
  }

  handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith(".xml")) {
      this.showStatus("Please select an Apple Health export.xml file", "error");
      return;
    }

    this.uploadFile(file);
  }

  uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    // Show progress container
    this.progressContainer.style.display = "flex";
    this.progressBar.style.width = "10%";
    this.progressText.textContent = "Starting upload...";
    this.statusContainer.textContent = "";
    this.statusContainer.className = "import-status";

    // Make request with progress tracking
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        const percentComplete = Math.round((e.loaded / e.total) * 50) + 10;
        this.progressBar.style.width = percentComplete + "%";
        this.progressText.textContent = `Uploading... ${Math.round(
          (e.loaded / e.total) * 100
        )}%`;
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status === 200) {
        const response = JSON.parse(xhr.responseText);
        this.progressBar.style.width = "100%";
        this.progressText.textContent = "Processing complete!";
        this.showStatus(response.message, "success");
        this.fileInput.value = ""; // Reset file input
        // Reset progress after success display
        setTimeout(() => {
          this.progressContainer.style.display = "none";
          this.progressBar.style.width = "0%";
        }, 3000);
      } else {
        const error = JSON.parse(xhr.responseText);
        this.progressBar.style.width = "0%";
        this.progressText.textContent = "Upload failed";
        this.showStatus(error.error || "Upload failed", "error");
      }
    });

    xhr.addEventListener("error", () => {
      this.progressBar.style.width = "0%";
      this.progressText.textContent = "Upload error";
      this.showStatus("Network error during upload", "error");
    });

    xhr.open("POST", "/api/import");
    xhr.send(formData);
  }

  showStatus(message, type) {
    this.statusContainer.textContent = message;
    this.statusContainer.className = `import-status ${type}`;
    if (type === "success") {
      setTimeout(() => {
        this.statusContainer.className = "import-status";
        this.statusContainer.textContent = "";
      }, 5000);
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new HealthDataApp();
  new HealthDataImporter();
});
