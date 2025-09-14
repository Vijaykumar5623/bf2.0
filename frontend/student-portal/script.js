// Bharat Verify - Student Portal JavaScript

class StudentPortal {
    constructor() {
        this.apiBaseUrl = 'http://localhost:8000';
        this.chainAdapterUrl = 'http://localhost:8088';
        this.currentTab = 'certificates';
        this.currentMethod = 'qr';
        this.studentCertificates = [];
        this.studentProfile = {};
        
        this.init();
    }

    init() {
        this.loadSettings();
        this.loadStudentProfile();
        this.bindEvents();
        this.loadCertificates();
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
        document.getElementById('verifyForm').addEventListener('submit', (e) => this.handleVerifyForm(e));
        document.getElementById('profileForm').addEventListener('submit', (e) => this.handleProfileForm(e));

        // QR Scanner
        document.getElementById('startQRScan').addEventListener('click', () => this.startQRScan());

        // Search
        document.getElementById('searchBtn').addEventListener('click', () => this.searchCertificates());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchCertificates();
        });

        // Modal
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('downloadCertificate').addEventListener('click', () => this.downloadCertificate());
        document.getElementById('shareCertificate').addEventListener('click', () => this.shareCertificate());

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
        if (tabName === 'certificates') {
            this.loadCertificates();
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

    async loadCertificates() {
        // In a real application, this would fetch from an API
        // For now, we'll use localStorage and simulate some data
        const certificates = JSON.parse(localStorage.getItem('studentCertificates') || '[]');
        
        // If no certificates, create some sample data
        if (certificates.length === 0) {
            this.studentCertificates = this.createSampleCertificates();
            localStorage.setItem('studentCertificates', JSON.stringify(this.studentCertificates));
        } else {
            this.studentCertificates = certificates;
        }
        
        this.displayCertificates(this.studentCertificates);
    }

    createSampleCertificates() {
        return [
            {
                id: 'CERT_001',
                title: 'Bachelor of Computer Science',
                studentName: 'John Doe',
                college: 'Tech University',
                issuedDate: '2024-06-15',
                status: 'issued',
                docId: 'DOC_20240615_ABC123',
                sha256: 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
                txHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
                qrCode: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPlFSIENvZGU8L3RleHQ+PC9zdmc+'
            },
            {
                id: 'CERT_002',
                title: 'Data Science Certificate',
                studentName: 'John Doe',
                college: 'Tech University',
                issuedDate: '2024-05-20',
                status: 'issued',
                docId: 'DOC_20240520_DEF456',
                sha256: 'b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
                txHash: '0x2345678901bcdef1234567890abcdef1234567890abcdef1234567890abcdef',
                qrCode: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPlFSIENvZGU8L3RleHQ+PC9zdmc+'
            }
        ];
    }

    displayCertificates(certificates) {
        const grid = document.getElementById('certificatesGrid');
        
        if (certificates.length === 0) {
            grid.innerHTML = `
                <div class="text-center" style="grid-column: 1 / -1; padding: 40px; color: #666;">
                    <i class="fas fa-certificate" style="font-size: 3rem; margin-bottom: 15px; color: #cbd5e0;"></i>
                    <h3>No Certificates Found</h3>
                    <p>You don't have any certificates yet. Contact your college to issue certificates.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = certificates.map(cert => `
            <div class="certificate-card" onclick="studentPortal.openCertificateModal('${cert.id}')">
                <div class="certificate-header">
                    <div>
                        <div class="certificate-title">${cert.title}</div>
                        <div class="certificate-id">${cert.docId}</div>
                    </div>
                    <span class="certificate-status status-${cert.status}">${cert.status}</span>
                </div>
                <div class="certificate-details">
                    <div class="certificate-detail">
                        <span class="certificate-detail-label">College:</span>
                        <span class="certificate-detail-value">${cert.college}</span>
                    </div>
                    <div class="certificate-detail">
                        <span class="certificate-detail-label">Issued:</span>
                        <span class="certificate-detail-value">${new Date(cert.issuedDate).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="certificate-actions">
                    <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); studentPortal.openCertificateModal('${cert.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); studentPortal.verifyCertificate('${cert.docId}')">
                        <i class="fas fa-search"></i> Verify
                    </button>
                </div>
            </div>
        `).join('');
    }

    openCertificateModal(certificateId) {
        const certificate = this.studentCertificates.find(cert => cert.id === certificateId);
        if (!certificate) return;

        const modal = document.getElementById('certificateModal');
        const title = document.getElementById('modalTitle');
        const body = document.getElementById('modalBody');

        title.textContent = certificate.title;
        body.innerHTML = `
            <div class="certificate-details">
                <div class="certificate-detail">
                    <span class="certificate-detail-label">Document ID:</span>
                    <span class="certificate-detail-value">${certificate.docId}</span>
                </div>
                <div class="certificate-detail">
                    <span class="certificate-detail-label">Student Name:</span>
                    <span class="certificate-detail-value">${certificate.studentName}</span>
                </div>
                <div class="certificate-detail">
                    <span class="certificate-detail-label">College:</span>
                    <span class="certificate-detail-value">${certificate.college}</span>
                </div>
                <div class="certificate-detail">
                    <span class="certificate-detail-label">Issued Date:</span>
                    <span class="certificate-detail-value">${new Date(certificate.issuedDate).toLocaleDateString()}</span>
                </div>
                <div class="certificate-detail">
                    <span class="certificate-detail-label">Status:</span>
                    <span class="certificate-detail-value">
                        <span class="status-badge status-${certificate.status}">${certificate.status.toUpperCase()}</span>
                    </span>
                </div>
                <div class="certificate-detail">
                    <span class="certificate-detail-label">SHA256 Hash:</span>
                    <span class="certificate-detail-value" style="font-family: monospace; font-size: 0.8rem;">${certificate.sha256}</span>
                </div>
                <div class="certificate-detail">
                    <span class="certificate-detail-label">Transaction Hash:</span>
                    <span class="certificate-detail-value" style="font-family: monospace; font-size: 0.8rem;">${certificate.txHash}</span>
                </div>
            </div>
            <div class="qr-code" style="text-align: center; margin-top: 20px;">
                <h4>QR Code for Verification:</h4>
                <img src="${certificate.qrCode}" alt="QR Code" style="max-width: 200px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; background: white;">
                <p style="margin-top: 10px; font-size: 0.9rem; color: #666;">
                    Scan this QR code to verify the certificate
                </p>
            </div>
        `;

        modal.classList.remove('hidden');
    }

    closeModal() {
        document.getElementById('certificateModal').classList.add('hidden');
    }

    downloadCertificate() {
        this.showToast('Download feature not yet implemented', 'warning');
    }

    shareCertificate() {
        if (navigator.share) {
            navigator.share({
                title: 'My Certificate',
                text: 'Check out my verified certificate!',
                url: window.location.href
            });
        } else {
            // Fallback to copying URL
            navigator.clipboard.writeText(window.location.href).then(() => {
                this.showToast('Certificate link copied to clipboard!', 'success');
            });
        }
    }

    async handleVerifyForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const docId = formData.get('documentId');
        const sha256 = formData.get('sha256Hash');
        
        if (!docId) {
            this.showToast('Please enter Document ID', 'error');
            return;
        }

        this.showLoading(true);

        try {
            await this.verifyCertificate(docId, sha256);
        } catch (error) {
            console.error('Error verifying certificate:', error);
            this.showToast(`Error: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async verifyCertificate(docId, sha256 = null) {
        try {
            // Verify against blockchain
            const response = await fetch(`${this.chainAdapterUrl}/verify?docId=${encodeURIComponent(docId)}`);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Verification failed');
            }

            // Display results
            this.displayVerificationResults({
                docId,
                sha256,
                blockchainResult: result,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            throw new Error(`Verification failed: ${error.message}`);
        }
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
            ` : ''}
            <div class="verification-item">
                <span class="verification-label">Verified At:</span>
                <span class="verification-value">${new Date(results.timestamp).toLocaleString()}</span>
            </div>
        `;

        resultsDiv.classList.remove('hidden');
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    }

    startQRScan() {
        // This would integrate with a QR code scanner library
        // For now, we'll show a placeholder
        this.showToast('QR Scanner not yet implemented', 'warning');
    }

    searchCertificates() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const filtered = this.studentCertificates.filter(cert => 
            cert.title.toLowerCase().includes(searchTerm) ||
            cert.docId.toLowerCase().includes(searchTerm) ||
            cert.college.toLowerCase().includes(searchTerm)
        );
        this.displayCertificates(filtered);
    }

    async handleProfileForm(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const profile = {
            studentName: formData.get('studentName'),
            studentId: formData.get('studentId'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            college: formData.get('college'),
            lastUpdated: new Date().toISOString()
        };
        
        this.studentProfile = profile;
        localStorage.setItem('studentProfile', JSON.stringify(profile));
        
        this.showToast('Profile updated successfully!', 'success');
    }

    loadStudentProfile() {
        const profile = JSON.parse(localStorage.getItem('studentProfile') || '{}');
        
        if (Object.keys(profile).length === 0) {
            // Create default profile
            this.studentProfile = {
                studentName: 'John Doe',
                studentId: 'STU001',
                email: 'john.doe@example.com',
                phone: '+1 234 567 8900',
                college: 'Tech University',
                lastUpdated: new Date().toISOString()
            };
        } else {
            this.studentProfile = profile;
        }
        
        // Populate form fields
        Object.keys(this.studentProfile).forEach(key => {
            const field = document.getElementById(key);
            if (field) {
                field.value = this.studentProfile[key];
            }
        });
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('studentSettings') || '{}');
        
        if (settings.apiBaseUrl) {
            this.apiBaseUrl = settings.apiBaseUrl;
        }
        
        if (settings.chainAdapterUrl) {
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
            localStorage.removeItem('studentProfile');
            localStorage.removeItem('studentCertificates');
            localStorage.removeItem('studentSettings');
            window.location.reload();
        }
    }
}

// Initialize the portal when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.studentPortal = new StudentPortal();
});

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('certificateModal');
    if (e.target === modal) {
        window.studentPortal.closeModal();
    }
});

// Utility functions
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        window.studentPortal.showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        window.studentPortal.showToast('Failed to copy to clipboard', 'error');
    });
}

// Add copy functionality to verification values
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('verification-value')) {
        copyToClipboard(e.target.textContent);
    }
});
