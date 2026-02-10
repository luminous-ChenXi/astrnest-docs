#  Deployment Guide

AstrNest provides multiple deployment options to suit your specific needs:

## Deployment Method Comparison

| Method | Use Case | Complexity | Recommendation | Status |
|--------|----------|------------|----------------|--------|
| [Docker Deployment](./docker.md) | Containerized, Quick Deployment | 2/5 | 5/5 | Yes Available |
| [Recommended Deployment](./recommended.md) | Production, Team Use | 2/5 | 4/5 | Yes Available |
| Direct Deployment | Development, Learning, Testing | 3/5 | 2/5 |  Code Pending |
| Serverless Deployment | Cloud Native, Elastic Scaling | 4/5 | 2/5 | 🚧 In Development |

## System Requirements

- **Java**: JDK 21+
- **Node.js**: 18+
- **MySQL**: 8.0+
- **Memory**: At least 2GB
- **Disk Space**: At least 5GB

## Quick Selection

- **For Beginners**: Recommended to use [Docker Deployment](./docker.md), simple and fast
- **For Production**: Strongly recommend [Recommended Deployment](./recommended.md), stable and reliable
- **For Development**: Currently recommend using Docker deployment for development and debugging

> Warning: **Note**: The current project directory is missing backend and frontend source code, direct deployment is temporarily unavailable.

Choose the deployment method that best fits your needs and start using AstrNest!