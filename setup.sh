#!/bin/bash

# Invoice Generator Setup Script
# This script helps set up the invoice generator application

echo "=========================================="
echo "Invoice Generator - Setup Script"
echo "=========================================="
echo ""

# Check if PHP is installed
if ! command -v php &> /dev/null; then
    echo "❌ PHP is not installed. Please install PHP 7.4 or higher."
    exit 1
fi

PHP_VERSION=$(php -r "echo PHP_VERSION;")
echo "✓ PHP version: $PHP_VERSION"

# Check if Composer is installed
if ! command -v composer &> /dev/null; then
    echo "❌ Composer is not installed."
    echo "Please install Composer from https://getcomposer.org/"
    exit 1
fi

echo "✓ Composer is installed"

# Install dependencies
echo ""
echo "Installing dependencies..."
composer install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed successfully"

# Set directory permissions
echo ""
echo "Setting directory permissions..."
chmod 755 data/
chmod 755 invoices/
chmod 644 data/invoices.json

echo "✓ Permissions set"

# Check if config.php exists and has been configured
if grep -q "your-email@gmail.com" config.php; then
    echo ""
    echo "⚠️  WARNING: Please configure your email settings in config.php"
    echo "   Edit config.php and add your SMTP credentials"
fi

echo ""
echo "=========================================="
echo "Setup completed successfully!"
echo "=========================================="
echo ""
echo "To run the application:"
echo "  php -S localhost:8000"
echo ""
echo "Then open your browser to:"
echo "  http://localhost:8000"
echo ""
echo "Don't forget to configure config.php with your SMTP settings!"
echo ""
