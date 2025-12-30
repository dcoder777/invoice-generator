# Invoice Generator

A simple invoice generation web application built with HTML, CSS, JavaScript (jQuery), and PHP.

## Features

- Create professional invoices with client details
- Dynamic item table (add/remove items)
- Real-time calculation of subtotal, tax, and grand total
- Live invoice preview
- Client-side PDF generation using html2pdf.js
- Email invoices automatically to clients
- Save invoice data to local JSON file
- No database required

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript, jQuery
- **Backend**: PHP (no frameworks)
- **PDF Generation**: html2pdf.js
- **Email**: PHPMailer
- **Data Storage**: JSON files

## Installation

### 1. Prerequisites

- PHP 7.4 or higher
- Composer (for PHPMailer installation)
- Web server (Apache, Nginx, or PHP built-in server)

### 2. Install Dependencies

Navigate to the project directory and install PHPMailer using Composer:

```bash
cd /home/lp84/Downloads/invoice_generator
composer install
```

### 3. Configure Email Settings

Edit `config.php` and update with your SMTP credentials:

```php
return [
    'smtp_host' => 'smtp.gmail.com',
    'smtp_port' => 587,
    'smtp_username' => 'your-email@gmail.com',
    'smtp_password' => 'your-app-password',
    'from_email' => 'your-email@gmail.com',
    'from_name' => 'Your Company Name',
];
```

#### Gmail Setup:
1. Enable 2-Step Verification in your Google Account
2. Go to https://myaccount.google.com/apppasswords
3. Generate an "App Password" for "Mail"
4. Use that 16-character password as `smtp_password`

#### For Testing (Mailtrap):
- Sign up at https://mailtrap.io/
- Use the provided SMTP credentials
- This catches all emails without sending them

### 4. Set Permissions

Ensure the following directories are writable:

```bash
chmod 755 data/
chmod 755 invoices/
chmod 644 data/invoices.json
```

### 5. Run the Application

#### Using PHP Built-in Server:

```bash
php -S localhost:8000
```

Then open your browser and navigate to: http://localhost:8000

#### Using Apache/Nginx:

Configure your web server to serve the project directory and access via your configured domain/localhost.

## Project Structure

```
invoice_generator/
├── assets/
│   ├── css/
│   │   └── style.css          # Application styles
│   └── js/
│       └── app.js             # jQuery application logic
├── data/
│   └── invoices.json          # Stored invoice data
├── invoices/                  # Generated PDF files
├── vendor/                    # Composer dependencies (PHPMailer)
├── index.html                 # Main application page
├── send-invoice.php           # Backend handler
├── config.php                 # Email configuration
├── composer.json              # PHP dependencies
└── README.md                  # This file
```

## Usage

### Creating an Invoice

1. **Fill in Client Details**:
   - Client Name (required)
   - Client Email (required)
   - Client Address (optional)

2. **Set Invoice Information**:
   - Invoice Number (auto-generated, editable)
   - Invoice Date (defaults to today)
   - Tax Rate (optional percentage)

3. **Add Invoice Items**:
   - Click "Add Item" to add rows
   - Enter description, quantity, and rate
   - Line totals calculate automatically
   - Use "Remove" to delete unwanted rows

4. **Preview Invoice**:
   - Click "Preview Invoice" to see how it will look
   - Review all details before sending

5. **Generate & Send**:
   - Click "Generate & Send Invoice"
   - PDF is generated client-side
   - Data is saved to JSON file
   - Email is sent to client automatically

### Viewing Saved Invoices

All invoice data is saved in `data/invoices.json`. PDF files are stored in the `invoices/` directory.

## Security Features

- Frontend and backend input validation
- Email format validation
- Input sanitization to prevent XSS
- File locking (flock) for JSON writes
- PDF file size limits (5MB)
- Secure file uploads with validation

## Customization

### Changing Invoice Appearance

Edit `assets/css/style.css` to customize:
- Colors and fonts
- Invoice layout
- Print/PDF styles

### Email Template

Modify the `generateEmailBody()` function in `send-invoice.php` to customize the email content sent to clients.

### Company Information

Update the following locations:
- `config.php`: Company email and name
- `send-invoice.php`: Email body footer text
- `assets/css/style.css`: Invoice styling

## Troubleshooting

### Email Not Sending

1. Check `config.php` credentials are correct
2. For Gmail, ensure you're using an App Password
3. Check `php_errors.log` for error messages
4. Test with Mailtrap first to verify configuration

### PDF Generation Issues

1. Ensure html2pdf.js CDN is accessible
2. Check browser console for JavaScript errors
3. Try a different browser

### File Permission Errors

```bash
chmod 755 data/ invoices/
chmod 644 data/invoices.json
```

### JSON File Corruption

If `invoices.json` becomes corrupted, reset it:

```bash
echo "[]" > data/invoices.json
chmod 644 data/invoices.json
```

## Browser Support

- Chrome/Edge: ✓
- Firefox: ✓
- Safari: ✓
- Opera: ✓

## License

This project is open-source and available for personal and commercial use.

## Support

For issues or questions, please review the code comments or create an issue in your repository.
