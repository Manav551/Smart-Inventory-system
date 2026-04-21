#!/bin/bash
# deploy/ec2-setup.sh
# ─────────────────────────────────────────────────────────────
# Run this script on a fresh Amazon EC2 instance (Amazon Linux 2023
# or Ubuntu 22.04) to install Node.js, clone the project, and start
# the server as a background service using PM2.
# ─────────────────────────────────────────────────────────────

set -e  # Exit immediately on error

echo "════════════════════════════════════════"
echo "  Smart Inventory — EC2 Setup Script    "
echo "════════════════════════════════════════"

# ── 1. Update OS packages ─────────────────────────────────────
echo "▶  Updating system packages…"
sudo apt-get update -y          # Ubuntu
# sudo yum update -y            # Amazon Linux 2023

# ── 2. Install Node.js 20 (LTS) via NodeSource ───────────────
echo "▶  Installing Node.js 20…"
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
# Amazon Linux: sudo dnf install -y nodejs20 npm

node --version
npm --version

# ── 3. Install PM2 globally (process manager) ─────────────────
echo "▶  Installing PM2…"
sudo npm install -g pm2

# ── 4. Clone your project (replace with your repo URL) ────────
echo "▶  Cloning project…"
cd /home/ubuntu
# git clone https://github.com/YOUR_USERNAME/smart-inventory.git
# cd smart-inventory

# OR, if you're SCP-ing the folder manually:
cd smart-inventory

# ── 5. Install dependencies ───────────────────────────────────
echo "▶  Installing npm dependencies…"
npm install --production

# ── 6. Create .env file ───────────────────────────────────────
echo "▶  Setting up .env (edit values below)…"
cat > .env << 'EOF'
PORT=3000
DB_HOST=YOUR_RDS_ENDPOINT.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=YOUR_DB_PASSWORD
DB_NAME=inventory_db
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_KEY
AWS_REGION=us-east-1
S3_BUCKET_NAME=YOUR_BUCKET_NAME
SNS_TOPIC_ARN=arn:aws:sns:us-east-1:ACCOUNT_ID:LowStockAlert
EOF

echo "⚠️  Edit .env with your real values: nano .env"

# ── 7. Start app with PM2 ─────────────────────────────────────
echo "▶  Starting app with PM2…"
pm2 start src/server.js --name "smart-inventory"
pm2 save                        # Save process list
pm2 startup                     # Auto-start on reboot

echo ""
echo "✅  Deployment complete!"
echo "   App running on http://$(curl -s ifconfig.me):3000"
echo ""
echo "Useful PM2 commands:"
echo "  pm2 logs smart-inventory   — view logs"
echo "  pm2 restart smart-inventory — restart"
echo "  pm2 stop smart-inventory    — stop"
echo "  pm2 list                    — list processes"
