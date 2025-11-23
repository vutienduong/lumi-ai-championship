# Database Scripts

This directory contains database initialization and migration scripts for the Lumi AI Companion application.

## Files

- **init-db.sql** - Complete database schema initialization script

## Usage

### Using psql (PostgreSQL)

```bash
# Connect to your PostgreSQL database
psql -U your_username -d your_database

# Run the initialization script
\i backend/mcp-server/scripts/init-db.sql
```

### Using Raindrop SmartSQL

If using Raindrop's SmartSQL, the schema is defined in `/infra/raindrop.config.json`.
The SQL script can be used as a reference or for manual database setup.

### Using Docker

```bash
# If using Docker for local development
docker exec -i your_postgres_container psql -U postgres -d lumi_db < backend/mcp-server/scripts/init-db.sql
```

## Schema Overview

The database includes 6 main tables:

1. **users** - User accounts and profiles
2. **work_events** - Engineering events (PRs, incidents, deployments)
3. **care_sessions** - Emotional support session records
4. **mood_daily** - Daily mood tracking entries
5. **shopping_requests** - Shopping queries from users
6. **shopping_suggestions** - Product recommendations

## Sample Data

The initialization script includes sample data for testing:
- 1 demo user (demo@lumi.ai)
- 5 work events
- 1 care session
- 3 mood entries
- 1 shopping request with 2 product suggestions

## Security Notes

- Remember to change default user IDs and credentials in production
- Apply appropriate database user permissions
- Use environment variables for database connections
- Enable SSL for database connections in production
