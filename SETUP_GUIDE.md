# Invoice Generator - Quick Setup Guide

## Step-by-Step Installation

### 1. Install Dependencies

```bash
cd /home/lp84/Downloads/invoice_generator
composer install
```

This will install PHPMailer from the composer.json file.

### 2. Configure Email Settings

Copy the example config and edit it:

```bash
cp config.example.php config.php
nano config.php  # or use your preferred editor
```

Update these values:
- `smtp_host`: Your SMTP server (e.g., smtp.gmail.com)
- `smtp_username`: Your email address
- `smtp_password`: Your email password or app-specific password
- `from_email`: Email address invoices will be sent from
- `from_name`: Your company name

### 3. Run the Application

**Option A: PHP Built-in Server (Recommended for testing)**

```bash
php -S localhost:8000
```

Then open: http://localhost:8000

**Option B: Using the setup script**

```bash
./setup.sh
php -S localhost:8000
```

## Gmail Configuration (Most Common)

Gmail requires an "App Password" for security:

1. Go to your Google Account: https://myaccount.google.com/
2. Enable **2-Step Verification** (Security section)
3. Generate an App Password:
   - Visit: https://myaccount.google.com/apppasswords
   - Select "Mail" as the app
   - Select your device
   - Click "Generate"
4. Copy the 16-character password
5. Use this in your `config.php`:

```php
'smtp_password' => 'abcd efgh ijkl mnop',  // Your generated app password
```

## Testing Email (Mailtrap - Recommended)

For testing without sending real emails, use Mailtrap:

1. Sign up at https://mailtrap.io/ (free tier available)
2. Get your inbox credentials
3. Update `config.php`:

```php
'smtp_host' => 'smtp.mailtrap.io',
'smtp_port' => 2525,
'smtp_username' => 'your_mailtrap_username',
'smtp_password' => 'your_mailtrap_password',
'from_email' => 'test@example.com',
'from_name' => 'Test Company',
```

All emails will be caught by Mailtrap for inspection.

## Troubleshooting

### Problem: Composer not found

**Solution:**
```bash
# Install Composer
curl -sS https://getcomposer.org/installer | php
sudo mv composer.phar /usr/local/bin/composer
```

### Problem: Permission denied errors

**Solution:**
```bash
chmod 755 data/ invoices/
chmod 644 data/invoices.json
```

### Problem: Email not sending (Gmail)

**Checklist:**
- ✓ 2-Step Verification is enabled
- ✓ Using App Password (not regular password)
- ✓ App Password has no spaces in config.php
- ✓ "Less secure app access" is NOT needed with App Passwords

### Problem: PDF not generating

**Solution:**
- Check browser console for JavaScript errors
- Ensure internet connection (html2pdf.js loads from CDN)
- Try a different browser
- Check if jQuery and html2pdf.js loaded correctly

### Problem: Data not saving

**Solution:**
```bash
# Check if invoices.json exists and is writable
ls -la data/invoices.json
# Should show: -rw-r--r--

# If not, reset it:
echo "[]" > data/invoices.json
chmod 644 data/invoices.json
```

## Directory Permissions

Ensure proper permissions:

```bash
# Set directory permissions
chmod 755 data/
chmod 755 invoices/
chmod 644 data/invoices.json

# If running on a web server, ensure web server user can write:
sudo chown -R www-data:www-data data/ invoices/  # For Apache/Nginx
```

## Using with Apache/Nginx

### Apache (.htaccess example)

Create `.htaccess` in the project root:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    
    # Protect sensitive files
    <FilesMatch "^(config\.php|composer\.(json|lock))$">
        Order allow,deny
        Deny from all
    </FilesMatch>
</IfModule>
```

### Nginx (server block example)

```nginx
server {
    listen 80;
    server_name invoices.yourdomain.com;
    root /path/to/invoice_generator;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php7.4-fpm.sock;
    }

    # Protect sensitive files
    location ~ ^/(config\.php|composer\.(json|lock)) {
        deny all;
    }
}
```

## First Invoice Test

1. Open http://localhost:8000
2. Fill in the form:
   - **Client Name:** Test Client
   - **Client Email:** your-test-email@example.com
   - **Invoice Date:** Today's date (auto-filled)
   - **Add Item:** Description: "Web Development", Qty: 1, Rate: 1000
3. Click "Preview Invoice" to see how it looks
4. Click "Generate & Send Invoice"
5. Check your email or Mailtrap inbox

## Production Deployment

### Security Checklist:

1. ✓ Update `config.php` with real credentials
2. ✓ Add `config.php` to `.gitignore` (already done)
3. ✓ Set proper file permissions (755 for dirs, 644 for files)
4. ✓ Use HTTPS (SSL certificate)
5. ✓ Disable error display in `send-invoice.php`:
   ```php
   ini_set('display_errors', 0);
   ```
6. ✓ Set up regular backups of `data/invoices.json`
7. ✓ Consider adding rate limiting for email sending
8. ✓ Review and restrict file upload sizes

## Support

If you encounter issues:

1. Check PHP error log: `tail -f php_errors.log`
2. Check browser console for JavaScript errors
3. Verify all files have correct permissions
4. Test email configuration with Mailtrap first
5. Review README.md for detailed information

## Quick Commands Reference

```bash
# Start development server
php -S localhost:8000

# Install/update dependencies
composer install
composer update

# Check PHP version
php -v

# Test email configuration
php -r "echo 'PHP is working';"

# View recent invoices
cat data/invoices.json | head -50

# Count saved invoices
cat data/invoices.json | grep -o '"invoiceNumber"' | wc -l

# List generated PDFs
ls -lh invoices/

# Clear all data (CAUTION)
echo "[]" > data/invoices.json
rm -f invoices/*.pdf
```

---

**Need Help?** Check README.md for more detailed documentation.
