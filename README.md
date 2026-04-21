# Smart Inventory Management System

AWS-powered inventory management using **Node.js + Express**, **MySQL (Amazon RDS)**, **Amazon S3**, **Amazon SNS**, hosted on **Amazon EC2**.

## Quick Start

```bash
npm install
copy .env.example .env   # Fill in your AWS credentials and RDS details
npm run dev              # http://localhost:3000
```

## Features
- ✅ Full CRUD for products
- ✅ Image upload to Amazon S3
- ✅ Low-stock email alerts via Amazon SNS
- ✅ Dark-mode web frontend (no framework)
- ✅ RESTful API (Postman-ready)
- ✅ PM2 + EC2 deployment
