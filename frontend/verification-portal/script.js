// Bharat Verify - Company Verification Portal JavaScript

class VerificationPortal {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8000';
        this.chainAdapterUrl = 'http://localhost:8088';
        this.mlApiUrl = 'http://localhost:8501';
        this.currentTab = 'verify';
        this.currentMethod = 'upload';
        this.verificationHistory = [];
        
        this.init();
    }

    init() {
        this.loadSettings();
        this.bindEvents();
        this.loadVerificationHistory();
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Method switching
        document.querySelectorAll('.method-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMethod(e.target.dataset.method));
        });

        // Form submissions
        document.getElementById('uploadForm').addEventListener('submit', (e) => this.handleUploadForm(e));
        document.getElementById('manualForm').addEventListener('submit', (e) => this.handleManualForm(e));

        // File upload
        document.getElementById('certificateFile').addEventListener('change', (e) => this.handleFileSelect(e));

        // QR Scanner
        document.getElementById('startQRScan').addEventListener('click', () => this.startQRScan());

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
            this.loadVerificationHistory();
        }
    }

    switchMethod(methodName) {
        // Update method buttons
        document.querySelectorAll('.method-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-method="${methodName}"]`).classList.add('active');

        // Update method content
        document.querySelectorAll('.method-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${methodName}-method`).classList.add('active');

        this.currentMethod = methodName;
    }

    async handleUploadForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const file = formData.get('certificateFile');
        
        if (!file || file.size === 0) {
            this.showToast('Please select a certificate file', 'error');
            return;
        }

        this.showLoading(true);

        try {
            // First, try to extract document ID and hash from the file
            const fileInfo = await this.extractFileInfo(file);
            
            if (fileInfo.docId && fileInfo.sha256) {
                // Verify using extracted information
                await this.verifyCertificate(fileInfo.docId, fileInfo.sha256, 'upload');
            } else {
                // If we can't extract info, try ML verification
                await this.performMLVerification(file);
            }
        } catch (error) {
            console.error('Error verifying certificate:', error);
            this.showToast(`Error: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async handleManualForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const docId = formData.get('documentId');
        const sha256 = formData.get('sha256Hash');
        
        if (!docId || !sha256) {
            this.showToast('Please enter both Document ID and SHA256 Hash', 'error');
            return;
        }

        this.showLoading(true);

        try {
            await this.verifyCertificate(docId, sha256, 'manual');
        } catch (error) {
            console.error('Error verifying certificate:', error);
            this.showToast(`Error: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async extractFileInfo(file) {
        // This is a simplified version - in a real implementation,
        // you would extract metadata from PDF or image files
        return {
            docId: null,
            sha256: null
        };
    }

    async verifyCertificate(docId, sha256, method) {
        try {
            // Verify against blockchain
            const blockchainResult = await this.verifyBlockchain(docId, sha256);
            
            // Display results
            this.displayVerificationResults({
                docId,
                sha256,
                blockchainResult,
                method,
                timestamp: new Date().toISOString()
            });

            // Add to history
            this.addToHistory(docId, method, blockchainResult.found ? 'verified' : 'failed');

        } catch (error) {
            throw new Error(`Verification failed: ${error.message}`);
        }
    }

    async verifyBlockchain(docId, sha256) {
        try {
            const response = await fetch(`${this.chainAdapterUrl}/verify?docId=${encodeURIComponent(docId)}`);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Blockchain verification failed');
            }

            return {
                found: result.found,
                onChainHash: result.onChainHash,
                hashMatches: result.hashMatches,
                author: result.author,
                blockTimestamp: result.blockTimestamp,
                reason: result.reason,
                revoked: result.revoked
            };
        } catch (error) {
            console.error('Blockchain verification error:', error);
            return {
                found: false,
                error: error.message
            };
        }
    }

    async performMLVerification(file) {
        // This would integrate with your ML verification system
        // For now, we'll simulate the process
        this.showToast('ML verification not yet implemented', 'warning');
    }

    displayVerificationResults(results) {
        const resultsDiv = document.getElementById('verificationResults');
        const contentDiv = document.getElementById('verificationContent');
        
        const isVerified = results.blockchainResult.found && results.blockchainResult.hashMatches;
        
        contentDiv.innerHTML = `
            <div class="verification-item">
                <span class="verification-label">Document ID:</span>
                <span class="verification-value">${results.docId}</span>
            </div>
            <div class="verification-item">
                <span class="verification-label">SHA256 Hash:</span>
                <span class="verification-value">${results.sha256}</span>
            </div>
            <div class="verification-item">
                <span class="verification-label">Verification Status:</span>
                <span class="status-badge ${isVerified ? 'status-success' : 'status-tampered'}">
                    ${isVerified ? 'VERIFIED' : 'TAMPERED'}
                </span>
            </div>
            <div class="verification-item">
                <span class="verification-label">Blockchain Status:</span>
                <span class="verification-value">${results.blockchainResult.found ? 'Found on blockchain' : 'Not found on blockchain'}</span>
            </div>
            ${results.blockchainResult.found ? `
                <div class="verification-item">
                    <span class="verification-label">Hash Match:</span>
                    <span class="verification-value">${results.blockchainResult.hashMatches ? 'Yes' : 'No'}</span>
                </div>
                <div class="verification-item">
                    <span class="verification-label">Author:</span>
                    <span class="verification-value">${results.blockchainResult.author || 'Unknown'}</span>
                </div>
                <div class="verification-item">
                    <span class="verification-label">Block Timestamp:</span>
                    <span class="verification-value">${results.blockchainResult.blockTimestamp ? new Date(results.blockchainResult.blockTimestamp * 1000).toLocaleString() : 'Unknown'}</span>
                </div>
                <div class="verification-item">
                    <span class="verification-label">Reason:</span>
                    <span class="verification-value">${results.blockchainResult.reason || 'N/A'}</span>
                </div>
                <div class="verification-item">
                    <span class="verification-label">Revoked:</span>
                    <span class="verification-value">${results.blockchainResult.revoked ? 'Yes' : 'No'}</span>
                </div>
            ` : ''}
            <div class="verification-item">
                <span class="verification-label">Verification Method:</span>
                <span class="verification-value">${results.method}</span>
            </div>
            <div class="verification-item">
                <span class="verification-label">Verified At:</span>
                <span class="verification-value">${new Date(results.timestamp).toLocaleString()}</span>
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

    startQRScan() {
        // This would integrate with a QR code scanner library
        // For now, we'll show a placeholder
        this.showToast('QR Scanner not yet implemented', 'warning');
    }

    async loadVerificationHistory() {
        // In a real application, this would fetch from an API
        // For now, we'll use localStorage
        const history = JSON.parse(localStorage.getItem('verificationHistory') || '[]');
        this.verificationHistory = history;
        this.displayHistory(history);
    }

    addToHistory(docId, method, status) {
        const verification = {
            docId,
            method,
            status,
            timestamp: new Date().toISOString()
        };
        
        this.verificationHistory.unshift(verification);
        localStorage.setItem('verificationHistory', JSON.stringify(this.verificationHistory));
        
        if (this.currentTab === 'history') {
            this.displayHistory(this.verificationHistory);
        }
    }

    displayHistory(history) {
        const tbody = document.getElementById('historyTableBody');
        
        if (history.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center" style="padding: 40px; color: #666;">
                        No verification history found
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = history.map(verification => `
            <tr>
                <td>${verification.docId}</td>
                <td>${new Date(verification.timestamp).toLocaleDateString()}</td>
                <td>
                    <span class="status-badge ${verification.status === 'verified' ? 'status-success' : 'status-tampered'}">
                        ${verification.status.toUpperCase()}
                    </span>
                </td>
                <td>${verification.method}</td>
                <td>
                    <button class="btn btn-secondary" onclick="verificationPortal.viewVerification('${verification.docId}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');
    }

    searchHistory() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const filtered = this.verificationHistory.filter(verification => 
            verification.docId.toLowerCase().includes(searchTerm)
        );
        this.displayHistory(filtered);
    }

    viewVerification(docId) {
        const verification = this.verificationHistory.find(v => v.docId === docId);
        if (verification) {
            alert(`Verification Details:\n\nDocument ID: ${verification.docId}\nMethod: ${verification.method}\nStatus: ${verification.status}\nDate: ${new Date(verification.timestamp).toLocaleString()}`);
        }
    }

    saveSettings() {
        const apiUrl = document.getElementById('apiUrl').value;
        const chainAdapterUrl = document.getElementById('chainAdapterUrl').value;
        const mlApiUrl = document.getElementById('mlApiUrl').value;
        
        this.apiBaseUrl = apiUrl;
        this.chainAdapterUrl = chainAdapterUrl;
        this.mlApiUrl = mlApiUrl;
        
        localStorage.setItem('verificationSettings', JSON.stringify({
            apiBaseUrl: apiUrl,
            chainAdapterUrl: chainAdapterUrl,
            mlApiUrl: mlApiUrl
        }));
        
        this.showToast('Settings saved successfully!', 'success');
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('verificationSettings') || '{}');
        
        if (settings.apiBaseUrl) {
            document.getElementById('apiUrl').value = settings.apiBaseUrl;
            this.apiBaseUrl = settings.apiBaseUrl;
        }
        
        if (settings.chainAdapterUrl) {
            document.getElementById('chainAdapterUrl').value = settings.chainAdapterUrl;
            this.chainAdapterUrl = settings.chainAdapterUrl;
        }

        if (settings.mlApiUrl) {
            document.getElementById('mlApiUrl').value = settings.mlApiUrl;
            this.mlApiUrl = settings.mlApiUrl;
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
            localStorage.removeItem('verificationSettings');
            localStorage.removeItem('verificationHistory');
            window.location.reload();
        }
    }
}

// Initialize the portal when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.verificationPortal = new VerificationPortal();
});

// Utility functions
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        window.verificationPortal.showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        window.verificationPortal.showToast('Failed to copy to clipboard', 'error');
    });
}

// Add copy functionality to verification values
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('verification-value')) {
        copyToClipboard(e.target.textContent);
    }
});
