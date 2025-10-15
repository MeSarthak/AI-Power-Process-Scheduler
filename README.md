# AI Powered Process Scheduler

A web-based CPU scheduling simulator with AI-powered algorithm recommendations.

## Quick Start

### Option 1: Use the batch file (Recommended)
```bash
./start.bat
```

### Option 2: Manual start
```bash
python run.py
```

## Troubleshooting

### Port Already in Use Error
If you get the error: `OSError: [WinError 10048] Only one usage of each socket address (protocol/network address/port) is normally permitted`

**Solution 1: Use the updated start.bat**
The `start.bat` file now automatically kills any existing processes on port 5003 before starting.

**Solution 2: Manual cleanup**
```bash
# Find processes using port 5003
netstat -ano | findstr :5003

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or kill all Python processes
taskkill /IM python.exe /F
```

**Solution 3: Use the helper script**
```bash
python kill_port.py 5003
```

## Features

- **CPU Scheduling Algorithms**: FCFS, SJF, Round Robin
- **AI-Powered Recommendations**: Algorithm suggestions based on workload characteristics
- **Real-time Monitoring**: System performance visualization
- **Interactive Interface**: Modern web-based UI with Bootstrap
- **Gantt Charts**: Visual representation of process scheduling

## Access

Once started, open your browser and navigate to:
```
http://localhost:5003
```

## Project Structure

```
├── backend/
│   ├── app.py              # Alternative Flask app
│   ├── scheduling_algorithms.py  # Core scheduling logic
│   └── rl_recommender.py   # AI recommendation system
├── templates/
│   └── index.html          # Main web interface
├── static/
│   ├── script.js           # Frontend JavaScript
│   └── style.css           # Custom styles
├── run.py                  # Main application entry point
├── start.bat               # Windows startup script
├── kill_port.py           # Port cleanup utility
└── requirements.txt       # Python dependencies
```

## Dependencies

All dependencies are listed in `requirements.txt`. Install with:
```bash
pip install -r requirements.txt
```