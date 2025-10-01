# Email Setup Guide for FormFlow

## 🚀 Quick Gmail Setup (Recommended)

### Step 1: Enable 2-Factor Authentication
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Factor Authentication if not already enabled

### Step 2: Generate App Password
1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and "Other (Custom name)"
3. Enter "FormFlow App" as the name
4. Copy the generated 16-character password

### Step 3: Update Environment Variables
Create a `.env` file in the `backend/` directory:

```bash
# Email Configuration
EMAIL_HOST_USER=your-gmail@gmail.com
EMAIL_HOST_PASSWORD=your-16-character-app-password
ADMIN_EMAIL=admin@example.com
DEFAULT_FROM_EMAIL=your-gmail@gmail.com

# Database
DATABASE_URL=sqlite:///db.sqlite3

# Celery
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0

# Security
SECRET_KEY=your-secret-key-here
DEBUG=True
```

### Step 4: Update Django Settings
The settings are already configured to use these environment variables.

## 📧 Alternative: SendGrid Setup

### Step 1: Create SendGrid Account
1. Go to [SendGrid](https://sendgrid.com/)
2. Sign up for free account
3. Verify your email

### Step 2: Create API Key
1. Go to Settings > API Keys
2. Create new API Key
3. Copy the key

### Step 3: Update Environment Variables
```bash
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=apikey
EMAIL_HOST_PASSWORD=your-sendgrid-api-key
DEFAULT_FROM_EMAIL=noreply@yourdomain.com
ADMIN_EMAIL=admin@example.com
```

## 🧪 Testing Email Setup

### Test with Django Shell
```bash
cd backend
source venv/bin/activate
python manage.py shell
```

```python
from django.core.mail import send_mail
from django.conf import settings

# Test email
send_mail(
    'Test Email from FormFlow',
    'This is a test email to verify the configuration.',
    settings.DEFAULT_FROM_EMAIL,
    [settings.ADMIN_EMAIL],
    fail_silently=False,
)
```

## 📊 Email Service Comparison

| Service | Free Tier | Setup Difficulty | Best For |
|---------|-----------|------------------|----------|
| Gmail SMTP | 100/day | Easy | Development/Testing |
| SendGrid | 100/day | Medium | Production |
| Mailgun | 5,000/month (3 months) | Medium | High Volume |
| Amazon SES | 62,000/month (12 months) | Hard | Enterprise |
| Mailtrap | 100/month | Easy | Development Only |

## 🔧 Troubleshooting

### Gmail Issues
- Make sure 2FA is enabled
- Use App Password, not regular password
- Check if "Less secure app access" is disabled

### SendGrid Issues
- Verify sender email
- Check API key permissions
- Ensure domain is verified

### General Issues
- Check firewall settings
- Verify port 587 is open
- Check email quotas
