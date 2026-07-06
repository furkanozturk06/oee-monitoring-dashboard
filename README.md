# OEE Monitoring Dashboard

An OEE (Overall Equipment Effectiveness) and downtime monitoring dashboard built for industrial production environments. The application reads data collected from CNC machines through the KEPServerEX IoT Gateway, stores it in a MySQL database, and visualizes it live in a web-based interface. The project aims to monitor production efficiency by tracking machine availability, performance, and downtime reasons.

## Features

- **OEE tracking for 5 CNC machines:** Performance, availability, and OEE values are calculated and displayed separately for five machines, from Bench-1 through Bench-5.
- **Live status monitoring:** On the main screen, each machine's current running status (Working / stop reason) and current OEE percentage are shown on a color-coded card (running: green, stopped: red).
- **Downtime analysis:** Stops are classified into five categories: Program Failure, Breakdown, Tool Errors, Program Ended, and Idle. They are analyzed per machine and as an overall distribution.
- **Live data updates (polling):** The interface periodically updates the data by sending AJAX requests at set intervals; cards and tables refresh every few seconds, while charts refresh at longer intervals.
- **Various chart types:**
  - Line chart for the performance trend over time
  - Grouped bar chart to compare performance, availability, and OEE
  - Histogram / bar chart for the distribution of stop reasons
  - Pie chart for the percentage distribution of stop reasons
  - Timeline for a chronological view of machine states

## Architecture

The data flow passes through the following layers:

```
CNC Machines (PLC)
        |
   KEPServerEX (OPC)  --  IoT Gateway REST interface
        |
   PHP (mysqli) layer  --  reads and processes the data
        |
     MySQL database  --  machine data is stored
        |
   Web Dashboard (HTML + jQuery + Chart.js + Google Charts)
```

- **Data source:** Tags coming from the machine PLCs (energy, program status, performance, stop condition, axis) are defined in KEPServerEX and read through the IoT Gateway's REST endpoint.
- **Collection layer:** `readvaluesfromkepserver.php` pulls the current values from the IoT Gateway and, if they differ from the last record, writes them to the relevant machine table.
- **Presentation layer:** `readvaluesfromdatabase.php` returns the records in the database as JSON; `livefromkepserver.php` produces the instantaneous status information. The front end connects to these endpoints via AJAX to feed the charts and cards.

## Pages

- **index.html:** Main monitoring screen. Live status and OEE values for the five machines.
- **oeestatisticspage.html:** Performance line chart and OEE grouped bar chart.
- **stopstatisticspage.html:** Overall and per-machine downtime statistics (histogram and pie charts).
- **stackedbarchartpage.html:** Timeline of machine states (Google Charts Timeline).

## Technologies

**Front end**
- HTML
- Chart.js (line, bar, pie charts)
- Google Charts (timeline)
- jQuery (AJAX and DOM operations)
- Bootstrap (interface layout)

**Back end**
- PHP (mysqli)
- MySQL

**Data source**
- KEPServerEX IoT Gateway (OPC / REST)

## Setup and Running

### Requirements

- A PHP runtime environment (for example XAMPP, WAMP, or a similar stack)
- A MySQL database server
- A running KEPServerEX installation with an active IoT Gateway REST interface

### 1. Place the project

Copy the project files into your web server's root directory (for example `htdocs/demo`). The links in the front end are configured to work over the `http://localhost/demo/` path; if you use a different path, update the navigation addresses accordingly.

### 2. Prepare the database

On MySQL, create the database the application will use and one table per machine (`bench1`, `bench2`, `bench3`, `bench4`, `bench5`). Each table must contain at least the following columns:

- `id` (primary key, auto-increment)
- `actionTime`
- `energy`
- `programStatus`
- `performance`
- `stopCondition`
- `axis`

### 3. Configure KEPServerEX IoT Gateway

On the KEPServerEX side, make sure the relevant tags (energy, program status, performance, stop condition, axis) are defined and the IoT Gateway REST endpoint is reachable. The application reads the data through the IoT Gateway's local REST address.

### 4. Run the application

Start the PHP server and MySQL, then open the `index.html` page in a browser. `readvaluesfromkepserver.php` pulls the current values from KEPServerEX and writes them to the database; while the page is open this operation repeats periodically and the charts update automatically.

## Configuration

Database connection details (host name, user name, password, database name) are kept in a separate configuration file and excluded from version control via `.gitignore`. When running the project in your own environment, you need to enter your own MySQL user name and password in this file. The configuration file must be created locally, according to your environment, after cloning the repository.

## Known Limitations

- The project was developed as an internship / prototype study, and its primary purpose is to demonstrate the OEE monitoring flow conceptually.
- Input validation and the use of parameterized queries in the SQL queries can be improved; a review in this direction is recommended before moving to a production environment.
- The chart data and calculations are designed to run on sample/demo data.
</content>
</invoke>
