#!/bin/bash

# Setup script for new features
# This script sets up the organization management, enhanced signup, and improved matching features

echo "🚀 Setting up new HackMate features..." echo""

# Step 1: Generate Prisma Client
echo "📦 Step 1: Generating Prisma Client..."
npx prisma generate
if [ $? -eq 0 ]; then
    echo "✅ Prisma Client generated successfully"
else
    echo "❌ Failed to generate Prisma Client"
    exit 1
fi
echo ""

# Step 2: Run Database Migration
echo "🗄️  Step 2: Running database migration..."
npx prisma migrate deploy
if [ $? -eq 0 ]; then
    echo "✅ Database migration completed successfully"
else
    echo "❌ Failed to run migration" echo"💡 Try running: npx prisma migrate dev"
    exit 1
fi
echo ""

# Step 3: Update existing users (optional)
echo "👥 Step 3: Updating existing users..." echo"This will mark users with complete profiles as profileCompleted=true" read -p"Do you want to update existing users? (y/n) "-n 1 -r echo""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npx prisma db execute --stdin <<SQL
UPDATE users 
SET "profileCompleted" = true 
WHERE bio IS NOT NULL 
  AND location IS NOT NULL 
  AND EXISTS (SELECT 1 FROM user_skills WHERE user_skills."userId" = users.id);
SQL
    echo "✅ Existing users updated"
fi
echo ""

# Step 4: Generate embeddings for users without them
echo "🤖 Step 4: Generating embeddings..." echo"This may take a while depending on the number of users..." read -p"Do you want to generate embeddings now? (y/n) "-n 1 -r echo""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run embeddings:generate
    echo "✅ Embeddings generated"
else
    echo "⏭️  Skipped embedding generation" echo"💡 Run 'npm run embeddings:generate' later to generate embeddings"
fi
echo ""

# Step 5: Verify setup
echo "🔍 Step 5: Verifying setup..."
npx prisma validate
echo "✅ Schema verified"
echo "" echo"🎉 Setup complete!" echo"" echo"📚 Next steps:" echo"1. Review NEW_FEATURES_DOCUMENTATION.md for detailed information" echo"2. Test the new features:" echo"   - Visit /organizations to see organization management" echo"   - Visit /signup to try the enhanced signup flow" echo"   - Visit /matches to test improved matching (requires completed profile)" echo"3. Update your .env file if needed" echo"" echo"🐛 Troubleshooting:" echo"- If you see TypeScript errors, restart your IDE/editor" echo"- If migrations fail, try: npx prisma migrate reset (dev only)" echo"- Check NEW_FEATURES_DOCUMENTATION.md for common issues" echo"" echo"Made with ❤️ by Bob"

# Made with Bob
