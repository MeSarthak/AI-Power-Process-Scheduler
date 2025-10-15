import os
import sys
from flask_socketio import SocketIO, emit
from flask import Flask, render_template, request, jsonify
from backend.scheduling_algorithms import FCFS, SJF, RoundRobin, PriorityQueue

app = Flask(__name__)
app.config['SECRET_KEY'] = 'secret!'
socketio = SocketIO(app, async_mode='eventlet', cors_allowed_origins="*")


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/simulate', methods=['POST'])
def run_simulation():
    try:
        data = request.json
        if not data:
            return jsonify({'success': False, 'error': 'No data received'}), 400
            
        processes = data.get('processes')
        algorithm = data.get('algorithm')
        time_quantum = float(data.get('time_quantum', 2))

        print(f"Received simulation request: {len(processes) if processes else 0} processes, {algorithm}")

        if not processes or not algorithm:
            return jsonify({'success': False, 'error': 'Invalid input data - processes or algorithm missing'}), 400
        
        # Validate processes have required fields
        for proc in processes:
            if 'pid' not in proc or 'arrival_time' not in proc or 'burst_time' not in proc:
                return jsonify({'success': False, 'error': 'Process missing required fields'}), 400

        results = {}
        
        # Run the selected simulation
        print(f"Starting {algorithm} simulation...")
        if algorithm == 'FCFS':
            algo = FCFS(processes)
            results = algo.run()
        elif algorithm == 'SJF':
            algo = SJF(processes)
            results = algo.run()
        elif algorithm == 'RR':
            algo = RoundRobin(processes, time_quantum)
            results = algo.run()
        elif algorithm == 'Priority':
            algo = PriorityQueue(processes)
            results = algo.run()
        else:
            return jsonify({'success': False, 'error': 'Invalid algorithm selected'}), 400
        
        print(f"Simulation completed successfully")

        # Simple recommendation for manual algorithm selection
        recommendation = {
            'recommended_algorithm': algorithm,
            'reasoning': f'Using {algorithm} algorithm as selected',
            'confidence': 0.8
        }
        
        return jsonify({
            'success': True,
            'results': results,
            'recommendation': recommendation
        })
    
    except Exception as e:
        print(f"Simulation error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': f'Simulation error: {str(e)}'
        }), 500

@app.route('/api/compare', methods=['POST'])
def compare_algorithms():
    """Compare multiple algorithms with the same process set"""
    try:
        data = request.json
        if not data:
            return jsonify({'success': False, 'error': 'No data received'}), 400
            
        processes = data.get('processes')
        algorithms = data.get('algorithms', ['FCFS', 'SJF', 'RR', 'Priority'])
        time_quantum = float(data.get('time_quantum', 2))
        
        print(f"Received comparison request: {len(processes) if processes else 0} processes, {len(algorithms)} algorithms")
        
        if not processes:
            return jsonify({'success': False, 'error': 'Invalid input data - no processes provided'}), 400
        
        # Validate processes
        for proc in processes:
            if 'pid' not in proc or 'arrival_time' not in proc or 'burst_time' not in proc:
                return jsonify({'success': False, 'error': 'Process missing required fields'}), 400
        
        comparison_results = {}
        
        # Run simulation for each algorithm
        for algorithm in algorithms:
            print(f"Running {algorithm} for comparison...")
            
            try:
                if algorithm == 'FCFS':
                    algo = FCFS(processes)
                    results = algo.run()
                elif algorithm == 'SJF':
                    algo = SJF(processes)
                    results = algo.run()
                elif algorithm == 'RR':
                    algo = RoundRobin(processes, time_quantum)
                    results = algo.run()
                elif algorithm == 'Priority':
                    algo = PriorityQueue(processes)
                    results = algo.run()
                else:
                    continue
                
                comparison_results[algorithm] = results
                print(f"{algorithm} completed: Avg TAT={results['metrics']['average_turnaround_time']:.2f}")
                
            except Exception as e:
                print(f"Error running {algorithm}: {e}")
                import traceback
                traceback.print_exc()
                comparison_results[algorithm] = {
                    'error': str(e),
                    'metrics': {
                        'average_turnaround_time': 0,
                        'average_waiting_time': 0,
                        'average_response_time': 0,
                        'throughput': 0,
                        'cpu_utilization': 0
                    }
                }
        
        # Determine best algorithm for each metric
        best_algorithms = {
            'turnaround': min(comparison_results.items(), 
                            key=lambda x: x[1]['metrics']['average_turnaround_time'])[0],
            'waiting': min(comparison_results.items(), 
                         key=lambda x: x[1]['metrics']['average_waiting_time'])[0],
            'response': min(comparison_results.items(), 
                          key=lambda x: x[1]['metrics']['average_response_time'])[0],
            'throughput': max(comparison_results.items(), 
                            key=lambda x: x[1]['metrics']['throughput'])[0],
            'cpu_utilization': max(comparison_results.items(), 
                                 key=lambda x: x[1]['metrics']['cpu_utilization'])[0]
        }
        
        print(f"Comparison completed successfully")
        
        return jsonify({
            'success': True,
            'results': comparison_results,
            'best_algorithms': best_algorithms
        })
    
    except Exception as e:
        print(f"Comparison error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': f'Comparison error: {str(e)}'
        }), 500

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('status', {'msg': 'Connected to server'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('request_monitoring_data')
def handle_monitoring_request():
    print("Received monitoring data request")
    # This function would be a placeholder for real monitoring data
    # For now, we will simulate data as in the frontend JS
    
if __name__ == '__main__':
    print("Starting AI Powered Process Scheduler...")
    print("\nAccess the application at: http://localhost:5003\n")
    socketio.run(app, host='0.0.0.0', port=5003, debug=True, allow_unsafe_werkzeug=True)