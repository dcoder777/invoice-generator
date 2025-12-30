<?php
/**
 * Invoice Backend Handler
 * Saves invoice data to JSON file and sends email with PDF attachment
 */

// Enable error reporting for debugging (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 0); // Set to 0 in production
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/php_errors.log');

// Set response header
header('Content-Type: application/json');

// Include PHPMailer
require_once __DIR__ . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

/**
 * Main execution
 */
try {
    // Validate request method
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method');
    }
    
    // Get and validate invoice data
    if (!isset($_POST['invoiceData'])) {
        throw new Exception('Invoice data is missing');
    }
    
    $invoiceData = json_decode($_POST['invoiceData'], true);
    if (!$invoiceData) {
        throw new Exception('Invalid invoice data format');
    }
    
    // Validate required fields
    validateInvoiceData($invoiceData);
    
    // Get PDF file
    if (!isset($_FILES['invoicePDF']) || $_FILES['invoicePDF']['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('PDF file is missing or upload error occurred');
    }
    
    $pdfFile = $_FILES['invoicePDF'];
    
    // Validate PDF file
    if ($pdfFile['size'] > 5 * 1024 * 1024) { // 5MB limit
        throw new Exception('PDF file is too large (max 5MB)');
    }
    
    // Save invoice data to JSON file
    saveInvoiceData($invoiceData);
    
    // Save PDF file to disk
    $pdfPath = savePDFFile($pdfFile, $invoiceData['invoiceNumber']);
    
    // Send email with PDF attachment
    sendInvoiceEmail($invoiceData, $pdfPath);
    
    // Success response
    echo json_encode([
        'success' => true,
        'message' => 'Invoice saved and sent successfully',
        'invoiceNumber' => $invoiceData['invoiceNumber']
    ]);
    
} catch (Exception $e) {
    // Error response
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

/**
 * Validate invoice data
 */
function validateInvoiceData($data) {
    $requiredFields = ['clientName', 'clientEmail', 'invoiceNumber', 'invoiceDate'];
    
    foreach ($requiredFields as $field) {
        if (empty($data[$field])) {
            throw new Exception("Required field missing: $field");
        }
    }
    
    // Validate email
    if (!filter_var($data['clientEmail'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Invalid email address');
    }
    
    // Sanitize inputs
    $data['clientName'] = sanitizeInput($data['clientName']);
    $data['clientEmail'] = sanitizeInput($data['clientEmail']);
    $data['invoiceNumber'] = sanitizeInput($data['invoiceNumber']);
    
    // Validate items
    if (empty($data['items']) || !is_array($data['items'])) {
        throw new Exception('Invoice must contain at least one item');
    }
    
    return $data;
}

/**
 * Sanitize input to prevent XSS
 */
function sanitizeInput($input) {
    return htmlspecialchars(strip_tags(trim($input)), ENT_QUOTES, 'UTF-8');
}

/**
 * Save invoice data to JSON file
 */
function saveInvoiceData($invoiceData) {
    $dataDir = __DIR__ . '/data';
    $jsonFile = $dataDir . '/invoices.json';
    
    // Ensure data directory exists
    if (!file_exists($dataDir)) {
        if (!mkdir($dataDir, 0755, true)) {
            throw new Exception('Failed to create data directory');
        }
    }
    
    // Initialize JSON file if it doesn't exist
    if (!file_exists($jsonFile)) {
        file_put_contents($jsonFile, json_encode([], JSON_PRETTY_PRINT));
    }
    
    // Open file with lock
    $fp = fopen($jsonFile, 'c+');
    if (!$fp) {
        throw new Exception('Failed to open invoices file');
    }
    
    // Acquire exclusive lock
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        throw new Exception('Failed to lock file');
    }
    
    try {
        // Read existing data
        $fileContent = stream_get_contents($fp);
        $invoices = $fileContent ? json_decode($fileContent, true) : [];
        
        if (!is_array($invoices)) {
            $invoices = [];
        }
        
        // Add timestamp
        $invoiceData['createdAt'] = date('Y-m-d H:i:s');
        
        // Append new invoice
        $invoices[] = $invoiceData;
        
        // Write back to file
        rewind($fp);
        ftruncate($fp, 0);
        fwrite($fp, json_encode($invoices, JSON_PRETTY_PRINT));
        
        // Release lock
        flock($fp, LOCK_UN);
        fclose($fp);
        
    } catch (Exception $e) {
        flock($fp, LOCK_UN);
        fclose($fp);
        throw $e;
    }
}

/**
 * Save PDF file to disk
 */
function savePDFFile($pdfFile, $invoiceNumber) {
    $invoicesDir = __DIR__ . '/invoices';
    
    // Ensure invoices directory exists
    if (!file_exists($invoicesDir)) {
        if (!mkdir($invoicesDir, 0755, true)) {
            throw new Exception('Failed to create invoices directory');
        }
    }
    
    // Sanitize filename
    $safeFilename = preg_replace('/[^A-Za-z0-9\-_]/', '_', $invoiceNumber) . '.pdf';
    $destinationPath = $invoicesDir . '/' . $safeFilename;
    
    // Move uploaded file
    if (!move_uploaded_file($pdfFile['tmp_name'], $destinationPath)) {
        throw new Exception('Failed to save PDF file');
    }
    
    // Set file permissions
    chmod($destinationPath, 0644);
    
    return $destinationPath;
}

/**
 * Send invoice email with PDF attachment
 */
function sendInvoiceEmail($invoiceData, $pdfPath) {
    // Load email configuration
    $config = loadEmailConfig();
    
    if (!$config) {
        throw new Exception('Email configuration not found. Please set up config.php');
    }
    
    $mail = new PHPMailer(true);
    
    try {
        // SMTP Configuration
        $mail->isSMTP();
        $mail->Host = $config['smtp_host'];
        $mail->SMTPAuth = true;
        $mail->Username = $config['smtp_username'];
        $mail->Password = $config['smtp_password'];
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = $config['smtp_port'];
        
        // Recipients
        $mail->setFrom($config['from_email'], $config['from_name']);
        $mail->addAddress($invoiceData['clientEmail'], $invoiceData['clientName']);
        
        // Optional: Add reply-to
        if (isset($config['reply_to_email'])) {
            $mail->addReplyTo($config['reply_to_email'], $config['reply_to_name'] ?? '');
        }
        
        // Attach PDF
        $mail->addAttachment($pdfPath);
        
        // Email content
        $mail->isHTML(true);
        $mail->Subject = 'Invoice ' . $invoiceData['invoiceNumber'];
        
        $mail->Body = generateEmailBody($invoiceData);
        $mail->AltBody = generateEmailBodyText($invoiceData);
        
        // Send email
        $mail->send();
        
    } catch (Exception $e) {
        throw new Exception('Email sending failed: ' . $mail->ErrorInfo);
    }
}

/**
 * Generate HTML email body
 */
function generateEmailBody($data) {
    $html = '
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #3498db; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .footer { padding: 20px; text-align: center; font-size: 12px; color: #777; }
            .invoice-details { background-color: white; padding: 15px; margin: 15px 0; border-left: 4px solid #3498db; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Invoice</h1>
            </div>
            <div class="content">
                <p>Dear ' . htmlspecialchars($data['clientName']) . ',</p>
                <p>Thank you for your business. Please find attached your invoice.</p>
                
                <div class="invoice-details">
                    <p><strong>Invoice Number:</strong> ' . htmlspecialchars($data['invoiceNumber']) . '</p>
                    <p><strong>Date:</strong> ' . htmlspecialchars($data['invoiceDate']) . '</p>
                    <p><strong>Total Amount:</strong> $' . number_format($data['grandTotal'], 2) . '</p>
                </div>
                
                <p>If you have any questions regarding this invoice, please don\'t hesitate to contact us.</p>
                <p>Best regards,<br>Your Company Name</p>
            </div>
            <div class="footer">
                <p>This is an automated email. Please do not reply directly to this message.</p>
            </div>
        </div>
    </body>
    </html>
    ';
    
    return $html;
}

/**
 * Generate plain text email body
 */
function generateEmailBodyText($data) {
    $text = "Dear {$data['clientName']},\n\n";
    $text .= "Thank you for your business. Please find attached your invoice.\n\n";
    $text .= "Invoice Number: {$data['invoiceNumber']}\n";
    $text .= "Date: {$data['invoiceDate']}\n";
    $text .= "Total Amount: $" . number_format($data['grandTotal'], 2) . "\n\n";
    $text .= "If you have any questions regarding this invoice, please don't hesitate to contact us.\n\n";
    $text .= "Best regards,\nYour Company Name\n";
    
    return $text;
}

/**
 * Load email configuration
 */
function loadEmailConfig() {
    $configFile = __DIR__ . '/config.php';
    
    if (file_exists($configFile)) {
        return require $configFile;
    }
    
    return null;
}
?>
