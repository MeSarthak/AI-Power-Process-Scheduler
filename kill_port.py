#!/usr/bin/env python3
"""
Script to kill processes running on a specific port
Usage: python kill_port.py <port_number>
"""

import sys
import subprocess
import os

def kill_process_on_port(port):
    """Kill processes running on the specified port"""
    try:
        # Find processes using the port
        result = subprocess.run(['netstat', '-ano'], capture_output=True, text=True)
        lines = result.stdout.split('\n')
        
        pids = []
        for line in lines:
            if f':{port}' in line and 'LISTENING' in line:
                parts = line.split()
                if len(parts) >= 5:
                    pid = parts[-1]
                    pids.append(pid)
        
        if pids:
            print(f"Found processes using port {port}: {pids}")
            for pid in pids:
                try:
                    subprocess.run(['taskkill', '/PID', pid, '/F'], check=True)
                    print(f"Killed process {pid}")
                except subprocess.CalledProcessError:
                    print(f"Failed to kill process {pid}")
        else:
            print(f"No processes found using port {port}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python kill_port.py <port_number>")
        sys.exit(1)
    
    try:
        port = int(sys.argv[1])
        kill_process_on_port(port)
    except ValueError:
        print("Error: Port must be a number")
        sys.exit(1)


