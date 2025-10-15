// CPU Scheduling Simulator Frontend JavaScript

class CPUSchedulingSimulator {
    constructor() {
        this.socket = null;
        this.cpuChart = null;
        this.chartData = {
            labels: [],
            datasets: [{
                label: 'CPU Usage (%)',
                data: [],
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1,
                fill: true,
                pointBackgroundColor: 'rgb(75, 192, 192)',
                pointBorderColor: 'rgb(75, 192, 192)',
                pointHoverBackgroundColor: 'rgb(75, 192, 192)',
                pointHoverBorderColor: 'rgb(75, 192, 192)'
            }]
        };
        this.maxDataPoints = 50;
        this.monitoringActive = false;
        this.cpuTimeline = [];
        this.currentTimelineIndex = 0;
        this.animationInterval = null;
        this.comparisonChart = null;
        
        this.initializeEventListeners();
        this.initializeSocket();
        this.generateProcessInputs();
        
        // Initialize chart after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.initializeChart();
        }, 100);
    }
    
    initializeEventListeners() {
        // Form submission
        document.getElementById('processingForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.runProcessing();
        });
        
        // Algorithm change
        document.getElementById('algorithm').addEventListener('change', (e) => {
            this.toggleTimeQuantum(e.target.value);
        });
        
        // Generate random processes
        document.getElementById('generateRandom').addEventListener('click', () => {
            this.generateRandomProcesses();
        });
        
        // Number of processes change
        document.getElementById('numProcesses').addEventListener('change', () => {
            this.generateProcessInputs();
        });
        
        // Monitoring controls
        document.getElementById('startMonitoring').addEventListener('click', () => {
            this.startMonitoring();
        });
        
        document.getElementById('stopMonitoring').addEventListener('click', () => {
            this.stopMonitoring();
        });
        
        // Test chart button
        document.getElementById('testChart').addEventListener('click', () => {
            this.addSampleData();
        });
        
        // Test modal button
        document.getElementById('testModal').addEventListener('click', () => {
            this.testModalFunctionality();
        });
        
        // Compare algorithms button
        document.getElementById('compareAlgorithms').addEventListener('click', () => {
            this.compareAlgorithms();
        });
        
        // Dark mode toggle
        document.getElementById('darkModeToggle').addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const icon = document.getElementById('darkModeToggle').querySelector('i');
            if (document.body.classList.contains('dark-mode')) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        });
        
        // Add escape key handler to close loading modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const loadingModal = document.getElementById('loadingModal');
                if (loadingModal && loadingModal.classList.contains('show')) {
                    console.log('Escape key pressed - force hiding modal');
                    this.forceHideModal();
                }
            }
        });
        
        // Force close modal button
        document.getElementById('forceCloseModal').addEventListener('click', () => {
            console.log('Force close button clicked');
            this.forceHideModal();
        });
        
        // Debug buttons
        document.getElementById('forceCloseAllModals').addEventListener('click', () => {
            console.log('Force close all modals clicked');
            this.forceHideModal();
        });
        
        document.getElementById('testSimulation').addEventListener('click', () => {
            console.log('Test processing clicked');
            this.runProcessing();
        });
    }
    
    initializeSocket() {
        // WebSocket disabled for simplified version
        console.log('WebSocket disabled - using simplified mode');
    }
    
    initializeChart() {
        const canvas = document.getElementById('cpuChart');
        if (!canvas) {
            console.error('CPU chart canvas not found');
            return;
        }
        
        const ctx = canvas.getContext('2d');
        this.cpuChart = new Chart(ctx, {
            type: 'line',
            data: this.chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 2,
                animation: {
                    duration: 0
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        position: 'left',
                        grid: {
                            color: 'rgba(255,255,255,0.2)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            },
                            stepSize: 20
                        }
                    },
                    x: {
                        display: true,
                        position: 'bottom',
                        grid: {
                            color: 'rgba(255,255,255,0.2)'
                        },
                        ticks: {
                            maxTicksLimit: 8,
                            maxRotation: 45,
                            minRotation: 0
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: true,
                        mode: 'index',
                        intersect: false
                    }
                },
                elements: {
                    point: {
                        radius: 3,
                        hoverRadius: 5,
                        backgroundColor: 'rgba(75, 192, 192, 0.8)',
                        borderColor: 'rgba(75, 192, 192, 1)'
                    },
                    line: {
                        tension: 0.1,
                        borderWidth: 2,
                        borderColor: 'rgba(75, 192, 192, 1)',
                        backgroundColor: 'rgba(75, 192, 192, 0.1)'
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
        
        console.log('Chart initialized successfully');
    }
    
    generateProcessInputs() {
        const numProcesses = parseInt(document.getElementById('numProcesses').value);
        const container = document.getElementById('processInputs');
        container.innerHTML = '';
        
        for (let i = 0; i < numProcesses; i++) {
            const processDiv = document.createElement('div');
            processDiv.className = 'process-input';
            processDiv.innerHTML = `
                <div class="row">
                    <div class="col-2">
                        <label class="form-label small">PID ${i + 1}</label>
                        <input type="number" class="form-control form-control-sm" value="${i + 1}" readonly>
                    </div>
                    <div class="col-3">
                        <label class="form-label small">Arrival Time</label>
                        <input type="number" class="form-control form-control-sm arrival-time" 
                               value="${i * 2}" min="0" step="0.1">
                    </div>
                    <div class="col-3">
                        <label class="form-label small">Burst Time</label>
                        <input type="number" class="form-control form-control-sm burst-time" 
                               value="${(Math.random() * 10 + 1).toFixed(1)}" min="0.1" step="0.1">
                    </div>
                    <div class="col-3">
                        <label class="form-label small">Priority</label>
                        <input type="number" class="form-control form-control-sm priority" 
                               value="${Math.floor(Math.random() * 5) + 1}" min="1" max="10" step="1">
                    </div>
                </div>
            `;
            container.appendChild(processDiv);
        }
    }
    
    generateRandomProcesses() {
        const numProcesses = parseInt(document.getElementById('numProcesses').value);
        const arrivalInputs = document.querySelectorAll('.arrival-time');
        const burstInputs = document.querySelectorAll('.burst-time');
        const priorityInputs = document.querySelectorAll('.priority');
        
        for (let i = 0; i < numProcesses; i++) {
            arrivalInputs[i].value = Math.floor(Math.random() * 20);
            burstInputs[i].value = (Math.random() * 15 + 1).toFixed(1);
            priorityInputs[i].value = Math.floor(Math.random() * 5) + 1;
        }
    }
    
    toggleTimeQuantum(algorithm) {
        const timeQuantumGroup = document.getElementById('timeQuantumGroup');
        if (algorithm === 'RR') {
            timeQuantumGroup.style.display = 'block';
        } else {
            timeQuantumGroup.style.display = 'none';
        }
        
        // Update the algorithm label
        const algorithmLabel = document.querySelector('label[for="algorithm"]');
        algorithmLabel.innerHTML = 'Scheduling Algorithm';
    }
    
    async runProcessing() {
        const processes = this.getProcessData();
        const algorithm = document.getElementById('algorithm').value;
        const timeQuantum = parseFloat(document.getElementById('timeQuantum').value) || 2;
        
        console.log('Starting processing with:', { processes, algorithm, timeQuantum });
        
        // Check if Bootstrap is available
        if (typeof bootstrap === 'undefined') {
            console.error('Bootstrap is not loaded!');
            this.showError('Bootstrap is not loaded. Please refresh the page.');
            return;
        }
        
        // Show loading modal
        const modalElement = document.getElementById('loadingModal');
        if (!modalElement) {
            console.error('Loading modal element not found!');
            this.showError('Loading modal not found. Please refresh the page.');
            return;
        }
        
        const loadingModal = new bootstrap.Modal(modalElement);
        console.log('Showing loading modal');
        loadingModal.show();
        
        // Set timeout to prevent hanging
        const timeoutId = setTimeout(() => {
            console.error('Processing timed out');
            loadingModal.hide();
            this.showError('Processing timed out. Please try again.');
        }, 10000); // Increased to 10 seconds
        
        // Additional safety timeout to force close modal
        const forceCloseTimeoutId = setTimeout(() => {
            console.log('Force closing modal after 15 seconds');
            this.forceHideModal();
        }, 15000);
        
        try {
            const response = await fetch('/api/simulate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    processes: processes,
                    algorithm: algorithm,
                    time_quantum: timeQuantum
                })
            });
            
            clearTimeout(timeoutId);
            clearTimeout(forceCloseTimeoutId);
            console.log('Response received:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('HTTP error:', response.status, errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Simulation result:', result);
            
            if (result.success) {
                console.log('Processing successful, displaying results');
                try {
                    this.displayResults(result.results);
                    console.log('Results displayed successfully');
                } catch (error) {
                    console.error('Error displaying results:', error);
                    this.showError('Error displaying results: ' + error.message);
                }
            } else {
                console.error('Processing failed:', result.error);
                this.showError('Processing failed: ' + result.error);
            }
        } catch (error) {
            clearTimeout(timeoutId);
            clearTimeout(forceCloseTimeoutId);
            console.error('Processing error:', error);
            this.showError('Processing error: ' + error.message);
        } finally {
            console.log('Hiding loading modal');
            // Always force hide the modal regardless of success/failure
            this.forceHideModal();
        }
    }
    
    testModalFunctionality() {
        console.log('Testing modal functionality...');
        
        // Show the modal
        const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
        loadingModal.show();
        
        console.log('Modal shown, will hide in 2 seconds...');
        
        // Hide after 2 seconds
        setTimeout(() => {
            console.log('Attempting to hide modal...');
            loadingModal.hide();
            
            // Force hide as backup
            setTimeout(() => {
                this.forceHideModal();
                console.log('Modal test completed');
            }, 500);
        }, 2000);
    }
    
    forceHideModal() {
        console.log('Force hiding modal');
        try {
            const modalElement = document.getElementById('loadingModal');
            if (modalElement) {
                // Remove all modal classes and attributes
                modalElement.classList.remove('show', 'fade');
                modalElement.style.display = 'none';
                modalElement.setAttribute('aria-hidden', 'true');
                modalElement.removeAttribute('aria-modal');
                modalElement.removeAttribute('role');
                
                // Remove backdrop
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) {
                    backdrop.remove();
                }
                
                // Remove body classes and styles
                document.body.classList.remove('modal-open');
                document.body.style.overflow = '';
                document.body.style.paddingRight = '';
                
                console.log('Modal force hidden successfully');
            } else {
                console.log('Modal element not found');
            }
            
            // Additional cleanup - remove any remaining modal-related elements
            setTimeout(() => {
                const remainingBackdrops = document.querySelectorAll('.modal-backdrop');
                remainingBackdrops.forEach(backdrop => backdrop.remove());
                
                // Force remove modal-open class
                document.body.classList.remove('modal-open');
                document.body.style.overflow = '';
                document.body.style.paddingRight = '';
                
                console.log('Additional cleanup completed');
            }, 100);
            
        } catch (error) {
            console.error('Error force hiding modal:', error);
        }
    }
    
    getProcessData() {
        const processes = [];
        const arrivalInputs = document.querySelectorAll('.arrival-time');
        const burstInputs = document.querySelectorAll('.burst-time');
        const priorityInputs = document.querySelectorAll('.priority');
        
        for (let i = 0; i < arrivalInputs.length; i++) {
            processes.push({
                pid: i + 1,
                arrival_time: parseFloat(arrivalInputs[i].value),
                burst_time: parseFloat(burstInputs[i].value),
                priority: parseInt(priorityInputs[i].value)
            });
        }
        
        return processes;
    }
    
    displayResults(results) {
        // Update metrics
        document.getElementById('avgTurnaround').textContent = results.metrics.average_turnaround_time.toFixed(2);
        document.getElementById('avgWaiting').textContent = results.metrics.average_waiting_time.toFixed(2);
        document.getElementById('avgResponse').textContent = results.metrics.average_response_time.toFixed(2);
        document.getElementById('throughput').textContent = results.metrics.throughput.toFixed(2);
        document.getElementById('cpuUtilization').textContent = results.metrics.cpu_utilization.toFixed(2) + '%';
        
        // Update process table
        this.updateProcessTable(results.processes);
        
        // Update Gantt chart
        this.updateGanttChart(results.gantt_chart);
        
        // Store CPU timeline for animation
        if (results.cpu_timeline) {
            this.cpuTimeline = results.cpu_timeline;
            console.log('CPU timeline loaded:', this.cpuTimeline.length, 'data points');
            
            // Automatically start animating the CPU usage
            this.startCPUAnimation();
        }
        
        // Show results card
        const resultsCard = document.getElementById('resultsCard');
        resultsCard.style.display = 'block';
        resultsCard.classList.add('fade-in');
    }
    
    updateProcessTable(processes) {
        const tbody = document.getElementById('processTableBody');
        tbody.innerHTML = '';
        
        processes.forEach(process => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${process.pid}</td>
                <td>${process.arrival_time}</td>
                <td>${process.burst_time}</td>
                <td><span class="badge bg-info">${process.priority}</span></td>
                <td>${process.completion_time.toFixed(2)}</td>
                <td>${process.turnaround_time.toFixed(2)}</td>
                <td>${process.waiting_time.toFixed(2)}</td>
                <td>${process.response_time.toFixed(2)}</td>
            `;
            tbody.appendChild(row);
        });
    }
    
    updateGanttChart(ganttData) {
        const container = document.getElementById('ganttChart');
        container.innerHTML = '';
        
        if (!ganttData || ganttData.length === 0) {
            container.innerHTML = '<p class="text-muted">No Gantt chart data available</p>';
            container.style.display = 'block';
            return;
        }
        
        container.style.display = 'flex';
        container.style.overflowX = 'auto';

        const totalDuration = ganttData.reduce((sum, item) => sum + item.duration, 0);
        const algorithm = document.getElementById('algorithm').value.toLowerCase();
        
        ganttData.forEach(item => {
            const bar = document.createElement('div');
            bar.className = `gantt-bar ${algorithm}`;
            bar.style.flexGrow = item.duration;
            bar.textContent = `P${item.pid}`;
            bar.title = `Process ${item.pid}: ${item.start_time.toFixed(2)} - ${item.end_time.toFixed(2)}`;
            container.appendChild(bar);
        });
    }
    
    startMonitoring() {
        console.log('Starting CPU animation from processing...');
        
        if (this.cpuTimeline && this.cpuTimeline.length > 0) {
            this.startCPUAnimation();
        } else {
            console.log('No processing data available. Run processing first.');
            alert('Please execute processing first to see CPU usage data.');
        }
    }
    
    stopMonitoring() {
        console.log('Stopping CPU animation...');
        this.stopCPUAnimation();
    }
    
    startCPUAnimation() {
        // Stop any existing animation
        this.stopCPUAnimation();
        
        if (!this.cpuTimeline || this.cpuTimeline.length === 0) {
            console.log('No CPU timeline data available');
            return;
        }
        
        console.log('Starting CPU animation with', this.cpuTimeline.length, 'data points');
        
        // Clear existing chart data
        this.chartData.labels = [];
        this.chartData.datasets[0].data = [];
        
        this.currentTimelineIndex = 0;
        this.monitoringActive = true;
        this.updateMonitoringUI(true);
        
        // Animate through the timeline
        this.animationInterval = setInterval(() => {
            if (this.currentTimelineIndex >= this.cpuTimeline.length) {
                // Loop back to start
                this.currentTimelineIndex = 0;
                this.chartData.labels = [];
                this.chartData.datasets[0].data = [];
            }
            
            const dataPoint = this.cpuTimeline[this.currentTimelineIndex];
            
            // Update system metrics
            const processInfo = dataPoint.process_id ? `Process P${dataPoint.process_id}` : 'Idle';
            this.updateSystemMetrics({
                cpu_percent: dataPoint.cpu_usage,
                memory_percent: Math.random() * 30 + 20, // Simulated memory
                process_count: this.cpuTimeline.filter(d => d.process_id !== null).length,
                cpu_count: 4,
                current_process: processInfo
            });
            
            // Update chart
            this.updateChartWithTimelineData(dataPoint);
            
            this.currentTimelineIndex++;
        }, 500); // Update every 500ms
    }
    
    stopCPUAnimation() {
        if (this.animationInterval) {
            clearInterval(this.animationInterval);
            this.animationInterval = null;
        }
        this.monitoringActive = false;
        this.updateMonitoringUI(false);
    }
    
    simulateMonitoringData() {
        // Legacy function - now using timeline-based animation
        if (!this.monitoringActive) return;
        
        // Generate simulated CPU data
        const data = {
            cpu_percent: Math.random() * 100,
            memory_percent: Math.random() * 100,
            process_count: Math.floor(Math.random() * 200) + 50,
            cpu_count: 8
        };
        
        this.updateSystemMetrics(data);
        this.updateChart(data);
        
        // Continue monitoring
        setTimeout(() => this.simulateMonitoringData(), 1000);
    }
    
    updateSystemMetrics(data) {
        document.getElementById('cpuUsage').textContent = data.cpu_percent.toFixed(1) + '%';
        document.getElementById('memoryUsage').textContent = data.memory_percent.toFixed(1) + '%';
        document.getElementById('processCount').textContent = data.process_count;
        document.getElementById('cpuCores').textContent = data.cpu_count;
        
        // Show current process if available
        const cpuLabel = document.getElementById('cpuUsageLabel');
        if (data.current_process && cpuLabel) {
            cpuLabel.innerHTML = `CPU Usage <small class="text-warning fw-bold">(${data.current_process})</small>`;
        } else if (cpuLabel) {
            cpuLabel.innerHTML = 'CPU Usage';
        }
    }
    
    updateChartWithTimelineData(dataPoint) {
        if (!this.cpuChart) {
            console.error('Chart not initialized');
            return;
        }
        
        const timeLabel = `T=${dataPoint.time}`;
        
        // Add new data point
        this.chartData.labels.push(timeLabel);
        this.chartData.datasets[0].data.push(Math.max(0, Math.min(100, dataPoint.cpu_usage)));
        
        // Remove old data points to keep chart readable
        if (this.chartData.labels.length > this.maxDataPoints) {
            this.chartData.labels.shift();
            this.chartData.datasets[0].data.shift();
        }
        
        // Update chart
        this.cpuChart.update('none');
        
        const processInfo = dataPoint.process_id ? `P${dataPoint.process_id}` : 'Idle';
        console.log(`Chart updated: Time ${dataPoint.time}, CPU ${dataPoint.cpu_usage.toFixed(1)}%, Process: ${processInfo}`);
    }
    
    updateChart(data) {
        if (!this.cpuChart) {
            console.error('Chart not initialized');
            return;
        }
        
        const now = new Date();
        const timeLabel = now.toLocaleTimeString();
        
        // Add new data point
        this.chartData.labels.push(timeLabel);
        this.chartData.datasets[0].data.push(Math.max(0, Math.min(100, data.cpu_percent)));
        
        // Remove old data points
        if (this.chartData.labels.length > this.maxDataPoints) {
            this.chartData.labels.shift();
            this.chartData.datasets[0].data.shift();
        }
        
        // Update chart
        this.cpuChart.update('none');
        
        console.log(`Chart updated: CPU ${data.cpu_percent.toFixed(1)}% at ${timeLabel}`);
    }
    
    updateMonitoringUI(isActive) {
        const startBtn = document.getElementById('startMonitoring');
        const stopBtn = document.getElementById('stopMonitoring');
        
        if (isActive) {
            startBtn.style.display = 'none';
            stopBtn.style.display = 'block';
        } else {
            startBtn.style.display = 'block';
            stopBtn.style.display = 'none';
        }
    }
    
    showError(message) {
        console.error('Error:', message);
        
        // Try to hide any open modals first
        this.forceHideModal();
        
        // Show error using alert (simple and reliable)
        alert('Error: ' + message);
        
        // Also try to show error in a div if available
        const errorDiv = document.getElementById('errorMessage');
        const errorText = document.getElementById('errorText');
        if (errorDiv && errorText) {
            errorText.textContent = message;
            errorDiv.style.display = 'block';
            setTimeout(() => {
                errorDiv.style.display = 'none';
            }, 5000);
        }
    }
    
    // Test function to add sample data to chart
    addSampleData() {
        if (!this.cpuChart) {
            console.error('Chart not initialized');
            return;
        }
        
        const now = new Date();
        for (let i = 0; i < 10; i++) {
            const timeLabel = new Date(now.getTime() - (9-i) * 1000).toLocaleTimeString();
            const cpuValue = Math.random() * 100;
            
            this.chartData.labels.push(timeLabel);
            this.chartData.datasets[0].data.push(cpuValue);
        }
        
        this.cpuChart.update();
        console.log('Sample data added to chart');
    }
    
    async compareAlgorithms() {
        const processes = this.getProcessData();
        const timeQuantum = parseFloat(document.getElementById('timeQuantum').value) || 2;
        
        console.log('Starting algorithm comparison...');
        
        // Show loading modal
        const modalElement = document.getElementById('loadingModal');
        const loadingModal = new bootstrap.Modal(modalElement);
        loadingModal.show();
        
        try {
            const response = await fetch('/api/compare', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    processes: processes,
                    algorithms: ['FCFS', 'SJF', 'RR', 'Priority'],
                    time_quantum: timeQuantum
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Comparison result:', result);
            
            if (result.success) {
                this.displayComparison(result.results, result.best_algorithms);
            } else {
                this.showError('Comparison failed: ' + result.error);
            }
        } catch (error) {
            console.error('Comparison error:', error);
            this.showError('Comparison error: ' + error.message);
        } finally {
            this.forceHideModal();
        }
    }
    
    displayComparison(results, bestAlgorithms) {
        console.log('Displaying comparison results...');
        
        // Hide other cards, show comparison card
        document.getElementById('resultsCard').style.display = 'none';
        
        const comparisonCard = document.getElementById('comparisonCard');
        comparisonCard.style.display = 'block';
        comparisonCard.scrollIntoView({ behavior: 'smooth' });
        
        // Create algorithm cards
        this.createAlgorithmCards(results, bestAlgorithms);
        
        // Create comparison table
        this.createComparisonTable(results, bestAlgorithms);
        
        // Create comparison chart
        this.createComparisonChart(results);
        
        // Display best algorithms summary
        this.displayBestAlgorithms(bestAlgorithms);
    }
    
    createAlgorithmCards(results, bestAlgorithms) {
        const container = document.getElementById('comparisonResults');
        container.innerHTML = '';
        
        const algorithmNames = {
            'FCFS': 'First Come First Served',
            'SJF': 'Shortest Job First',
            'RR': 'Round Robin',
            'Priority': 'Priority Queue'
        };
        
        const colors = {
            'FCFS': 'primary',
            'SJF': 'success',
            'RR': 'info',
            'Priority': 'warning'
        };
        
        Object.entries(results).forEach(([algorithm, data]) => {
            const metrics = data.metrics;
            const isBestTurnaround = bestAlgorithms.turnaround === algorithm;
            const isBestWaiting = bestAlgorithms.waiting === algorithm;
            
            const cardHtml = `
                <div class="col-md-6 col-lg-3 mb-3">
                    <div class="card h-100 border-${colors[algorithm]}">
                        <div class="card-header bg-${colors[algorithm]} text-white">
                            <h6 class="mb-0">${algorithmNames[algorithm]}</h6>
                            <small>${algorithm}</small>
                        </div>
                        <div class="card-body">
                            <div class="mb-2">
                                <small class="text-muted">Avg Turnaround</small>
                                <h5 class="mb-0">
                                    ${metrics.average_turnaround_time.toFixed(2)}
                                    ${isBestTurnaround ? '<span class="badge bg-success ms-1">✓ Best</span>' : ''}
                                </h5>
                            </div>
                            <div class="mb-2">
                                <small class="text-muted">Avg Waiting</small>
                                <h5 class="mb-0">
                                    ${metrics.average_waiting_time.toFixed(2)}
                                    ${isBestWaiting ? '<span class="badge bg-success ms-1">✓ Best</span>' : ''}
                                </h5>
                            </div>
                            <div class="mb-2">
                                <small class="text-muted">Avg Response</small>
                                <h6 class="mb-0">${metrics.average_response_time.toFixed(2)}</h6>
                            </div>
                            <hr>
                            <div class="row text-center">
                                <div class="col-6">
                                    <small class="text-muted">Throughput</small>
                                    <div class="fw-bold">${metrics.throughput.toFixed(3)}</div>
                                </div>
                                <div class="col-6">
                                    <small class="text-muted">CPU Util.</small>
                                    <div class="fw-bold">${metrics.cpu_utilization.toFixed(1)}%</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            container.innerHTML += cardHtml;
        });
    }
    
    createComparisonTable(results, bestAlgorithms) {
        const tbody = document.getElementById('comparisonTableBody');
        tbody.innerHTML = '';
        
        Object.entries(results).forEach(([algorithm, data]) => {
            const metrics = data.metrics;
            const row = document.createElement('tr');
            
            const isBestTurnaround = bestAlgorithms.turnaround === algorithm;
            const isBestWaiting = bestAlgorithms.waiting === algorithm;
            const isBestResponse = bestAlgorithms.response === algorithm;
            const isBestThroughput = bestAlgorithms.throughput === algorithm;
            const isBestCPU = bestAlgorithms.cpu_utilization === algorithm;
            
            row.innerHTML = `
                <td><strong>${algorithm}</strong></td>
                <td class="${isBestTurnaround ? 'table-success fw-bold' : ''}">
                    ${metrics.average_turnaround_time.toFixed(2)}
                    ${isBestTurnaround ? '<i class="fas fa-trophy text-warning ms-1"></i>' : ''}
                </td>
                <td class="${isBestWaiting ? 'table-success fw-bold' : ''}">
                    ${metrics.average_waiting_time.toFixed(2)}
                    ${isBestWaiting ? '<i class="fas fa-trophy text-warning ms-1"></i>' : ''}
                </td>
                <td class="${isBestResponse ? 'table-success fw-bold' : ''}">
                    ${metrics.average_response_time.toFixed(2)}
                    ${isBestResponse ? '<i class="fas fa-trophy text-warning ms-1"></i>' : ''}
                </td>
                <td class="${isBestThroughput ? 'table-success fw-bold' : ''}">
                    ${metrics.throughput.toFixed(4)}
                    ${isBestThroughput ? '<i class="fas fa-trophy text-warning ms-1"></i>' : ''}
                </td>
                <td class="${isBestCPU ? 'table-success fw-bold' : ''}">
                    ${metrics.cpu_utilization.toFixed(2)}%
                    ${isBestCPU ? '<i class="fas fa-trophy text-warning ms-1"></i>' : ''}
                </td>
            `;
            
            tbody.appendChild(row);
        });
    }
    
    createComparisonChart(results) {
        const canvas = document.getElementById('comparisonChart');
        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.comparisonChart) {
            this.comparisonChart.destroy();
        }
        
        const algorithms = Object.keys(results);
        const colors = {
            'FCFS': 'rgba(13, 110, 253, 0.7)',
            'SJF': 'rgba(25, 135, 84, 0.7)',
            'RR': 'rgba(13, 202, 240, 0.7)',
            'Priority': 'rgba(255, 193, 7, 0.7)'
        };
        
        const datasets = [
            {
                label: 'Avg Turnaround Time',
                data: algorithms.map(alg => results[alg].metrics.average_turnaround_time),
                backgroundColor: algorithms.map(alg => colors[alg]),
                borderColor: algorithms.map(alg => colors[alg].replace('0.7', '1')),
                borderWidth: 2
            },
            {
                label: 'Avg Waiting Time',
                data: algorithms.map(alg => results[alg].metrics.average_waiting_time),
                backgroundColor: algorithms.map(alg => colors[alg]),
                borderColor: algorithms.map(alg => colors[alg].replace('0.7', '1')),
                borderWidth: 2
            },
            {
                label: 'Avg Response Time',
                data: algorithms.map(alg => results[alg].metrics.average_response_time),
                backgroundColor: algorithms.map(alg => colors[alg]),
                borderColor: algorithms.map(alg => colors[alg].replace('0.7', '1')),
                borderWidth: 2
            }
        ];
        
        this.comparisonChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: algorithms,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': ' + context.parsed.y.toFixed(2);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Time Units'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Scheduling Algorithm'
                        }
                    }
                }
            }
        });
    }
    
    displayBestAlgorithms(bestAlgorithms) {
        const container = document.getElementById('bestAlgorithmsSummary');
        
        const metrics = [
            { key: 'turnaround', label: 'Turnaround Time', icon: 'clock' },
            { key: 'waiting', label: 'Waiting Time', icon: 'hourglass-half' },
            { key: 'response', label: 'Response Time', icon: 'bolt' },
            { key: 'throughput', label: 'Throughput', icon: 'tachometer-alt' },
            { key: 'cpu_utilization', label: 'CPU Utilization', icon: 'microchip' }
        ];
        
        container.innerHTML = metrics.map(metric => `
            <div class="col-md-4 col-lg-2 mb-2">
                <div class="p-2 border rounded bg-white">
                    <i class="fas fa-${metric.icon} text-primary mb-1"></i>
                    <div class="small text-muted">${metric.label}</div>
                    <div class="fw-bold text-success">${bestAlgorithms[metric.key]}</div>
                </div>
            </div>
        `).join('');
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CPUSchedulingSimulator();
    // Enable Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
      return new bootstrap.Tooltip(tooltipTriggerEl)
    });
});