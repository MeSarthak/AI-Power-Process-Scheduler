from flask import Flask, render_template, request, jsonify
from flask_socketio import SocketIO, emit
import psutil
import time
import threading
import json
from .scheduling_algorithms import SchedulingSimulator
import os

app = Flask(__name__, template_folder='../templates', static_folder='../static')
app.config['SECRET_KEY'] = 'cpu_scheduling_simulator_secret_key'
socketio = SocketIO(app, cors_allowed_origins="*")

# Global variables for real-time monitoring
monitoring_active = False
monitoring_thread = None

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/test')
def test():
    """Test endpoint to verify server is working"""
    return jsonify({
        'status': 'ok',
        'message': 'Server is working',
        'timestamp': time.time()
    })

@app.route('/api/simulate', methods=['POST'])
def simulate():
    """Run CPU scheduling simulation"""
    try:
        data = request.get_json()
        print(f"Received simulation request")

        # Extract simulation parameters
        processes = data.get('processes', [])
        algorithm = data.get('algorithm', 'FCFS')
        time_quantum = data.get('time_quantum', 2)

        print(f"Running simulation with {len(processes)} processes using {algorithm}")

        # Validate input
        if not processes:
            return jsonify({
                'success': False,
                'error': 'No processes provided'
            }), 400

        # Create simulator instance
        simulator = SchedulingSimulator()

        # Run simulation
        print("Starting simulation...")
        # The hang is most likely occurring in the line below.
        # Check scheduling_algorithms.py for infinite loops or incorrect logic.
        results = simulator.simulate(processes, algorithm, time_quantum)
        print("Simulation completed successfully")

        # Simple recommendation (no ML model)
        recommendation = {
            'recommended_algorithm': algorithm,
            'confidence': 0.8,
            'reasoning': f'Using {algorithm} algorithm as selected'
        }

        # Combine results
        response = {
            'success': True,
            'results': results,
            'recommendation': recommendation
        }

        print("Sending response to client")
        return jsonify(response)

    except Exception as e:
        print(f"Simulation error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': f'Simulation error: {str(e)}'
        }), 500

@socketio.on('start_monitoring')
def handle_start_monitoring():
    """Start real-time CPU monitoring"""
    global monitoring_active, monitoring_thread

    if not monitoring_active:
        monitoring_active = True
        monitoring_thread = threading.Thread(target=monitor_cpu_usage)
        monitoring_thread.daemon = True
        monitoring_thread.start()
        emit('monitoring_started', {'status': 'started'})

@socketio.on('stop_monitoring')
def handle_stop_monitoring():
    """Stop real-time CPU monitoring"""
    global monitoring_active
    monitoring_active = False
    emit('monitoring_stopped', {'status': 'stopped'})

def monitor_cpu_usage():
    """Monitor CPU usage and emit to clients"""
    global monitoring_active

    while monitoring_active:
        try:
            # Get CPU usage
            cpu_percent = psutil.cpu_percent(interval=1)
            cpu_count = psutil.cpu_count()

            # Get memory usage
            memory = psutil.virtual_memory()

            # Get process count
            process_count = len(psutil.pids())

            # Emit data to all connected clients
            socketio.emit('cpu_data', {
                'timestamp': time.time(),
                'cpu_percent': cpu_percent,
                'cpu_count': cpu_count,
                'memory_percent': memory.percent,
                'memory_available': memory.available,
                'process_count': process_count
            })

        except Exception as e:
            print(f"Error in CPU monitoring: {e}")
            break

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')
    emit('connected', {'status': 'connected'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

if __name__ == '__main__':
    # Run the application
    socketio.run(app, debug=True, host='0.0.0.0', port=5002)