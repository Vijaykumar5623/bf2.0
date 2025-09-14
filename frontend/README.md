# Bharat Verify Frontend

A lightweight, modern frontend for the Bharat Verify document verification system. Built with vanilla HTML, CSS, and JavaScript for maximum compatibility and minimal dependencies.

## 🚀 Features

### College Admin Dashboard
- **Document Upload**: Upload PDF certificates with metadata
- **Blockchain Integration**: Anchor documents on Ethereum blockchain
- **QR Code Generation**: Generate QR codes for easy verification
- **Transaction History**: Track all issued certificates
- **Private Key Management**: Secure key handling for document signing

### Company Verification Portal
- **Multiple Verification Methods**: Upload, QR scan, or manual entry
- **Blockchain Verification**: Verify against blockchain records
- **AI Integration**: ML-powered tampering detection
- **Verification History**: Track all verification attempts
- **Real-time Results**: Instant verification feedback

### Student Portal
- **Certificate Management**: View and manage issued certificates
- **QR Code Verification**: Verify certificate authenticity
- **Document Sharing**: Share certificates with employers
- **Profile Management**: Update student information
- **Download Capabilities**: Download certificates and QR codes

## 🛠️ Technology Stack

- **HTML5**: Semantic markup and modern features
- **CSS3**: Flexbox, Grid, and modern styling
- **Vanilla JavaScript**: No framework dependencies
- **Font Awesome**: Icon library
- **Responsive Design**: Mobile-first approach

## 📁 Project Structure

```
frontend/
├── index.html                 # Landing page
├── admin-dashboard/           # College admin interface
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── verification-portal/       # Company verification interface
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── student-portal/           # Student interface
│   ├── index.html
│   ├── styles.css
│   └── script.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (optional, for development)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd bf2.0/frontend
   ```

2. **Start a local server** (optional):
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx http-server
   
   # Using PHP
   php -S localhost:8000
   ```

3. **Open in browser**:
   - Navigate to `http://localhost:8000` (if using local server)
   - Or simply open `index.html` in your browser

## 🔧 Configuration

### API Endpoints
The frontend connects to the following backend services:

- **Django API**: `http://localhost:8000` (Document processing)
- **Chain Adapter**: `http://localhost:8088` (Blockchain integration)
- **ML API**: `http://localhost:8501` (AI verification)

### Settings
Each portal has its own settings page where you can configure:
- API base URLs
- Chain adapter URLs
- ML verification URLs

## 📱 Usage

### For Colleges
1. Open the **College Admin Dashboard**
2. Enter college and student information
3. Upload the certificate PDF
4. Provide your private key for signing
5. Click "Issue Certificate"
6. View the generated QR code and transaction details

### For Companies
1. Open the **Company Verification Portal**
2. Choose verification method (Upload, QR Scan, or Manual)
3. Upload the certificate or enter document details
4. View verification results and blockchain status

### For Students
1. Open the **Student Portal**
2. View your issued certificates
3. Verify certificate authenticity
4. Download or share certificates

## 🔒 Security Features

- **Client-side validation**: Input validation and sanitization
- **Secure API communication**: HTTPS support
- **Private key handling**: Secure key management
- **Blockchain verification**: Immutable verification records
- **AI tampering detection**: ML-powered authenticity checks

## 🎨 Customization

### Styling
- Modify CSS variables in each portal's `styles.css`
- Update color schemes and branding
- Customize responsive breakpoints

### Functionality
- Extend JavaScript classes for additional features
- Add new API endpoints
- Implement additional verification methods

## 📊 Browser Support

- **Chrome**: 60+
- **Firefox**: 55+
- **Safari**: 12+
- **Edge**: 79+

## 🚀 Deployment

### Static Hosting
The frontend can be deployed to any static hosting service:
- **GitHub Pages**
- **Netlify**
- **Vercel**
- **AWS S3**
- **Azure Static Web Apps**

### Production Considerations
1. **HTTPS**: Ensure all API calls use HTTPS
2. **CORS**: Configure CORS headers on backend
3. **Environment Variables**: Use environment-specific API URLs
4. **Caching**: Implement proper caching strategies
5. **CDN**: Use CDN for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- **Email**: support@bharatverify.com
- **GitHub Issues**: Create an issue in the repository
- **Documentation**: Check the main project documentation

## 🔄 Updates

### Version 1.0.0
- Initial release
- College Admin Dashboard
- Company Verification Portal
- Student Portal
- Basic blockchain integration
- QR code generation

### Planned Features
- Mobile app integration
- Advanced ML verification
- Batch certificate processing
- Advanced analytics
- Multi-language support
