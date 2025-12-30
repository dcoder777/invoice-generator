# Invoice Generator - Quick Reference Card

## 🚀 Quick Start (3 Commands)

```bash
composer install                    # Install PHPMailer
nano config.php                     # Add your SMTP credentials  
php -S localhost:8000              # Start server → http://localhost:8000
```

## 📁 Project Structure

```
invoice_generator/
├── index.html              ← Main application
├── send-invoice.php        ← Backend API
├── config.php              ← SMTP settings (EDIT THIS!)
├── assets/
│   ├── css/style.css      ← Styling
│   └── js/app.js          ← jQuery logic
├── data/
│   └── invoices.json      ← Saved invoices
└── invoices/              ← Generated PDFs
```

## 🔧 Essential Configuration

**Edit config.php:**
```php
'smtp_host' => 'smtp.gmail.com',
'smtp_username' => 'your-email@gmail.com',
'smtp_password' => 'your-app-password',  // NOT your regular password!
'from_email' => 'your-email@gmail.com',
'from_name' => 'Your Company',
```

## 📧 Email Service Quick Setup

### Gmail (Most Popular)
1. Enable 2-Step Verification: https://myaccount.google.com/security
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use the 16-character password in config.php

### Mailtrap (Testing - Recommended)
```php
'smtp_host' => 'smtp.mailtrap.io',
'smtp_port' => 2525,
'smtp_username' => 'your_mailtrap_username',
'smtp_password' => 'your_mailtrap_password',
```
Sign up: https://mailtrap.io/

## 🛠️ Common Commands

```bash
# Installation
composer install                           # Install dependencies
./setup.sh                                # Run setup script

# Running
php -S localhost:8000                     # Development server
php -S 0.0.0.0:8000                       # Allow network access

# Maintenance
cat data/invoices.json | head -50         # View recent invoices
ls -lh invoices/                          # List generated PDFs
tail -f php_errors.log                    # Monitor errors

# Troubleshooting
chmod 755 data/ invoices/                 # Fix permissions
echo "[]" > data/invoices.json           # Reset invoice data
composer update                           # Update dependencies
```

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Email not sending | Check config.php, use App Password for Gmail |
| PDF not generating | Check browser console, verify internet connection |
| Permission denied | `chmod 755 data/ invoices/` |
| Composer not found | Install: `curl -sS https://getcomposer.org/installer \| php` |
| Data not saving | Check if invoices.json exists and is writable |

## 📝 Application Flow

```
1. User fills form
2. Click "Preview" → See invoice
3. Click "Generate & Send"
   → PDF created (client-side)
   → Sent to PHP backend
   → Saved to JSON + Disk
   → Emailed to client
4. Success! ✓
```

## 🔒 Security Checklist

- [x] Input validation (frontend & backend)
- [x] XSS prevention
- [x] Email validation
- [x] File size limits (5MB)
- [x] Secure file uploads
- [x] File locking for JSON writes
- [x] Config file in .gitignore

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| **README.md** | Complete documentation |
| **SETUP_GUIDE.md** | Step-by-step installation |
| **PROJECT_SUMMARY.md** | Technical overview |
| **CHANGELOG.md** | Version history |
| **QUICK_REFERENCE.md** | This file! |

## 💡 Pro Tips

1. **Test First**: Use Mailtrap before sending real emails
2. **Backup Data**: Regularly backup `data/invoices.json`
3. **Use HTTPS**: Always use SSL in production
4. **Monitor Logs**: Check `php_errors.log` for issues
5. **Set Permissions**: 755 for directories, 644 for files

## 🎨 Customization Quick Guide

### Change Colors
Edit `assets/css/style.css` → Search for `#3498db` (primary blue)

### Change Invoice Layout
Edit `assets/js/app.js` → `generateInvoiceHTML()` function

### Change Email Template
Edit `send-invoice.php` → `generateEmailBody()` function

### Add Company Logo
1. Add logo file to `assets/` folder
2. Update invoice HTML in `generateInvoiceHTML()`
3. Add logo img tag: `<img src="assets/logo.png" width="150">`

## 📊 Key Files & Line Counts

| File | Lines | Purpose |
|------|-------|---------|
| index.html | 116 | Main interface |
| app.js | 469 | Application logic |
| style.css | 371 | Styling |
| send-invoice.php | 331 | Backend API |
| **Total** | **1,287** | **Complete app** |

## 🌐 Browser Support

✓ Chrome 90+  
✓ Firefox 88+  
✓ Safari 14+  
✓ Edge 90+  
✓ Opera 76+

## 📞 Quick Support

1. Check browser console (F12) for JavaScript errors
2. Check `php_errors.log` for PHP errors
3. Verify all dependencies installed: `composer install`
4. Test email config with Mailtrap first
5. Review documentation: README.md and SETUP_GUIDE.md

---

## 🎯 First Invoice Test (5 Minutes)

```bash
# 1. Install & Configure (2 min)
composer install
nano config.php  # Add SMTP credentials

# 2. Start Server (30 sec)
php -S localhost:8000

# 3. Create Invoice (2 min)
# Open http://localhost:8000
# Fill: Name, Email, Item details
# Click "Generate & Send Invoice"

# 4. Verify (30 sec)
# Check email inbox
# Check data/invoices.json
# Check invoices/ folder

# ✓ Done!
```

---

**Need more help?** → See [SETUP_GUIDE.md](SETUP_GUIDE.md)  
**Technical details?** → See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)  
**Full docs?** → See [README.md](README.md)

---

**Version 1.0.0** | Built with ❤️ using HTML, CSS, JS (jQuery), and PHP
