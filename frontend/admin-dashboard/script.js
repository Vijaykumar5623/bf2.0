// Bharat Verify - College Admin Dashboard JavaScript

class AdminDashboard {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8000';
        this.chainAdapterUrl = 'http://localhost:8088';
        this.currentTab = 'issue';
        this.transactionHistory = [];
        
        this.init();
    }

    init() {
        this.loadSettings();
        this.bindEvents();
        this.loadTransactionHistory();
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Form submission
        document.getElementById('issueForm').addEventListener('submit', (e) => this.handleIssueForm(e));

        // File upload
        document.getElementById('documentFile').addEventListener('change', (e) => this.handleFileSelect(e));

        // Search
        document.getElementById('searchBtn').addEventListener('click', () => this.searchHistory());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchHistory();
        });

        // Settings
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
    }

    switchTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById(`${tabName}-tab`).classList.add('active');

        this.currentTab = tabName;

        // Load data for specific tabs
        if (tabName === 'history') {
            this.loadTransactionHistory();
        }
    }

    async handleIssueForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const file = formData.get('documentFile');
        
        if (!file || file.size === 0) {
            this.showToast('Please select a PDF file', 'error');
            return;
        }

        if (!file.type.includes('pdf')) {
            this.showToast('Please select a valid PDF file', 'error');
            return;
        }

        // Generate document ID
        const docId = this.generateDocumentId();
        
        // Prepare data for API
        const issueData = new FormData();
        issueData.append('file', file);
        issueData.append('docId', docId);

        this.showLoading(true);

        try {
            const response = await fetch(`${this.apiBaseUrl}/api/issue`, {
                method: 'POST',
                body: issueData
            });

            const result = await response.json();

            if (response.ok) {
                this.displayIssueResults(result, formData);
                this.addToHistory(docId, formData.get('studentName'), formData.get('courseName'));
                this.showToast('Certificate issued successfully!', 'success');
            } else {
                throw new Error(result.error || 'Failed to issue certificate');
            }
        } catch (error) {
            console.error('Error issuing certificate:', error);
            this.showToast(`Error: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayIssueResults(result, formData) {
        const resultsDiv = document.getElementById('results');
        const resultsContent = document.getElementById('resultsContent');
        
        resultsContent.innerHTML = `
            <div class="result-item">
                <span class="result-label">Document ID:</span>
                <span class="result-value">${result.docId}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Student Name:</span>
                <span class="result-value">${formData.get('studentName')}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Course:</span>
                <span class="result-value">${formData.get('courseName')}</span>
            </div>
            <div class="result-item">
                <span class="result-label">SHA256 Hash:</span>
                <span class="result-value">${result.sha256}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Transaction Hash:</span>
                <span class="result-value">${result.tx?.txHash || 'Not available'}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Block Number:</span>
                <span class="result-value">${result.tx?.blockNumber || 'Not available'}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Explorer URL:</span>
                <span class="result-value">
                    ${result.tx?.explorerUrl ? 
                        `<a href="${result.tx.explorerUrl}" target="_blank" style="color: #667eea;">View on Etherscan</a>` : 
                        'Not available'
                    }
                </span>
            </div>
            <div class="qr-code">
                <h4>QR Code for Verification:</h4>
                <img src="${result.qrPath}" alt="QR Code" style="max-width: 200px;">
                <p style="margin-top: 10px; font-size: 0.9rem; color: #666;">
                    Scan this QR code to verify the certificate
                </p>
            </div>
            <div class="result-item">
                <span class="result-label">S3 URLs:</span>
                <div style="margin-top: 10px;">
                    ${result.s3?.source ? `<div><strong>Source:</strong> <a href="${result.s3.source}" target="_blank">Download</a></div>` : ''}
                    ${result.s3?.qr ? `<div><strong>QR Code:</strong> <a href="${result.s3.qr}" target="_blank">Download</a></div>` : ''}
                    ${result.s3?.pdfWithMeta ? `<div><strong>PDF with Metadata:</strong> <a href="${result.s3.pdfWithMeta}" target="_blank">Download</a></div>` : ''}
                </div>
            </div>
        `;

        resultsDiv.classList.remove('hidden');
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        const fileInfo = document.getElementById('fileInfo');
        
        if (file) {
            fileInfo.innerHTML = `
                <strong>Selected File:</strong> ${file.name}<br>
                <strong>Size:</strong> ${(file.size / 1024 / 1024).toFixed(2)} MB<br>
                <strong>Type:</strong> ${file.type}
            `;
        } else {
            fileInfo.innerHTML = '';
        }
    }

    generateDocumentId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 15);
        return `DOC_${timestamp}_${random}`.toUpperCase();
    }

    async loadTransactionHistory() {
        // In a real application, this would fetch from an API
        // For now, we'll use localStorage
        const history = JSON.parse(localStorage.getItem('transactionHistory') || '[]');
        this.transactionHistory = history;
        this.displayHistory(history);
    }

    addToHistory(docId, studentName, courseName) {
        const transaction = {
            docId,
            studentName,
            courseName,
            dateIssued: new Date().toISOString(),
            status: 'Issued'
        };
        
        this.transactionHistory.unshift(transaction);
        localStorage.setItem('transactionHistory', JSON.stringify(this.transactionHistory));
        
        if (this.currentTab === 'history') {
            this.displayHistory(this.transactionHistory);
        }
    }

    displayHistory(history) {
        const tbody = document.getElementById('historyTableBody');
        
        if (history.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center" style="padding: 40px; color: #666;">
                        No transactions found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = history.map(transaction => `
            <tr>
                <td>${transaction.docId}</td>
                <td>${transaction.studentName}</td>
                <td>${transaction.courseName}</td>
                <td>${new Date(transaction.dateIssued).toLocaleDateString()}</td>
                <td>
                    <span class="status-badge status-success">${transaction.status}</span>
                </td>
                <td>
                    <button class="btn btn-secondary" onclick="adminDashboard.viewTransaction('${transaction.docId}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');
    }

    searchHistory() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const filtered = this.transactionHistory.filter(transaction => 
            transaction.docId.toLowerCase().includes(searchTerm) ||
            transaction.studentName.toLowerCase().includes(searchTerm) ||
            transaction.courseName.toLowerCase().includes(searchTerm)
        );
        this.displayHistory(filtered);
    }

    viewTransaction(docId) {
        const transaction = this.transactionHistory.find(t => t.docId === docId);
        if (transaction) {
            alert(`Transaction Details:\n\nDocument ID: ${transaction.docId}\nStudent: ${transaction.studentName}\nCourse: ${transaction.courseName}\nDate: ${new Date(transaction.dateIssued).toLocaleString()}\nStatus: ${transaction.status}`);
        }
    }

    saveSettings() {
        const apiUrl = document.getElementById('apiUrl').value;
        const chainAdapterUrl = document.getElementById('chainAdapterUrl').value;
        
        this.apiBaseUrl = apiUrl;
        this.chainAdapterUrl = chainAdapterUrl;
        
        localStorage.setItem('adminSettings', JSON.stringify({
            apiBaseUrl: apiUrl,
            chainAdapterUrl: chainAdapterUrl
        }));
        
        this.showToast('Settings saved successfully!', 'success');
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('adminSettings') || '{}');
        
        if (settings.apiBaseUrl) {
            document.getElementById('apiUrl').value = settings.apiBaseUrl;
            this.apiBaseUrl = settings.apiBaseUrl;
        }
        
        if (settings.chainAdapterUrl) {
            document.getElementById('chainAdapterUrl').value = settings.chainAdapterUrl;
            this.chainAdapterUrl = settings.chainAdapterUrl;
        }
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (show) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }

    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' : 
                   type === 'error' ? 'exclamation-circle' : 
                   'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 5000);
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('adminSettings');
            localStorage.removeItem('transactionHistory');
            window.location.reload();
        }
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.adminDashboard = new AdminDashboard();
});

// Utility functions
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        window.adminDashboard.showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        window.adminDashboard.showToast('Failed to copy to clipboard', 'error');
    });
}

// Add copy functionality to result values
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('result-value')) {
        copyToClipboard(e.target.textContent);
    }
});
