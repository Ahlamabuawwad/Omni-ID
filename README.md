# Omni ID v2.0

**Omni ID** is a decentralized smart platform for managing digital identities for people, devices, and robots, with secure integrated payments within the Pi Network ecosystem.

## Features

### Core Identity Management
- **Personal Identity**: Secure digital identity for individuals
- **Device Identity**: Register and manage IoT devices and smart gadgets
- **Robot Identity**: Advanced identity management for robotic systems
- **Multi-language Support**: Full Arabic and English localization

### Wallet & Payments
- **Pi Wallet Integration**: Native Pi cryptocurrency wallet
- **Secure Transactions**: Send and receive Pi with advanced security
- **Transaction History**: Complete payment records and analytics
- **QR Code Support**: Easy payment scanning and generation

### Security Features
- **Biometric Authentication**: Fingerprint and face recognition
- **Two-Factor Authentication (2FA)**: Enhanced account security
- **Backup & Recovery**: Secure backup with seed phrases
- **End-to-End Encryption**: All data encrypted at rest and in transit

### Advanced Features
- **AI Assistant**: Intelligent chatbot for user support
- **OCR Document Scanning**: Extract and verify identity documents
- **Analytics Dashboard**: Comprehensive activity and usage statistics
- **Settings & Customization**: Personalized experience with theme support

## Pi Network Compliance

This app is fully compliant with Pi Network Developer Portal requirements:

✓ **Authentication**: Uses only Pi Network Authentication SDK  
✓ **Payments**: All transactions in Pi cryptocurrency  
✓ **No External Login**: Email and third-party authentication removed  
✓ **Professional UI**: Modern, responsive interface with accessibility  
✓ **Data Privacy**: Minimal data collection, user-centric design  

## Technology Stack

- **Framework**: Next.js 15 with React 19
- **Styling**: Tailwind CSS v4 with shadcn/ui components
- **Authentication**: Pi Network SDK (@pi-network/sdk)
- **Blockchain**: Pi Network Mainnet
- **TypeScript**: Full type safety
- **State Management**: React Context API
- **Internationalization**: Custom i18n with RTL support

## Getting Started

### Prerequisites
- Node.js 18+ 
- Pi Network Developer Account
- Pi App Platform API Key

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Add your Pi Network credentials to .env.local
PI_API_KEY=your_api_key_here
NEXT_PUBLIC_PI_APP_ID=your_app_id_here
```

### Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Environment Variables

```env
# Pi Network Configuration
PI_API_KEY=your_pi_api_key
NEXT_PUBLIC_PI_APP_ID=your_app_id
NEXT_PUBLIC_PI_SANDBOX=false

# App Configuration
NEXT_PUBLIC_APP_URL=https://your-app-url.com
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel Dashboard
3. Add environment variables
4. Deploy

### Register on Pi Developer Portal

1. Visit [Pi Developer Portal](https://develop.pi)
2. Complete KYC verification
3. Create new app registration
4. Submit your app URL and metadata
5. Wait for approval

## Version 2.0 Updates

### Authentication
- Removed email/password login
- Implemented Pi Authenticator SDK exclusively
- Added contextual login prompts for transactions
- Login button now in header for easy access

### User Experience
- Users can browse app without authentication
- Login required only for payments/transactions
- Improved onboarding flow
- Enhanced Arabic language support

### Security
- Strengthened authentication flow
- Added transaction verification
- Improved session management

## Support

For issues or questions:
- **Pi Network**: [Pi Developer Guide](https://pi-apps.github.io/community-developer-guide/)
- **Documentation**: See `/docs` folder
- **Issues**: Open GitHub issue

## License

MIT License - See LICENSE file for details

## Changelog

### v2.0.0 (Current)
- Pi Network Authentication SDK integration
- Removed email authentication
- Contextual login flow
- Enhanced security features
- Production-ready for Pi Developer Portal

### v1.0.0
- Initial release
- Basic identity management
- Email authentication
- Wallet integration
