#!/bin/bash
# Setup database for Calvin Portfolio

echo "Setting up Calvin Portfolio database..."

# Create schema
PGPASSWORD="2@pizzAboy" psql -h 168.110.215.216 -p 5434 -U calvin -d general_db -c "CREATE SCHEMA IF NOT EXISTS calvin_portfolio;"

if [ $? -eq 0 ]; then
    echo "✅ Schema 'calvin_portfolio' created successfully"
else
    echo "❌ Failed to create schema"
    exit 1
fi

# Grant permissions
PGPASSWORD="2@pizzAboy" psql -h 168.110.215.216 -p 5434 -U calvin -d general_db -c "GRANT ALL ON SCHEMA calvin_portfolio TO calvin;"

echo "✅ Database setup complete"
echo ""
echo "Next steps:"
echo "1. cd /home/ubuntu/.openclaw/workspace/projects/calvin-portfolio/backend"
echo "2. cp .env.example .env"
echo "3. npm install"
echo "4. npm run db:generate"
echo "5. npm run db:migrate"
