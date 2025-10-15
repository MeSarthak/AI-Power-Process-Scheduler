import copy
import random
from typing import List, Dict, Any
from collections import deque

class Process:
    """Represents a process in the scheduling simulation"""
    
    def __init__(self, pid: int, arrival_time: float, burst_time: float, priority: int = 1):
        self.pid = pid
        self.arrival_time = arrival_time
        self.burst_time = burst_time
        self.priority = priority  # Lower number = higher priority
        self.remaining_time = burst_time
        self.completion_time = 0
        self.turnaround_time = 0
        self.waiting_time = 0
        self.response_time = -1
        self.start_time = -1
        
    def __repr__(self):
        return f"Process(PID={self.pid}, arrival={self.arrival_time}, burst={self.burst_time}, priority={self.priority})"

class BaseScheduler:
    """Base class for all scheduling algorithms"""
    
    def __init__(self, processes: List[Dict]):
        self.processes = []
        for proc_data in processes:
            process = Process(
                pid=proc_data['pid'],
                arrival_time=proc_data['arrival_time'],
                burst_time=proc_data['burst_time'],
                priority=proc_data.get('priority', 1)  # Default priority is 1
            )
            self.processes.append(process)
        
        self.current_time = 0
        self.gantt_chart = []
        
    def run(self):
        """Method to be implemented by subclasses"""
        raise NotImplementedError
        
    def get_results(self) -> Dict[str, Any]:
        """Calculate and return performance metrics"""
        if not self.processes:
            return {
                'processes': [],
                'gantt_chart': [],
                'cpu_timeline': [],
                'metrics': {
                    'average_turnaround_time': 0,
                    'average_waiting_time': 0,
                    'average_response_time': 0,
                    'throughput': 0,
                    'cpu_utilization': 0
                }
            }
        
        # Calculate averages
        total_turnaround = sum(p.turnaround_time for p in self.processes)
        total_waiting = sum(p.waiting_time for p in self.processes)
        total_response = sum(p.response_time for p in self.processes)
        
        avg_turnaround = total_turnaround / len(self.processes)
        avg_waiting = total_waiting / len(self.processes)
        avg_response = total_response / len(self.processes)
        
        # Calculate throughput (processes per unit time)
        total_time = max(p.completion_time for p in self.processes) if self.processes else 0
        throughput = len(self.processes) / total_time if total_time > 0 else 0
        
        # Calculate CPU utilization
        total_burst_time = sum(p.burst_time for p in self.processes)
        cpu_utilization = (total_burst_time / total_time * 100) if total_time > 0 else 0
        
        # Prepare process results
        process_results = []
        for process in self.processes:
            process_results.append({
                'pid': process.pid,
                'arrival_time': process.arrival_time,
                'burst_time': process.burst_time,
                'priority': process.priority,
                'completion_time': process.completion_time,
                'turnaround_time': process.turnaround_time,
                'waiting_time': process.waiting_time,
                'response_time': process.response_time
            })
        
        # Generate CPU utilization timeline
        cpu_timeline = self.generate_cpu_timeline()
        
        return {
            'processes': process_results,
            'gantt_chart': self.gantt_chart,
            'cpu_timeline': cpu_timeline,
            'metrics': {
                'average_turnaround_time': round(avg_turnaround, 2),
                'average_waiting_time': round(avg_waiting, 2),
                'average_response_time': round(avg_response, 2),
                'throughput': round(throughput, 4),
                'cpu_utilization': round(cpu_utilization, 2)
            }
        }
    
    def generate_cpu_timeline(self) -> List[Dict[str, Any]]:
        """Generate CPU utilization timeline based on Gantt chart"""
        if not self.gantt_chart:
            return []
        
        timeline = []
        total_time = max(item['end_time'] for item in self.gantt_chart)
        
        # Sample the timeline at regular intervals (0.5 time units)
        sample_interval = 0.5
        current_time = 0
        
        while current_time <= total_time:
            # Find which process is running at this time
            running_process = None
            cpu_usage = 0
            
            for item in self.gantt_chart:
                if item['start_time'] <= current_time < item['end_time']:
                    running_process = item['pid']
                    # Simulate varying CPU usage (70-100%) when process is running
                    cpu_usage = random.uniform(70, 100)
                    break
            
            # If no process is running, CPU is idle
            if running_process is None:
                cpu_usage = random.uniform(0, 10)  # Idle CPU usage
            
            timeline.append({
                'time': round(current_time, 2),
                'cpu_usage': round(cpu_usage, 2),
                'process_id': running_process
            })
            
            current_time += sample_interval
        
        return timeline

class FCFS(BaseScheduler):
    """First Come First Served scheduling"""
    
    def run(self):
        ready_queue = sorted(self.processes, key=lambda p: p.arrival_time)
        
        for process in ready_queue:
            if self.current_time < process.arrival_time:
                self.current_time = process.arrival_time
            
            process.start_time = self.current_time
            
            self.gantt_chart.append({
                'pid': process.pid,
                'start_time': self.current_time,
                'end_time': self.current_time + process.burst_time,
                'duration': process.burst_time
            })
            
            process.completion_time = self.current_time + process.burst_time
            process.turnaround_time = process.completion_time - process.arrival_time
            process.waiting_time = process.turnaround_time - process.burst_time
            process.response_time = process.start_time - process.arrival_time
            
            self.current_time += process.burst_time
        
        return self.get_results()

class SJF(BaseScheduler):
    """Shortest Job First scheduling"""
    
    def run(self):
        processes_copy = sorted(self.processes, key=lambda p: p.arrival_time)
        ready_queue = []
        
        while processes_copy or ready_queue:
            while processes_copy and processes_copy[0].arrival_time <= self.current_time:
                ready_queue.append(processes_copy.pop(0))
            
            if not ready_queue:
                if processes_copy:
                    self.current_time = processes_copy[0].arrival_time
                continue
            
            ready_queue.sort(key=lambda p: p.burst_time)
            
            process = ready_queue.pop(0)
            process.start_time = self.current_time
            
            self.gantt_chart.append({
                'pid': process.pid,
                'start_time': self.current_time,
                'end_time': self.current_time + process.burst_time,
                'duration': process.burst_time
            })
            
            process.completion_time = self.current_time + process.burst_time
            process.turnaround_time = process.completion_time - process.arrival_time
            process.waiting_time = process.turnaround_time - process.burst_time
            process.response_time = process.start_time - process.arrival_time
            
            self.current_time += process.burst_time
        
        return self.get_results()
        
class RoundRobin(BaseScheduler):
    """Round Robin scheduling"""

    def __init__(self, processes: List[Dict], time_quantum: float):
        super().__init__(processes)
        self.time_quantum = time_quantum

    def run(self):
        processes_to_schedule = sorted(copy.deepcopy(self.processes), key=lambda p: p.arrival_time)
        ready_queue = deque()
        completed_count = 0
        completed_processes = []
        
        while completed_count < len(self.processes):
            
            # Add newly arrived processes to the ready queue
            while processes_to_schedule and processes_to_schedule[0].arrival_time <= self.current_time:
                arrived_process = processes_to_schedule.pop(0)
                ready_queue.append(arrived_process)

            # If the ready queue is empty, advance time to the next arrival
            if not ready_queue:
                if processes_to_schedule:
                    self.current_time = processes_to_schedule[0].arrival_time
                continue
            
            current_process = ready_queue.popleft()
            
            if current_process.start_time == -1:
                current_process.start_time = self.current_time
                current_process.response_time = current_process.start_time - current_process.arrival_time

            execution_time = min(self.time_quantum, current_process.remaining_time)
            
            self.current_time += execution_time
            current_process.remaining_time -= execution_time
            
            self.gantt_chart.append({
                'pid': current_process.pid,
                'start_time': self.current_time - execution_time,
                'end_time': self.current_time,
                'duration': execution_time
            })
            
            # Check for new arrivals after a time slice
            while processes_to_schedule and processes_to_schedule[0].arrival_time <= self.current_time:
                ready_queue.append(processes_to_schedule.pop(0))
            
            if current_process.remaining_time > 0:
                ready_queue.append(current_process)
            else:
                current_process.completion_time = self.current_time
                current_process.turnaround_time = current_process.completion_time - current_process.arrival_time
                current_process.waiting_time = current_process.turnaround_time - current_process.burst_time
                completed_processes.append(current_process)
                completed_count += 1
        
        # Update self.processes with the computed values
        for completed_proc in completed_processes:
            for proc in self.processes:
                if proc.pid == completed_proc.pid:
                    proc.completion_time = completed_proc.completion_time
                    proc.turnaround_time = completed_proc.turnaround_time
                    proc.waiting_time = completed_proc.waiting_time
                    proc.response_time = completed_proc.response_time
                    proc.start_time = completed_proc.start_time
                    break
        
        return self.get_results()

class PriorityQueue(BaseScheduler):
    """Priority Queue scheduling (Preemptive)"""
    
    def run(self):
        processes_copy = sorted(copy.deepcopy(self.processes), key=lambda p: p.arrival_time)
        ready_queue = []
        completed_processes = []
        
        while processes_copy or ready_queue:
            # Add newly arrived processes to the ready queue
            while processes_copy and processes_copy[0].arrival_time <= self.current_time:
                arrived_process = processes_copy.pop(0)
                ready_queue.append(arrived_process)
            
            if not ready_queue:
                if processes_copy:
                    self.current_time = processes_copy[0].arrival_time
                continue
            
            # Sort by priority (lower number = higher priority)
            ready_queue.sort(key=lambda p: p.priority)
            
            current_process = ready_queue.pop(0)
            
            if current_process.start_time == -1:
                current_process.start_time = self.current_time
                current_process.response_time = current_process.start_time - current_process.arrival_time
            
            # Check if a higher priority process arrives during execution
            execution_time = current_process.remaining_time
            
            # Check for preemption by higher priority processes
            if processes_copy:
                next_arrival = processes_copy[0].arrival_time
                if next_arrival < self.current_time + execution_time:
                    # Preemption occurs
                    execution_time = next_arrival - self.current_time
                    current_process.remaining_time -= execution_time
                    
                    self.gantt_chart.append({
                        'pid': current_process.pid,
                        'start_time': self.current_time,
                        'end_time': self.current_time + execution_time,
                        'duration': execution_time
                    })
                    
                    self.current_time += execution_time
                    
                    # Add the preempted process back to ready queue
                    ready_queue.append(current_process)
                    continue
            
            # Complete execution
            self.gantt_chart.append({
                'pid': current_process.pid,
                'start_time': self.current_time,
                'end_time': self.current_time + execution_time,
                'duration': execution_time
            })
            
            self.current_time += execution_time
            current_process.remaining_time = 0
            current_process.completion_time = self.current_time
            current_process.turnaround_time = current_process.completion_time - current_process.arrival_time
            current_process.waiting_time = current_process.turnaround_time - current_process.burst_time
            completed_processes.append(current_process)
        
        # Update self.processes with the computed values
        for completed_proc in completed_processes:
            for proc in self.processes:
                if proc.pid == completed_proc.pid:
                    proc.completion_time = completed_proc.completion_time
                    proc.turnaround_time = completed_proc.turnaround_time
                    proc.waiting_time = completed_proc.waiting_time
                    proc.response_time = completed_proc.response_time
                    proc.start_time = completed_proc.start_time
                    break
        
        return self.get_results()

class SchedulingSimulator:
    def simulate(self, processes: List[Dict], algorithm: str, time_quantum: float = 2.0) -> Dict[str, Any]:
        """Factory method to run the specified simulation algorithm"""
        if algorithm == 'FCFS':
            scheduler = FCFS(processes)
        elif algorithm == 'SJF':
            scheduler = SJF(processes)
        elif algorithm == 'RR':
            scheduler = RoundRobin(processes, time_quantum)
        elif algorithm == 'Priority':
            scheduler = PriorityQueue(processes)
        else:
            raise ValueError(f"Unknown algorithm: {algorithm}")
            
        return scheduler.run()