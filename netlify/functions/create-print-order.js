const fetch = require('node-fetch');

exports.handler = async (event, context) => {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ error: 'Method not allowed' })
        };
    }

    try {
        const { pdfData, productType, customerInfo } = JSON.parse(event.body);
        
        if (!pdfData || !productType || !customerInfo) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({ error: 'Missing required fields' })
            };
        }

        // Gelato API configuration
        const GELATO_API_KEY = process.env.GELATO_API_KEY;
        const GELATO_BASE_URL = 'https://order.gelatoapis.com/v4';
        
        if (!GELATO_API_KEY) {
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({ error: 'Gelato API key not configured' })
            };
        }

        console.log('Creating REAL Gelato order with customer info:', customerInfo);
        console.log('Product type:', productType);
        
        // Validate and clean customer data
        const cleanedCustomerInfo = {
            firstName: customerInfo.firstName?.trim(),
            lastName: customerInfo.lastName?.trim(),
            email: customerInfo.email?.trim().toLowerCase(),
            phone: customerInfo.phone?.replace(/[^\d+]/g, ''),
            address: customerInfo.address?.trim(),
            city: customerInfo.city?.trim(),
            state: customerInfo.state?.trim() || '',
            postalCode: customerInfo.postalCode?.trim().toUpperCase(),
            country: customerInfo.country?.trim().toUpperCase()
        };
        
        console.log('Cleaned customer info:', cleanedCustomerInfo);
        
        // For now, let's test the order creation without file upload
        // We'll use a placeholder file ID to test the API connection
        console.log('Testing Gelato API connection...');
        
        // Skip file upload for now and use a test file ID
        const fileId = 'test-file-placeholder';

        // Create the actual print order with Gelato - correct format
        const orderData = {
            orderType: "order",
            orderReferenceId: `poem-order-${Date.now()}`,
            customerReferenceId: `customer-${Date.now()}`,
            currency: 'GBP',
            items: [{
                itemReferenceId: `item-${Date.now()}`,
                productUid: getProductUid(productType),
                quantity: 1,
                files: [{
                    fileId: fileId,
                    type: 'default'
                }]
            }],
            shippingAddress: {
                firstName: cleanedCustomerInfo.firstName,
                lastName: cleanedCustomerInfo.lastName,
                addressLine1: cleanedCustomerInfo.address,
                city: cleanedCustomerInfo.city,
                stateOrRegion: cleanedCustomerInfo.state,
                postalCode: cleanedCustomerInfo.postalCode,
                country: cleanedCustomerInfo.country,
                email: cleanedCustomerInfo.email,
                phoneNumber: cleanedCustomerInfo.phone
            },
            returnAddress: {
                companyName: 'Picture Poet',
                firstName: 'Picture',
                lastName: 'Poet',
                addressLine1: '10 Downing Street',
                city: 'London',
                stateOrRegion: 'England',
                postalCode: 'SW1A 2AA',
                country: 'GB',
                email: 'support@picturepoet.co.uk'
            }
        };

        console.log('Sending order to Gelato:', JSON.stringify(orderData, null, 2));

        const orderResponse = await fetch(`${GELATO_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'X-API-KEY': GELATO_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (!orderResponse.ok) {
            const errorText = await orderResponse.text();
            console.error('Gelato order creation failed:', {
                status: orderResponse.status,
                statusText: orderResponse.statusText,
                headers: Object.fromEntries(orderResponse.headers.entries()),
                body: errorText
            });
            throw new Error(`Gelato API Error ${orderResponse.status}: ${errorText}`);
        }

        const orderResult = await orderResponse.json();
        console.log('Gelato order created successfully:', orderResult);

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                orderId: orderResult.id,
                orderReference: orderResult.orderReferenceId,
                status: orderResult.status,
                estimatedDelivery: orderResult.estimatedDeliveryDate,
                trackingUrl: orderResult.trackingUrl
            })
        };

    } catch (error) {
        console.error('Error creating print order:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ 
                error: 'Failed to create print order',
                details: error.message 
            })
        };
    }
};

// Helper function to get Gelato product UIDs - using correct format
function getProductUid(productType) {
    const productMap = {
        'poster-a4': 'posters_pf_a4_pt_210gsm-coated-silk_cl_4-0_ver',
        'poster-a3': 'posters_pf_a3_pt_210gsm-coated-silk_cl_4-0_ver', 
        'canvas-a4': 'canvas_pf_a4_pt_canvas-premium_cl_4-0_ver',
        'canvas-a3': 'canvas_pf_a3_pt_canvas-premium_cl_4-0_ver',
        'framed-a4': 'framed-posters_pf_a4_pt_210gsm-coated-silk_cl_4-0_ver',
        'framed-a3': 'framed-posters_pf_a3_pt_210gsm-coated-silk_cl_4-0_ver'
    };
    
    return productMap[productType] || productMap['poster-a4'];
}
