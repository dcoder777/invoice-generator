/**
 * Invoice Generator Application
 * Main JavaScript file with jQuery
 */

$(document).ready(function() {
    // Initialize the application
    init();
    
    /**
     * Initialize the application
     */
    function init() {
        // Generate invoice number on load
        generateInvoiceNumber();
        
        // Set today's date
        setTodaysDate();
        
        // Add first item row
        addItemRow();
        
        // Bind event listeners
        bindEvents();
    }
    
    /**
     * Generate a unique invoice number
     */
    function generateInvoiceNumber() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        const invoiceNumber = `INV-${timestamp}-${random}`;
        $('#invoiceNumber').val(invoiceNumber);
    }
    
    /**
     * Set today's date in the date field
     */
    function setTodaysDate() {
        const today = new Date().toISOString().split('T')[0];
        $('#invoiceDate').val(today);
    }
    
    /**
     * Bind all event listeners
     */
    function bindEvents() {
        // Add item button
        $('#addItemBtn').on('click', addItemRow);
        
        // Tax rate change
        $('#taxRate').on('input', function() {
            $('#taxPercentDisplay').text($(this).val());
            calculateTotals();
        });
        
        // Preview button
        $('#previewBtn').on('click', showPreview);
        
        // Close preview button
        $('#closePreviewBtn').on('click', function() {
            $('#previewSection').hide();
        });
        
        // Generate and send invoice button
        $('#generateBtn').on('click', generateAndSendInvoice);
        
        // Item table events (using event delegation)
        $('#itemsTableBody').on('input', '.item-description, .item-quantity, .item-rate', function() {
            calculateLineTotal($(this).closest('tr'));
            calculateTotals();
        });
        
        $('#itemsTableBody').on('click', '.remove-item', function() {
            removeItemRow($(this).closest('tr'));
        });
    }
    
    /**
     * Add a new item row to the table
     */
    function addItemRow() {
        const rowHtml = `
            <tr>
                <td><input type="text" class="item-description" placeholder="Item description" required></td>
                <td><input type="number" class="item-quantity" min="1" value="1" required></td>
                <td><input type="number" class="item-rate" min="0" step="0.01" placeholder="0.00" required></td>
                <td class="item-total">$0.00</td>
                <td><button type="button" class="btn btn-danger remove-item">Remove</button></td>
            </tr>
        `;
        $('#itemsTableBody').append(rowHtml);
    }
    
    /**
     * Remove an item row from the table
     */
    function removeItemRow($row) {
        // Keep at least one row
        if ($('#itemsTableBody tr').length > 1) {
            $row.remove();
            calculateTotals();
        } else {
            showStatus('At least one item is required', 'error');
        }
    }
    
    /**
     * Calculate line total for a specific row
     */
    function calculateLineTotal($row) {
        const quantity = parseFloat($row.find('.item-quantity').val()) || 0;
        const rate = parseFloat($row.find('.item-rate').val()) || 0;
        const total = quantity * rate;
        
        $row.find('.item-total').text('$' + total.toFixed(2));
    }
    
    /**
     * Calculate all totals (subtotal, tax, grand total)
     */
    function calculateTotals() {
        let subtotal = 0;
        
        // Calculate subtotal from all rows
        $('#itemsTableBody tr').each(function() {
            const quantity = parseFloat($(this).find('.item-quantity').val()) || 0;
            const rate = parseFloat($(this).find('.item-rate').val()) || 0;
            subtotal += quantity * rate;
        });
        
        // Calculate tax
        const taxRate = parseFloat($('#taxRate').val()) || 0;
        const taxAmount = (subtotal * taxRate) / 100;
        
        // Calculate grand total
        const grandTotal = subtotal + taxAmount;
        
        // Update UI
        $('#subtotalAmount').text('$' + subtotal.toFixed(2));
        $('#taxAmount').text('$' + taxAmount.toFixed(2));
        $('#grandTotalAmount').text('$' + grandTotal.toFixed(2));
    }
    
    /**
     * Validate the form
     */
    function validateForm() {
        // Check required fields
        const clientName = $('#clientName').val().trim();
        const clientEmail = $('#clientEmail').val().trim();
        const invoiceNumber = $('#invoiceNumber').val().trim();
        const invoiceDate = $('#invoiceDate').val();
        
        if (!clientName) {
            showStatus('Client name is required', 'error');
            return false;
        }
        
        if (!clientEmail) {
            showStatus('Client email is required', 'error');
            return false;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(clientEmail)) {
            showStatus('Please enter a valid email address', 'error');
            return false;
        }
        
        if (!invoiceNumber) {
            showStatus('Invoice number is required', 'error');
            return false;
        }
        
        if (!invoiceDate) {
            showStatus('Invoice date is required', 'error');
            return false;
        }
        
        // Check if at least one item has values
        let hasValidItem = false;
        $('#itemsTableBody tr').each(function() {
            const description = $(this).find('.item-description').val().trim();
            const quantity = parseFloat($(this).find('.item-quantity').val()) || 0;
            const rate = parseFloat($(this).find('.item-rate').val()) || 0;
            
            if (description && quantity > 0 && rate > 0) {
                hasValidItem = true;
                return false; // break the loop
            }
        });
        
        if (!hasValidItem) {
            showStatus('Please add at least one valid item with description, quantity, and rate', 'error');
            return false;
        }
        
        return true;
    }
    
    /**
     * Get invoice data from form
     */
    function getInvoiceData() {
        const items = [];
        
        $('#itemsTableBody tr').each(function() {
            const description = $(this).find('.item-description').val().trim();
            const quantity = parseFloat($(this).find('.item-quantity').val()) || 0;
            const rate = parseFloat($(this).find('.item-rate').val()) || 0;
            
            if (description && quantity > 0 && rate > 0) {
                items.push({
                    description: description,
                    quantity: quantity,
                    rate: rate,
                    total: quantity * rate
                });
            }
        });
        
        const subtotal = items.reduce((sum, item) => sum + item.total, 0);
        const taxRate = parseFloat($('#taxRate').val()) || 0;
        const taxAmount = (subtotal * taxRate) / 100;
        const grandTotal = subtotal + taxAmount;
        
        return {
            clientName: $('#clientName').val().trim(),
            clientEmail: $('#clientEmail').val().trim(),
            clientAddress: $('#clientAddress').val().trim(),
            invoiceNumber: $('#invoiceNumber').val().trim(),
            invoiceDate: $('#invoiceDate').val(),
            taxRate: taxRate,
            items: items,
            subtotal: subtotal,
            taxAmount: taxAmount,
            grandTotal: grandTotal
        };
    }
    
    /**
     * Generate invoice HTML for preview and PDF
     */
    function generateInvoiceHTML(data) {
        let itemsHTML = '';
        data.items.forEach(item => {
            itemsHTML += `
                <tr>
                    <td>${escapeHtml(item.description)}</td>
                    <td style="text-align: center;">${item.quantity}</td>
                    <td style="text-align: right;">$${item.rate.toFixed(2)}</td>
                    <td style="text-align: right;">$${item.total.toFixed(2)}</td>
                </tr>
            `;
        });
        
        const html = `
            <div class="invoice-header">
                <div>
                    <div class="invoice-title">INVOICE</div>
                </div>
                <div class="invoice-info">
                    <p><strong>Invoice #:</strong> ${escapeHtml(data.invoiceNumber)}</p>
                    <p><strong>Date:</strong> ${formatDate(data.invoiceDate)}</p>
                </div>
            </div>
            
            <div class="invoice-addresses">
                <div class="bill-to">
                    <h4>Bill To:</h4>
                    <p><strong>${escapeHtml(data.clientName)}</strong></p>
                    <p>${escapeHtml(data.clientEmail)}</p>
                    ${data.clientAddress ? '<p>' + escapeHtml(data.clientAddress).replace(/\n/g, '<br>') + '</p>' : ''}
                </div>
            </div>
            
            <div class="invoice-table">
                <table>
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th style="text-align: center;">Quantity</th>
                            <th style="text-align: right;">Rate</th>
                            <th style="text-align: right;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemsHTML}
                    </tbody>
                </table>
            </div>
            
            <div class="invoice-totals">
                <div class="total-row">
                    <span>Subtotal:</span>
                    <span>$${data.subtotal.toFixed(2)}</span>
                </div>
                <div class="total-row">
                    <span>Tax (${data.taxRate}%):</span>
                    <span>$${data.taxAmount.toFixed(2)}</span>
                </div>
                <div class="total-row grand-total">
                    <span>Grand Total:</span>
                    <span>$${data.grandTotal.toFixed(2)}</span>
                </div>
            </div>
            
            <div class="invoice-footer">
                <p>Thank you for your business!</p>
            </div>
        `;
        
        return html;
    }
    
    /**
     * Show invoice preview
     */
    function showPreview() {
        if (!validateForm()) {
            return;
        }
        
        const invoiceData = getInvoiceData();
        const invoiceHTML = generateInvoiceHTML(invoiceData);
        
        $('#invoicePreview').html(invoiceHTML);
        $('#previewSection').show();
        
        // Scroll to preview
        $('html, body').animate({
            scrollTop: $('#previewSection').offset().top - 20
        }, 500);
    }
    
    /**
     * Generate PDF and send invoice
     */
    function generateAndSendInvoice() {
        if (!validateForm()) {
            return;
        }
        
        showStatus('Generating invoice PDF...', 'info');
        
        const invoiceData = getInvoiceData();
        const invoiceHTML = generateInvoiceHTML(invoiceData);
        
        // Create a temporary container for PDF generation
        const $tempContainer = $('<div>').css({
            position: 'absolute',
            left: '-9999px',
            top: '0'
        }).html(`<div class="invoice-document">${invoiceHTML}</div>`);
        
        $('body').append($tempContainer);
        
        // Configure PDF options
        const opt = {
            margin: 10,
            filename: `${invoiceData.invoiceNumber}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        // Generate PDF
        html2pdf().from($tempContainer[0]).set(opt).outputPdf('blob').then(function(pdfBlob) {
            // Remove temporary container
            $tempContainer.remove();
            
            // Send to backend
            sendInvoiceToBackend(invoiceData, pdfBlob);
        }).catch(function(error) {
            $tempContainer.remove();
            console.error('PDF generation error:', error);
            showStatus('Error generating PDF. Please try again.', 'error');
        });
    }
    
    /**
     * Send invoice data and PDF to backend
     */
    function sendInvoiceToBackend(invoiceData, pdfBlob) {
        const formData = new FormData();
        
        // Add invoice data as JSON
        formData.append('invoiceData', JSON.stringify(invoiceData));
        
        // Add PDF file
        formData.append('invoicePDF', pdfBlob, `${invoiceData.invoiceNumber}.pdf`);
        
        // Send to backend
        $.ajax({
            url: 'send-invoice.php',
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            success: function(response) {
                try {
                    const result = typeof response === 'string' ? JSON.parse(response) : response;
                    
                    if (result.success) {
                        showStatus('Invoice generated and sent successfully!', 'success');
                        
                        // Optionally reset form
                        setTimeout(function() {
                            if (confirm('Invoice sent successfully! Do you want to create a new invoice?')) {
                                location.reload();
                            }
                        }, 2000);
                    } else {
                        showStatus('Error: ' + (result.message || 'Unknown error occurred'), 'error');
                    }
                } catch (e) {
                    console.error('Response parsing error:', e, response);
                    showStatus('Error processing server response', 'error');
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX error:', status, error);
                showStatus('Error sending invoice: ' + error, 'error');
            }
        });
    }
    
    /**
     * Show status message
     */
    function showStatus(message, type) {
        const $statusMessage = $('#statusMessage');
        $statusMessage.text(message)
            .removeClass('success error info')
            .addClass(type)
            .fadeIn();
        
        // Auto-hide after 5 seconds
        setTimeout(function() {
            $statusMessage.fadeOut();
        }, 5000);
    }
    
    /**
     * Escape HTML to prevent XSS
     */
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
    }
    
    /**
     * Format date for display
     */
    function formatDate(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }
});
