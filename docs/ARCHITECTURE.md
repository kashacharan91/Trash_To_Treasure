# System Architecture - Plastic Collection & Reward Ecosystem

## High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER INTERFACES                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│  Citizen App (PWA)    │  Recycling Center Portal  │  Admin Dashboard  │ Sponsor Portal   │
│  (Next.js)            │  (Next.js)                │  (React)          │ (React)          │
└─────────────────────────────────────────────────────────────────────────────┘
                                        ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                        API GATEWAY & LOAD BALANCER                          │
│                   (Nginx + Rate Limiting + CORS)                            │
└─────────────────────────────────────────────────────────────────────────────┘
                                        ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                         REST API SERVICE LAYER                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │  Auth Service    │  │  User Service    │  │  Submission API  │          │
│  │  - JWT tokens    │  │  - Profile       │  │  - Upload        │          │
│  │  - OTP/OAuth2    │  │  - Rewards       │  │  - Process       │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │  Admin API       │  │  Reporting API   │  │  Gamification    │          │
│  │  - User Mgmt     │  │  - Analytics     │  │  - Badges        │          │
│  │  - Campaigns     │  │  - Metrics       │  │  - Leaderboard   │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
│                         (Node.js + Express)                                  │
└─────────────────────────────────────────────────────────────────────────────┘
                    ↓                               ↓
        ┌─────────────────────┐      ┌─────────────────────┐
        │   AUTH MIDDLEWARE   │      │  VERIFICATION LAYER │
        │  - JWT Validation   │      │  - Image Verify     │
        │  - RBAC             │      │  - AI Processing    │
        └─────────────────────┘      └─────────────────────┘
                    ↓                               ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                          AI & ML SERVICES LAYER                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐  │
│  │  Plastic Detection   │  │  Fraud Detection     │  │  Environmental   │  │
│  │  (TensorFlow)        │  │  (Anomaly Detection) │  │  Impact Calc     │  │
│  │  - PET, HDPE, PVC    │  │  - Duplicate Check   │  │  - CO2 Saved     │  │
│  │  - LDPE, PP, PS      │  │  - Behavior Pattern  │  │  - Energy Saved  │  │
│  │  - Confidence Score  │  │  - Image Analysis    │  │  - Water Saved   │  │
│  └──────────────────────┘  └──────────────────────┘  └──────────────────┘  │
│                      (Python + OpenCV + ML Models)                          │
└─────────────────────────────────────────────────────────────────────────────┘
                    ↓                               ↓
        ┌──────────────────────────┐    ┌───────────────────┐
        │   CACHE LAYER            │    │  MESSAGE BROKER   │
        │  (Redis)                 │    │  (RabbitMQ/Kafka) │
        │  - Session Cache         │    │  - Job Queue      │
        │  - Leaderboard           │    │  - Events         │
        │  - Rate Limit Counters   │    │  - Notifications  │
        └──────────────────────────┘    └───────────────────┘
                    ↓                               ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATA PERSISTENCE LAYER                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐              ┌──────────────────────┐             │
│  │   PostgreSQL DB      │              │   AWS S3 Storage     │             │
│  │  - User Data         │              │   - User Photos      │             │
│  │  - Submissions       │              │   - Verification     │             │
│  │  - Transactions      │              │   - Documents        │             │
│  │  - Analytics         │              │   - Reports          │             │
│  └──────────────────────┘              └──────────────────────┘             │
│          (RDS)                                 (Cloud Storage)               │
└─────────────────────────────────────────────────────────────────────────────┘
                    ↓
        ┌──────────────────────────┐
        │   EXTERNAL SERVICES      │
        │  - Google Maps API       │
        │  - Razorpay/Stripe       │
        │  - SMS/Email Providers   │
        │  - Google OAuth2         │
        └──────────────────────────┘
```

## Detailed Component Architecture

### 1. Frontend Layer
- **User PWA (Next.js)**: Responsive progressive web app for citizens
- **Recycling Center Dashboard**: Portal for center managers
- **Admin Dashboard**: Separate React SPA for administrators
- **Sponsor Portal**: Web application for corporate sponsors

### 2. API Gateway
- **Nginx Reverse Proxy** with load balancing
- Rate limiting (Redis-backed)
- CORS & security headers
- SSL/TLS termination

### 3. Backend Services (Microservices Pattern)
- **Authentication Service**: JWT, OAuth2, OTP verification
- **User Service**: Profile, wallet, points management
- **Submission Service**: Plastic upload, validation, processing
- **Verification Service**: AI-powered validation
- **Reward Service**: Points calculation, redemptions
- **Analytics Service**: Reports, leaderboard calculations
- **Admin Service**: User & content management
- **Notification Service**: Push, email, SMS

### 4. AI/ML Pipeline
- **Image Processing**: OpenCV for quality check
- **Plastic Detection**: TensorFlow/PyTorch model
- **Fraud Detection**: Anomaly detection algorithms
- **Environmental Impact**: Calculation engine

### 5. Data Layer
- **PostgreSQL**: Primary relational database
- **Redis**: Caching, sessions, rate limiting
- **AWS S3**: Image and document storage
- **Elasticsearch**: (Optional) Full-text search

### 6. Background Jobs
- **RabbitMQ/Kafka**: Async task queue
- **Workers**: Image processing, notifications, calculations

### 7. External Integrations
- **Google Maps API**: Location services
- **Payment Gateway**: Razorpay for UPI/rewards
- **SMS/Email**: Twilio, SendGrid
- **OAuth**: Google login

## Data Flow Diagram

```
User Submits Plastic
        ↓
[Frontend validates & compresses image]
        ↓
[POST /api/plastic/submit with photo]
        ↓
[Authentication Middleware - Verify JWT]
        ↓
[Submission Controller]
        ├→ Store photo → AWS S3
        ├→ Queue image for AI processing → RabbitMQ
        └→ Create submission record → PostgreSQL (status: pending)
        ↓
[Return submission_id to user]
        ↓
[Background Worker - AI Processing]
        ├→ Download image from S3
        ├→ Run plastic detection model
        ├→ Run fraud detection
        ├→ Calculate confidence scores
        └→ Update submission with AI results
        ↓
[Recycling Center Portal]
        ├→ View pending submissions
        ├→ Scan user QR code (track in QR_CODE_SCANS)
        ├→ Verify weight with IoT sensor
        ├→ Upload verification photo
        └→ Approve/Reject submission
        ↓
[If Approved]
        ├→ Calculate points (weight_kg * 10)
        ├→ Update user.current_points
        ├→ Create transaction record
        ├→ Check for badge eligibility
        ├→ Update impact metrics
        └→ Send notification to user
        ↓
[User Can Redeem Points]
        ├→ Browse rewards catalog
        ├→ Select reward
        └→ Create redemption record
        ↓
[Admin/Sponsor Reviews & Completes]
        └→ UPI transfer or coupon delivery
```

## Security Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                            │
├──────────────────────────────────────────────────────────────────┤
│  Layer 1: Network Security                                       │
│  ├─ HTTPS/TLS                                                    │
│  ├─ DDoS Protection (AWS Shield)                                 │
│  └─ Web Application Firewall                                     │
│                                                                   │
│  Layer 2: API Security                                           │
│  ├─ API Key + JWT Authentication                                │
│  ├─ Rate Limiting (Redis)                                        │
│  ├─ Input Validation & Sanitization                              │
│  └─ CORS Configuration                                           │
│                                                                   │
│  Layer 3: Data Security                                          │
│  ├─ Password Hashing (bcrypt)                                    │
│  ├─ Encrypted Fields (bank details, OTP)                         │
│  ├─ Database encryption at rest                                  │
│  └─ Database access via private VPC                              │
│                                                                   │
│  Layer 4: Application Security                                   │
│  ├─ Role-based Access Control (RBAC)                             │
│  ├─ Image verification + watermark detection                     │
│  ├─ Fraud detection models                                       │
│  └─ Audit logging for all admin actions                          │
│                                                                   │
│  Layer 5: Infrastructure Security                                │
│  ├─ VPC Isolate services                                         │
│  ├─ Security groups with least privilege                         │
│  ├─ Secrets management (AWS Secrets Manager)                     │
│  └─ CloudTrail audit logs                                        │
└──────────────────────────────────────────────────────────────────┘
```

## Scalability Design

```
┌────────────────────────────────────────────────────────┐
│         HORIZONTAL SCALING ARCHITECTURE               │
├────────────────────────────────────────────────────────┤
│                                                         │
│  AWS Load Balancer (ALB)                               │
│         │                                               │
│         ├─→ Backend Instance 1 (Node.js)               │
│         ├─→ Backend Instance 2 (Node.js)               │
│         ├─→ Backend Instance 3 (Node.js)               │
│         └─→ Auto Scaling Group (2-10 instances)        │
│                                                         │
│  Redis Cluster (Master-Slave Replication)              │
│  PostgreSQL (Primary + 2 Read Replicas)                │
│  AWS S3 (Global Distribution via CloudFront)           │
│  RabbitMQ Cluster (3+ nodes for HA)                    │
│                                                         │
│  Kubernetes Ready:                                      │
│  └─ Docker containers for all services                 │
│     Helm charts for orchestration                      │
│     HPA (Horizontal Pod Autoscaler)                    │
└────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     PRODUCTION DEPLOYMENT                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Route 53 (DNS Management)                                       │
│         │                                                         │
│         ├─→ Citizen App → Vercel (Frontend Hosting)             │
│         ├─→ Admin Portal → Vercel (Frontend Hosting)            │
│         ├─→ API → AWS ECS/EC2 (Backend)                         │
│         └─→ AI Services → AWS SageMaker / EC2 GPU Instances     │
│                                                                   │
│  AWS RDS (PostgreSQL)                                            │
│  - Multi-AZ deployment for high availability                     │
│  - Automated backups & snapshots                                 │
│  - Read replicas for reporting queries                           │
│                                                                   │
│  AWS S3 + CloudFront                                             │
│  - Global distribution of images                                 │
│  - Lifecycle policies for old data                               │
│  - Server-side encryption                                        │
│                                                                   │
│  ElastiCache (Redis)                                             │
│  - Multi-AZ, automatic failover                                  │
│  - AOF persistence                                               │
│  - Subnet groups for VPC isolation                               │
│                                                                   │
│  VPC Architecture:                                               │
│  - Public subnets: ALB, NAT Gateway                              │
│  - Private subnets: Backend, Database, Redis                     │
│  - Security groups with strict ingress rules                     │
└─────────────────────────────────────────────────────────────────┘
```

## Disaster Recovery Plan

```
RTO (Recovery Time Objective): 1 hour
RPO (Recovery Point Objective): 15 minutes

Backup Strategy:
├─ Database: Automated daily snapshots (30-day retention)
├─ S3: Cross-region replication enabled
├─ Configuration: Version controlled in Git
└─ Images: Regular S3 backups to secondary region

Failover Plan:
├─ Primary Region: us-east-1
├─ Secondary Region: eu-west-1 (standby)
├─ Automated Route 53 health checks
└─ Manual or automated failover activation
```

This architecture is designed to be highly scalable, secure, and maintainable for a platform serving millions of citizens and transactions.
