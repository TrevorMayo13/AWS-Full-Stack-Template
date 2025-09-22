# Getting Started Guide

This guide will help you get the full-stack AWS application running locally and deployed to AWS.

## 🎯 Prerequisites Checklist

Before starting, make sure you have:

- [ ] **Node.js 18+** and npm installed
- [ ] **Docker** with **Docker Compose** installed and running
- [ ] **AWS CLI** configured (for production deployment)
- [ ] **Terraform** 1.0+ installed (for infrastructure)
- [ ] **Git** installed

### Installation Links

- [Node.js](https://nodejs.org/) - Download and install LTS version
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) - Install for your OS
- [AWS CLI](https://aws.amazon.com/cli/) - Install and configure
- [Terraform](https://www.terraform.io/downloads) - Install latest version

## 🚀 Option 1: Quick Start (Automated)

The fastest way to get started is using our automated setup script:

```bash
# Clone the repository
git clone <repository-url>
cd full-stack-aws-app

# Run the automated setup (this will install dependencies and set up the database)
./scripts/local-dev.sh

# Start the development environment
npm run dev
```

That's it! Your application will be running at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## 🛠️ Option 2: Manual Setup

If you prefer to understand each step:

### Step 1: Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd full-stack-aws-app

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 2: Environment Configuration

```bash
# Copy the environment template
cp .env.example .env

# Edit the .env file (optional - defaults work for local development)
nano .env
```

### Step 3: Start Database Services

```bash
# Start MySQL and Redis with Docker
docker compose up -d

# Check that services are running
docker compose ps

# Wait for MySQL to fully start (about 30 seconds)
sleep 30
```

### Step 4: Initialize Database

```bash
# Run database migrations
cd backend
npm run db:migrate

# Seed with demo data
npm run db:seed
cd ..
```

### Step 5: Start Development Servers

```bash
# Option A: Start both frontend and backend together
npm run dev

# Option B: Start them separately in different terminals
npm run frontend:dev  # Terminal 1
npm run backend:dev   # Terminal 2
```

## 🧪 Testing Your Setup

### 1. Check Health Status
Visit http://localhost:3001/health - you should see a healthy status response.

### 2. Test Frontend
Visit http://localhost:5173 - you should see the application login page.

### 3. Test Authentication
Use the demo accounts:
- Email: `demo@example.com`
- Password: `password123`

### 4. Test API
Try this curl command:
```bash
curl http://localhost:3001/health
```

## 🌐 Deploying to AWS

### Prerequisites for AWS Deployment

1. **AWS Account**: You need an active AWS account
2. **AWS CLI Configured**: Run `aws configure` and provide:
   - AWS Access Key ID
   - AWS Secret Access Key
   - Default region (e.g., us-east-1)
   - Output format (json)

3. **Verify AWS Access**:
   ```bash
   aws sts get-caller-identity
   ```

### Deployment Steps

1. **Update Configuration**:
   ```bash
   # Edit the environment configuration
   nano infrastructure/environments/dev.tfvars

   # Update passwords, domain names, etc.
   ```

2. **Deploy Infrastructure**:
   ```bash
   # Deploy to development environment
   ./scripts/deploy.sh dev

   # Or for production
   ./scripts/deploy.sh prod
   ```

3. **Wait for Deployment**:
   The deployment takes about 10-15 minutes. You'll see progress updates in the terminal.

4. **Access Your Deployed Application**:
   After deployment, the script will show you the URLs for your application.

## 🚨 Common Issues and Solutions

### Issue: Docker Containers Won't Start

```bash
# Solution: Reset Docker environment
docker compose down -v
docker system prune -f
docker compose up -d
```

### Issue: Database Connection Failed

```bash
# Check if MySQL is running
docker compose ps

# Check MySQL logs
docker compose logs mysql

# Restart MySQL if needed
docker compose restart mysql
```

### Issue: Frontend Build Errors

```bash
# Clear and reinstall frontend dependencies
cd frontend
rm -rf node_modules package-lock.json
npm install
cd ..
```

### Issue: Permission Denied on Scripts

```bash
# Make scripts executable
chmod +x scripts/*.sh
```

### Issue: Port Already in Use

```bash
# Check what's using the ports
lsof -i :3001  # Backend port
lsof -i :5173  # Frontend port
lsof -i :3306  # MySQL port

# Kill processes or change ports in configuration
```

## 📱 Development Workflow

### Daily Development Routine

1. **Start your day**:
   ```bash
   # Make sure Docker is running
   docker compose ps

   # Start development if not already running
   npm run dev
   ```

2. **Making changes**:
   - Frontend changes auto-reload at http://localhost:5173
   - Backend changes auto-reload via nodemon
   - Database schema changes require running migrations

3. **Adding new features**:
   ```bash
   # Create a feature branch
   git checkout -b feature/my-new-feature

   # Develop and test locally
   npm run dev

   # Test on staging before production
   ./scripts/deploy.sh staging
   ```

### Database Changes

```bash
# Create a new migration
cd backend
npm run db:migrate

# Reset database (be careful!)
docker compose down -v
docker compose up -d
npm run db:migrate
npm run db:seed
```

### Testing

```bash
# Run frontend tests
cd frontend
npm run test

# Run backend tests
cd backend
npm run test

# Run all tests
npm run test
```

## 🎯 Next Steps

Once you have the application running:

1. **Explore the Code**:
   - Check out the frontend components in `frontend/src/components/`
   - Look at the backend API routes in `backend/src/routes/`
   - Understand the Terraform infrastructure in `infrastructure/`

2. **Customize for Your Project**:
   - Update the application name and branding
   - Add your own features and components
   - Modify the database schema for your needs

3. **Set Up Production**:
   - Configure custom domain names
   - Set up SSL certificates
   - Configure monitoring and alerts
   - Set up CI/CD pipelines

4. **Security Hardening**:
   - Change default passwords
   - Review IAM policies
   - Enable AWS CloudTrail
   - Configure backup strategies

## 🆘 Getting Help

If you run into issues:

1. **Check the logs**:
   ```bash
   # Docker logs
   npm run docker:logs

   # Backend logs
   cd backend && npm run dev

   # Frontend logs
   cd frontend && npm run dev
   ```

2. **Check our troubleshooting guide** in the main README.md

3. **Common solutions**:
   - Restart Docker: `docker compose restart`
   - Clear caches: `npm run docker:clean`
   - Reinstall dependencies: `npm install`

4. **Create an issue** on the GitHub repository with:
   - Your operating system
   - Node.js version (`node --version`)
   - Docker version (`docker --version`)
   - Error messages and logs

Happy coding! 🎉