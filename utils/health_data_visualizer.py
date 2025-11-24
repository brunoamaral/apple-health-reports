#!/usr/bin/env python3
"""
Health Data Visualizer
A GUI application to analyze and visualize health metrics before/after medication
Compatible with macOS, Windows, and Linux
"""

import os
import sys
import pandas as pd
import numpy as np
from datetime import datetime
import seaborn as sns
from pathlib import Path
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt

# Try to import tkinter components, but make them optional
try:
	import tkinter as tk
	from tkinter import filedialog, messagebox, ttk
	from tkinter import scrolledtext
	from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg, NavigationToolbar2Tk
	HAS_TKINTER = True
except ImportError:
	HAS_TKINTER = False

if HAS_TKINTER:
	class HealthDataVisualizer:
		def __init__(self, root):
			self.root = root
			self.root.title("Health Data Visualizer")
			self.root.geometry("900x700")
			
			# Configure style for macOS
			self.root.configure(bg='#f0f0f0')
			style = ttk.Style()
			style.theme_use('aqua' if sys.platform == 'darwin' else 'default')
			
			# Variables
			self.steps_file = None
			self.stand_hours_file = None
			self.stand_time_file = None
			self.medication_date = tk.StringVar(value="2025-10-11")
			
			# Create GUI
			self.create_widgets()
			
		def create_widgets(self):
			# Main container
			main_frame = ttk.Frame(self.root, padding="10")
			main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))
			
			# Title
			title_label = ttk.Label(main_frame, text="Health Metrics Analysis Tool", 
									font=('Helvetica', 18, 'bold'))
			title_label.grid(row=0, column=0, columnspan=3, pady=10)
			
			# File selection section
			file_frame = ttk.LabelFrame(main_frame, text="Data Files", padding="10")
			file_frame.grid(row=1, column=0, columnspan=3, sticky=(tk.W, tk.E), pady=10)
			
			# Steps file
			ttk.Label(file_frame, text="Steps CSV:").grid(row=0, column=0, sticky=tk.W, pady=5)
			self.steps_label = ttk.Label(file_frame, text="No file selected", foreground="gray")
			self.steps_label.grid(row=0, column=1, sticky=tk.W, padx=10)
			ttk.Button(file_frame, text="Select", 
					  command=lambda: self.select_file('steps')).grid(row=0, column=2)
			
			# Stand hours file
			ttk.Label(file_frame, text="Stand Hours CSV:").grid(row=1, column=0, sticky=tk.W, pady=5)
			self.hours_label = ttk.Label(file_frame, text="No file selected", foreground="gray")
			self.hours_label.grid(row=1, column=1, sticky=tk.W, padx=10)
			ttk.Button(file_frame, text="Select", 
					  command=lambda: self.select_file('hours')).grid(row=1, column=2)
			
			# Stand time file
			ttk.Label(file_frame, text="Stand Time CSV:").grid(row=2, column=0, sticky=tk.W, pady=5)
			self.time_label = ttk.Label(file_frame, text="No file selected", foreground="gray")
			self.time_label.grid(row=2, column=1, sticky=tk.W, padx=10)
			ttk.Button(file_frame, text="Select", 
					  command=lambda: self.select_file('time')).grid(row=2, column=2)
			
			# Folder selection option
			ttk.Separator(file_frame, orient='horizontal').grid(row=3, column=0, columnspan=3, 
														   sticky=(tk.W, tk.E), pady=10)
			ttk.Button(file_frame, text="Or Select Folder with All Files", 
					  command=self.select_folder).grid(row=4, column=0, columnspan=3, pady=5)
			
			# Settings section
			settings_frame = ttk.LabelFrame(main_frame, text="Settings", padding="10")
			settings_frame.grid(row=2, column=0, columnspan=3, sticky=(tk.W, tk.E), pady=10)
			
			ttk.Label(settings_frame, text="Medication Start Date (YYYY-MM-DD):").grid(row=0, column=0, 
																					  sticky=tk.W, pady=5)
			date_entry = ttk.Entry(settings_frame, textvariable=self.medication_date, width=15)
			date_entry.grid(row=0, column=1, padx=10)
			
			# Action buttons
			button_frame = ttk.Frame(main_frame)
			button_frame.grid(row=3, column=0, columnspan=3, pady=20)
			
			ttk.Button(button_frame, text="Analyze Data", 
					  command=self.analyze_data, 
					  style='Accent.TButton' if sys.platform == 'darwin' else 'TButton').grid(row=0, column=0, padx=5)
			ttk.Button(button_frame, text="Generate Charts", 
					  command=self.generate_charts).grid(row=0, column=1, padx=5)
			ttk.Button(button_frame, text="Save Report", 
					  command=self.save_report).grid(row=0, column=2, padx=5)
			
			# Results section
			results_frame = ttk.LabelFrame(main_frame, text="Analysis Results", padding="10")
			results_frame.grid(row=4, column=0, columnspan=3, sticky=(tk.W, tk.E, tk.N, tk.S), pady=10)
			
			# Text widget for results
			self.results_text = scrolledtext.ScrolledText(results_frame, height=15, width=80, 
														  wrap=tk.WORD, font=('Courier', 11))
			self.results_text.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))
			
			# Configure grid weights
			self.root.columnconfigure(0, weight=1)
			self.root.rowconfigure(0, weight=1)
			main_frame.columnconfigure(1, weight=1)
			main_frame.rowconfigure(4, weight=1)
			results_frame.columnconfigure(0, weight=1)
			results_frame.rowconfigure(0, weight=1)
			
			# Status bar
			self.status_bar = ttk.Label(self.root, text="Ready", relief=tk.SUNKEN, anchor=tk.W)
			self.status_bar.grid(row=1, column=0, sticky=(tk.W, tk.E))
			
		def select_file(self, file_type):
			file_path = filedialog.askopenfilename(
				title=f"Select {file_type} CSV file",
				filetypes=[("CSV files", "*.csv"), ("All files", "*.*")]
			)
			
			if file_path:
				if file_type == 'steps':
					self.steps_file = file_path
					self.steps_label.config(text=os.path.basename(file_path), foreground="black")
				elif file_type == 'hours':
					self.stand_hours_file = file_path
					self.hours_label.config(text=os.path.basename(file_path), foreground="black")
				elif file_type == 'time':
					self.stand_time_file = file_path
					self.time_label.config(text=os.path.basename(file_path), foreground="black")
				
				self.status_bar.config(text=f"Selected {file_type} file: {os.path.basename(file_path)}")
		
		def select_folder(self):
			folder_path = filedialog.askdirectory(title="Select folder containing CSV files")
			
			if folder_path:
				# Look for CSV files in the folder
				csv_files = list(Path(folder_path).glob("*.csv"))
				
				if not csv_files:
					messagebox.showwarning("No CSV Files", "No CSV files found in the selected folder.")
					return
				
				# Try to identify files by name
				for file_path in csv_files:
					file_name = file_path.name.lower()
					if 'step' in file_name:
						self.steps_file = str(file_path)
						self.steps_label.config(text=file_path.name, foreground="black")
					elif 'hour' in file_name:
						self.stand_hours_file = str(file_path)
						self.hours_label.config(text=file_path.name, foreground="black")
					elif 'time' in file_name and 'hour' not in file_name:
						self.stand_time_file = str(file_path)
						self.time_label.config(text=file_path.name, foreground="black")
				
				self.status_bar.config(text=f"Loaded files from {os.path.basename(folder_path)}")
		
		def validate_files(self):
			if not all([self.steps_file, self.stand_hours_file, self.stand_time_file]):
				messagebox.showerror("Missing Files", "Please select all three CSV files before analyzing.")
				return False
			return True
		
		def analyze_data(self):
			if not self.validate_files():
				return
			
			try:
				# Clear previous results
				self.results_text.delete(1.0, tk.END)
				self.status_bar.config(text="Analyzing data...")
				self.root.update()
				
				# Load the data
				steps_df = pd.read_csv(self.steps_file)
				stand_hours_df = pd.read_csv(self.stand_hours_file)
				stand_time_df = pd.read_csv(self.stand_time_file)
				
				# Convert date columns
				for df in [steps_df, stand_hours_df, stand_time_df]:
					df['Date'] = pd.to_datetime(df['Date'])
				
				# Parse medication date
				medication_start = datetime.strptime(self.medication_date.get(), '%Y-%m-%d')
				
				# Split data into before and after medication
				def split_by_medication(df):
					before = df[df['Date'] < medication_start]
					after = df[df['Date'] >= medication_start]
					return before, after
				
				# Analyze and display results
				results = []
				results.append("=" * 60)
				results.append("HEALTH METRICS ANALYSIS RESULTS")
				results.append("=" * 60)
				results.append(f"Medication Start Date: {medication_start.strftime('%B %d, %Y')}\n")
				
				# Steps analysis
				steps_before, steps_after = split_by_medication(steps_df)
				results.append("DAILY STEPS")
				results.append("-" * 40)
				results.append(f"Before medication:")
				results.append(f"  Average: {steps_before['Value'].mean():.0f} steps/day")
				results.append(f"  Median: {steps_before['Value'].median():.0f} steps/day")
				results.append(f"  Range: {steps_before['Value'].min():.0f} - {steps_before['Value'].max():.0f}")
				results.append(f"\nAfter medication:")
				results.append(f"  Average: {steps_after['Value'].mean():.0f} steps/day")
				results.append(f"  Median: {steps_after['Value'].median():.0f} steps/day")
				results.append(f"  Range: {steps_after['Value'].min():.0f} - {steps_after['Value'].max():.0f}")
				change_steps = ((steps_after['Value'].mean() - steps_before['Value'].mean()) / 
							   steps_before['Value'].mean() * 100)
				results.append(f"\n  CHANGE: {change_steps:+.1f}%\n")
				
				# Stand hours analysis
				hours_before, hours_after = split_by_medication(stand_hours_df)
				results.append("STAND HOURS")
				results.append("-" * 40)
				results.append(f"Before medication:")
				results.append(f"  Average: {hours_before['Value'].mean():.1f} hours/day")
				results.append(f"  Days meeting 12-hour goal: {(hours_before['Value'] >= 12).sum()} " +
							  f"({(hours_before['Value'] >= 12).sum()/len(hours_before)*100:.1f}%)")
				results.append(f"\nAfter medication:")
				results.append(f"  Average: {hours_after['Value'].mean():.1f} hours/day")
				results.append(f"  Days meeting 12-hour goal: {(hours_after['Value'] >= 12).sum()} " +
							  f"({(hours_after['Value'] >= 12).sum()/len(hours_after)*100:.1f}%)")
				change_hours = ((hours_after['Value'].mean() - hours_before['Value'].mean()) / 
							   hours_before['Value'].mean() * 100)
				results.append(f"\n  CHANGE: {change_hours:+.1f}%\n")
				
				# Stand time analysis
				time_before, time_after = split_by_medication(stand_time_df)
				results.append("STAND TIME")
				results.append("-" * 40)
				results.append(f"Before medication:")
				results.append(f"  Average: {time_before['Value'].mean():.0f} minutes/day")
				results.append(f"  Total hours: {time_before['Value'].mean()/60:.1f} hours/day")
				results.append(f"\nAfter medication:")
				results.append(f"  Average: {time_after['Value'].mean():.0f} minutes/day")
				results.append(f"  Total hours: {time_after['Value'].mean()/60:.1f} hours/day")
				change_time = ((time_after['Value'].mean() - time_before['Value'].mean()) / 
							  time_before['Value'].mean() * 100)
				results.append(f"\n  CHANGE: {change_time:+.1f}%\n")
				
				# Activity classification
				results.append("ACTIVITY PATTERNS")
				results.append("-" * 40)
				results.append(f"Sedentary days (<1000 steps):")
				results.append(f"  Before: {(steps_before['Value'] < 1000).sum()} days " +
							  f"({(steps_before['Value'] < 1000).sum()/len(steps_before)*100:.1f}%)")
				results.append(f"  After: {(steps_after['Value'] < 1000).sum()} days " +
							  f"({(steps_after['Value'] < 1000).sum()/len(steps_after)*100:.1f}%)")
				
				# Display results
				self.results_text.insert(tk.END, '\n'.join(results))
				
				# Store data for chart generation
				self.steps_df = steps_df
				self.stand_hours_df = stand_hours_df
				self.stand_time_df = stand_time_df
				self.medication_start = medication_start
				
				self.status_bar.config(text="Analysis complete!")
				
			except Exception as e:
				messagebox.showerror("Error", f"Error analyzing data: {str(e)}")
				self.status_bar.config(text="Error occurred")
		
		def generate_charts(self):
			if not self.validate_files():
				return
			
			if not hasattr(self, 'steps_df'):
				messagebox.showinfo("Info", "Please analyze the data first.")
				return
			
			try:
				self.status_bar.config(text="Generating charts...")
				self.root.update()
				
				# Set style and improve rendering quality
				plt.style.use('seaborn-v0_8-darkgrid')
				sns.set_palette("husl")
				
				# Enable better font rendering
				import matplotlib as mpl
				mpl.rcParams['text.antialiased'] = True
				mpl.rcParams['figure.facecolor'] = 'white'
				mpl.rcParams['axes.facecolor'] = '#f7f7f7'
				mpl.rcParams['font.size'] = 10
				
				# Create new window for charts
				chart_window = tk.Toplevel(self.root)
				chart_window.title("Health Metrics Charts")
				chart_window.geometry("1400x900")
				
				# Create notebook for tabs
				notebook = ttk.Notebook(chart_window)
				notebook.pack(fill='both', expand=True)
				
				# Tab 1: Timeline Chart
				tab1 = ttk.Frame(notebook)
				notebook.add(tab1, text="Timeline")
				
				fig1, axes1 = plt.subplots(3, 1, figsize=(13, 10), dpi=100)
				
				# Plot steps
				ax1 = axes1[0]
				ax1.plot(self.steps_df['Date'], self.steps_df['Value'], 
						marker='o', markersize=4, linewidth=1.5, alpha=0.7)
				ax1.axvline(x=self.medication_start, color='red', linestyle='--', 
						   linewidth=2, label='Medication Start')
				ax1.axhline(y=self.steps_df[self.steps_df['Date'] < self.medication_start]['Value'].mean(), 
						   color='blue', linestyle=':', alpha=0.5, label='Pre-medication avg')
				ax1.axhline(y=self.steps_df[self.steps_df['Date'] >= self.medication_start]['Value'].mean(), 
						   color='green', linestyle=':', alpha=0.5, label='Post-medication avg')
				ax1.set_ylabel('Steps per Day', fontsize=11, fontweight='bold')
				ax1.set_title('Daily Steps: Before vs After Medication', fontsize=13, fontweight='bold')
				ax1.legend(loc='upper left')
				ax1.grid(True, alpha=0.3)
				
				# Plot stand hours
				ax2 = axes1[1]
				ax2.plot(self.stand_hours_df['Date'], self.stand_hours_df['Value'], 
						marker='s', markersize=4, linewidth=1.5, alpha=0.7, color='orange')
				ax2.axvline(x=self.medication_start, color='red', linestyle='--', linewidth=2)
				ax2.axhline(y=12, color='purple', linestyle='-', alpha=0.3, label='12-hour goal')
				ax2.axhline(y=self.stand_hours_df[self.stand_hours_df['Date'] < self.medication_start]['Value'].mean(), 
						   color='blue', linestyle=':', alpha=0.5)
				ax2.axhline(y=self.stand_hours_df[self.stand_hours_df['Date'] >= self.medication_start]['Value'].mean(), 
						   color='green', linestyle=':', alpha=0.5)
				ax2.set_ylabel('Stand Hours per Day', fontsize=11, fontweight='bold')
				ax2.set_title('Stand Hours: Before vs After Medication', fontsize=13, fontweight='bold')
				ax2.legend(loc='upper left')
				ax2.grid(True, alpha=0.3)
				
				# Plot stand time
				ax3 = axes1[2]
				ax3.plot(self.stand_time_df['Date'], self.stand_time_df['Value'], 
						marker='^', markersize=4, linewidth=1.5, alpha=0.7, color='green')
				ax3.axvline(x=self.medication_start, color='red', linestyle='--', linewidth=2)
				ax3.axhline(y=self.stand_time_df[self.stand_time_df['Date'] < self.medication_start]['Value'].mean(), 
						   color='blue', linestyle=':', alpha=0.5)
				ax3.axhline(y=self.stand_time_df[self.stand_time_df['Date'] >= self.medication_start]['Value'].mean(), 
						   color='green', linestyle=':', alpha=0.5)
				ax3.set_ylabel('Stand Time (minutes/day)', fontsize=11, fontweight='bold')
				ax3.set_xlabel('Date', fontsize=11, fontweight='bold')
				ax3.set_title('Stand Time: Before vs After Medication', fontsize=13, fontweight='bold')
				ax3.grid(True, alpha=0.3)
				
				for ax in axes1:
					ax.tick_params(axis='x', rotation=45)
				
				plt.tight_layout()
				
				canvas1 = FigureCanvasTkAgg(fig1, master=tab1)
				canvas1.draw()
				canvas1.get_tk_widget().pack(fill='both', expand=True)
				
				toolbar1 = NavigationToolbar2Tk(canvas1, tab1)
				toolbar1.update()
				
				# Tab 2: Rolling Average
				tab2 = ttk.Frame(notebook)
				notebook.add(tab2, text="7-Day Rolling Average")
				
				fig2, axes2 = plt.subplots(3, 1, figsize=(13, 10), dpi=100)
				window = 7
				
				# Calculate rolling averages
				steps_rolling = self.steps_df.set_index('Date')['Value'].rolling(window=window, center=True).mean()
				hours_rolling = self.stand_hours_df.set_index('Date')['Value'].rolling(window=window, center=True).mean()
				time_rolling = self.stand_time_df.set_index('Date')['Value'].rolling(window=window, center=True).mean()
				
				# Plot rolling averages
				ax1 = axes2[0]
				ax1.plot(self.steps_df['Date'], self.steps_df['Value'], 
						marker='o', markersize=2, linewidth=0.5, alpha=0.3, label='Daily values')
				ax1.plot(steps_rolling.index, steps_rolling.values, 
						linewidth=2.5, label='7-day rolling avg', color='navy')
				ax1.axvline(x=self.medication_start, color='red', linestyle='--', 
						   linewidth=2, label='Medication Start')
				ax1.set_ylabel('Steps per Day', fontsize=11, fontweight='bold')
				ax1.set_title('Daily Steps with 7-Day Rolling Average', fontsize=13, fontweight='bold')
				ax1.legend(loc='upper left')
				ax1.grid(True, alpha=0.3)
				
				ax2 = axes2[1]
				ax2.plot(self.stand_hours_df['Date'], self.stand_hours_df['Value'], 
						marker='s', markersize=2, linewidth=0.5, alpha=0.3, label='Daily values', color='orange')
				ax2.plot(hours_rolling.index, hours_rolling.values, 
						linewidth=2.5, label='7-day rolling avg', color='darkorange')
				ax2.axvline(x=self.medication_start, color='red', linestyle='--', linewidth=2)
				ax2.axhline(y=12, color='purple', linestyle='-', alpha=0.3, label='12-hour goal')
				ax2.set_ylabel('Stand Hours per Day', fontsize=11, fontweight='bold')
				ax2.set_title('Stand Hours with 7-Day Rolling Average', fontsize=13, fontweight='bold')
				ax2.legend(loc='upper left')
				ax2.grid(True, alpha=0.3)
				
				ax3 = axes2[2]
				ax3.plot(self.stand_time_df['Date'], self.stand_time_df['Value'], 
						marker='^', markersize=2, linewidth=0.5, alpha=0.3, label='Daily values', color='green')
				ax3.plot(time_rolling.index, time_rolling.values, 
						linewidth=2.5, label='7-day rolling avg', color='darkgreen')
				ax3.axvline(x=self.medication_start, color='red', linestyle='--', linewidth=2)
				ax3.set_ylabel('Stand Time (minutes/day)', fontsize=11, fontweight='bold')
				ax3.set_xlabel('Date', fontsize=11, fontweight='bold')
				ax3.set_title('Stand Time with 7-Day Rolling Average', fontsize=13, fontweight='bold')
				ax3.legend(loc='upper left')
				ax3.grid(True, alpha=0.3)
				
				for ax in axes2:
					ax.tick_params(axis='x', rotation=45)
				
				plt.tight_layout()
				
				canvas2 = FigureCanvasTkAgg(fig2, master=tab2)
				canvas2.draw()
				canvas2.get_tk_widget().pack(fill='both', expand=True)
				
				toolbar2 = NavigationToolbar2Tk(canvas2, tab2)
				toolbar2.update()
				
				# Tab 3: Box Plots
				tab3 = ttk.Frame(notebook)
				notebook.add(tab3, text="Distribution Comparison")
				
				fig3, axes3 = plt.subplots(1, 3, figsize=(14, 5), dpi=100)
				
				# Prepare data for box plots
				for df in [self.steps_df, self.stand_hours_df, self.stand_time_df]:
					df['Period'] = df['Date'].apply(
						lambda x: 'Before' if x < self.medication_start else 'After'
					)
				
				# Box plot for steps
				ax1 = axes3[0]
				bp1 = ax1.boxplot([
					self.steps_df[self.steps_df['Period'] == 'Before']['Value'],
					self.steps_df[self.steps_df['Period'] == 'After']['Value']
				], tick_labels=['Before', 'After'], patch_artist=True)
				
				for patch, color in zip(bp1['boxes'], ['lightblue', 'lightgreen']):
					patch.set_facecolor(color)
				
				ax1.set_ylabel('Steps per Day')
				ax1.set_title('Steps Distribution', fontsize=12, fontweight='bold')
				ax1.grid(True, alpha=0.3)
				
				# Box plot for stand hours
				ax2 = axes3[1]
				bp2 = ax2.boxplot([
					self.stand_hours_df[self.stand_hours_df['Period'] == 'Before']['Value'],
					self.stand_hours_df[self.stand_hours_df['Period'] == 'After']['Value']
				], tick_labels=['Before', 'After'], patch_artist=True)
				
				for patch, color in zip(bp2['boxes'], ['lightblue', 'lightgreen']):
					patch.set_facecolor(color)
				
				ax2.set_ylabel('Stand Hours per Day')
				ax2.set_title('Stand Hours Distribution', fontsize=12, fontweight='bold')
				ax2.axhline(y=12, color='purple', linestyle='-', alpha=0.3)
				ax2.grid(True, alpha=0.3)
				
				# Box plot for stand time
				ax3 = axes3[2]
				bp3 = ax3.boxplot([
					self.stand_time_df[self.stand_time_df['Period'] == 'Before']['Value'],
					self.stand_time_df[self.stand_time_df['Period'] == 'After']['Value']
				], tick_labels=['Before', 'After'], patch_artist=True)
				
				for patch, color in zip(bp3['boxes'], ['lightblue', 'lightgreen']):
					patch.set_facecolor(color)
				
				ax3.set_ylabel('Stand Time (minutes/day)')
				ax3.set_title('Stand Time Distribution', fontsize=12, fontweight='bold')
				ax3.grid(True, alpha=0.3)
				
				plt.suptitle('Activity Metrics Distribution: Before vs After Medication', 
							fontsize=14, fontweight='bold', y=1.02)
				plt.tight_layout()
				
				canvas3 = FigureCanvasTkAgg(fig3, master=tab3)
				canvas3.draw()
				canvas3.get_tk_widget().pack(fill='both', expand=True)
				
				toolbar3 = NavigationToolbar2Tk(canvas3, tab3)
				toolbar3.update()
				
				self.status_bar.config(text="Charts generated successfully!")
				
			except Exception as e:
				messagebox.showerror("Error", f"Error generating charts: {str(e)}")
				self.status_bar.config(text="Error occurred")
		
		def save_report(self):
			if not hasattr(self, 'steps_df'):
				messagebox.showinfo("Info", "Please analyze the data first.")
				return
			
			try:
				# Ask for save location
				file_path = filedialog.asksaveasfilename(
					defaultextension=".txt",
					filetypes=[("Text files", "*.txt"), ("All files", "*.*")],
					initialfile="health_analysis_report.txt"
				)
				
				if file_path:
					with open(file_path, 'w') as f:
						f.write(self.results_text.get(1.0, tk.END))
					
					messagebox.showinfo("Success", f"Report saved to {file_path}")
					self.status_bar.config(text=f"Report saved: {os.path.basename(file_path)}")
			
			except Exception as e:
				messagebox.showerror("Error", f"Error saving report: {str(e)}")

def main():
	# Check for command line arguments
	if len(sys.argv) == 4:
		# Run in non-GUI mode with provided files
		steps_file = sys.argv[1]
		stand_hours_file = sys.argv[2]
		stand_time_file = sys.argv[3]
		
		print("Running in command-line mode...")
		print(f"Steps file: {steps_file}")
		print(f"Stand hours file: {stand_hours_file}")
		print(f"Stand time file: {stand_time_file}")
		
		# You can add non-GUI analysis here
		
	elif HAS_TKINTER:
		# Run GUI mode
		root = tk.Tk()
		app = HealthDataVisualizer(root)
		root.mainloop()
	else:
		print("Error: Tkinter is not available in this environment.")
		print("To use the GUI, please install a Python distribution with Tkinter support.")
		print("\nAlternatively, you can run the script with CSV file arguments:")
		print("  uv run utils/health_data_visualizer.py <steps.csv> <hours.csv> <time.csv>")
		sys.exit(1)

if __name__ == "__main__":
	main()
