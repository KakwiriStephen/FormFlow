# 🚀 Deployment Guide

## Production Deployment

### Backend (Django + DRF)

#### 1. Environment Setup
```bash
# Create production environment
python -m venv venv_prod
source venv_prod/bin/activate
pip install -r requirements.txt
```

#### 2. Database Configuration
```bash
# For PostgreSQL
pip install psycopg2-binary

# Update settings.py
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'onboarding_db',
        'USER': 'your_user',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

#### 3. Environment Variables
```bash
# .env.production
SECRET_KEY=your-production-secret-key
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DATABASE_URL=postgresql://user:password@localhost:5432/onboarding_db
CELERY_BROKER_URL=redis://localhost:6379/0
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
```

#### 4. Static Files
```bash
python manage.py collectstatic
```

#### 5. Gunicorn Configuration
```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn
gunicorn --bind 0.0.0.0:8000 onboarding_system.wsgi:application
```

### Frontend (Next.js)

#### 1. Build for Production
```bash
cd frontend
npm run build
```

#### 2. Environment Variables
```bash
# .env.production
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

#### 3. Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Infrastructure

#### 1. Redis Setup
```bash
# Ubuntu/Debian
sudo apt install redis-server
sudo systemctl enable redis
sudo systemctl start redis

# Or use Redis Cloud
# https://redis.com/try-free/
```

#### 2. Database Setup
```bash
# PostgreSQL
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb onboarding_db
sudo -u postgres createuser --interactive
```

#### 3. Nginx Configuration
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Docker Deployment

#### 1. Backend Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["gunicorn", "--bind", "0.0.0.0:8000", "onboarding_system.wsgi:application"]
```

#### 2. Frontend Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

#### 3. Docker Compose
```yaml
version: '3.8'
services:
  redis:
    image: redis:alpine
    ports:
      - "6379:6379"

  db:
    image: postgres:13
    environment:
      POSTGRES_DB: onboarding_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    depends_on:
      - db
      - redis
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/onboarding_db
      - CELERY_BROKER_URL=redis://redis:6379/0

  celery:
    build: ./backend
    command: celery -A onboarding_system worker --loglevel=info
    depends_on:
      - db
      - redis

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000

volumes:
  postgres_data:
```

### Monitoring & Maintenance

#### 1. Log Management
```bash
# Backend logs
tail -f /var/log/onboarding/backend.log

# Celery logs
tail -f /var/log/onboarding/celery.log

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

#### 2. Database Backup
```bash
# PostgreSQL backup
pg_dump onboarding_db > backup_$(date +%Y%m%d).sql

# Restore
psql onboarding_db < backup_20231201.sql
```

#### 3. Health Checks
```bash
# API health check
curl http://localhost:8000/api/public/

# Frontend health check
curl http://localhost:3000/

# Redis health check
redis-cli ping
```

### Security Checklist

- [ ] Change default admin password
- [ ] Use HTTPS in production
- [ ] Configure CORS properly
- [ ] Set up firewall rules
- [ ] Enable database encryption
- [ ] Regular security updates
- [ ] Monitor failed login attempts
- [ ] Backup strategy in place

### Performance Optimization

#### 1. Database
- Add indexes for frequently queried fields
- Use connection pooling
- Consider read replicas for high read volume

#### 2. Caching
- Redis for session storage
- CDN for static files
- API response caching

#### 3. Background Tasks
- Scale Celery workers based on load
- Use message queues for high volume
- Monitor task queue length

### Scaling Considerations

#### Horizontal Scaling
- Multiple Django instances behind load balancer
- Multiple Celery workers
- Database read replicas
- Redis cluster for high availability

#### Vertical Scaling
- Increase server resources
- Optimize database queries
- Use faster storage (SSD)
- Increase memory for caching
