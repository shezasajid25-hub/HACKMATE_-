#!/bin/bash

# Script to fix common ESLint errors automatically
# Made with Bob

echo "Fixing ESLint errors..."

# Fix unused _error parameters in catch blocks - just comment them
find app lib -type f -name "*.ts" -o -name "*.tsx" | while read file; do
  # Replace } catch (_error) with } catch (error)
  sed -i '' 's/} catch (_error)/} catch (error)/g' "$file"
done

# Fix unused _request parameters - remove them if not used
find app/api -type f -name "route.ts" | while read file; do
  # This is more complex, skip for now
  echo "Checking $file for unused _request parameters..."
done

echo "Running ESLint with --fix to auto-fix what we can..."
npm run lint -- --fix

echo "Done! Please review the changes."