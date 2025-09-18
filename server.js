const express = require('express');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
const path = require('path');
const fetch = require('node-fetch');
const FormData = require('form-data');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Google Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// Configure multer for file uploads (if needed for alternative upload method)
const upload = multer({
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'), false);
        }
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint to generate poem from image
app.post('/api/generate-poem', async (req, res) => {
    try {
        const { image, mimeType } = req.body;

        if (!image) {
            return res.status(400).json({
                success: false,
                error: 'No image provided'
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                error: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env file.'
            });
        }

        // Get the generative model
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Create the prompt for poem generation
        const prompt = `Analyze this image and create a beautiful, rhythmic poem inspired by what you see. 
        The poem should:
        - Have consistent rhythm and meter (like iambic pentameter or tetrameter)
        - Include rhyme schemes (ABAB, AABB, or ABCB patterns)
        - Be 8-16 lines long with musical flow
        - Capture the mood, colors, subjects, and atmosphere of the image
        - Use vivid imagery and metaphors that flow rhythmically
        - Have a lyrical, song-like quality with natural cadence
        - Be emotionally resonant with rhythmic emphasis
        - Not mention that it's generated from an image
        
        Focus on creating verses that have a natural beat and rhythm when read aloud.
        Make the words dance together with consistent syllable patterns and flowing rhymes.
        Create something that sounds beautiful when spoken and captures the essence of this moment through rhythm.`;

        // Prepare the image data for Gemini
        const imagePart = {
            inlineData: {
                data: image,
                mimeType: mimeType || 'image/jpeg'
            }
        };

        // Generate the poem
        const result = await model.generateContent([prompt, imagePart]);
        const response = await result.response;
        const poem = response.text();

        // Clean up the poem text
        const cleanPoem = poem
            .replace(/^\*\*.*?\*\*\s*/gm, '') // Remove markdown bold headers
            .replace(/^\*.*?\*\s*/gm, '') // Remove markdown italic headers
            .replace(/^#+\s*/gm, '') // Remove markdown headers
            .trim();

        res.json({
            success: true,
            poem: cleanPoem
        });

    } catch (error) {
        console.error('Error generating poem:', error);
        
        let errorMessage = 'Failed to generate poem. Please try again.';
        
        if (error.message.includes('API_KEY_INVALID')) {
            errorMessage = 'Invalid Gemini API key. Please check your configuration.';
        } else if (error.message.includes('QUOTA_EXCEEDED')) {
            errorMessage = 'API quota exceeded. Please try again later.';
        } else if (error.message.includes('SAFETY')) {
            errorMessage = 'Image content not suitable for poem generation. Please try a different image.';
        }

        res.status(500).json({
            success: false,
            error: errorMessage
        });
    }
});

// Print order endpoint
app.post('/api/create-print-order', async (req, res) => {
    try {
        const { pdfData, productType, customerInfo } = req.body;
        
        if (!pdfData || !productType || !customerInfo) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            });
        }

        const GELATO_API_KEY = process.env.GELATO_API_KEY;
        const GELATO_BASE_URL = 'https://order.gelatoapis.com/v4';
        
        if (!GELATO_API_KEY) {
            return res.status(500).json({
                success: false,
                error: 'Gelato API key not configured'
            });
        }

        console.log('Creating REAL Gelato order with customer info:', customerInfo);
        console.log('Product type:', productType);
        
        // Step 1: Upload the PDF file to Gelato
        const fileBuffer = Buffer.from(pdfData, 'base64');
        const formData = new FormData();
        formData.append('file', fileBuffer, {
            filename: 'poem.pdf',
            contentType: 'application/pdf'
        });

        const fileUploadResponse = await fetch(`${GELATO_BASE_URL}/files`, {
            method: 'POST',
            headers: {
                'X-API-KEY': GELATO_API_KEY
            },
            body: formData
        });

        if (!fileUploadResponse.ok) {
            const errorText = await fileUploadResponse.text();
            console.error('Gelato file upload failed:', errorText);
            throw new Error(`File upload failed: ${errorText}`);
        }

        const fileResult = await fileUploadResponse.json();
        const fileId = fileResult.id;
        console.log('File uploaded successfully:', fileId);

        // Step 2: Create the actual print order with Gelato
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
                firstName: customerInfo.firstName,
                lastName: customerInfo.lastName,
                addressLine1: customerInfo.address,
                city: customerInfo.city,
                stateOrRegion: customerInfo.state || customerInfo.county || '',
                postalCode: customerInfo.postalCode,
                country: customerInfo.country,
                email: customerInfo.email,
                phoneNumber: customerInfo.phone ? customerInfo.phone.replace(/[^\d+]/g, '') : ''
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
                body: errorText
            });
            throw new Error(`Gelato API Error ${orderResponse.status}: ${errorText}`);
        }

        const orderResult = await orderResponse.json();
        console.log('Gelato order created successfully:', orderResult);

        res.json({
            success: true,
            orderId: orderResult.id,
            orderReference: orderResult.orderReferenceId,
            status: orderResult.status,
            estimatedDelivery: orderResult.estimatedDeliveryDate,
            trackingUrl: orderResult.trackingUrl
        });

    } catch (error) {
        console.error('Error creating print order:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create print order',
            details: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        geminiConfigured: !!process.env.GEMINI_API_KEY
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                error: 'File size too large. Maximum size is 10MB.'
            });
        }
    }
    
    console.error('Server error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// Handle 404s
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`🎭 Picture Poet server running on http://localhost:${PORT}`);
    console.log(`📸 Ready to transform photos into poetry!`);
    
    if (!process.env.GEMINI_API_KEY) {
        console.warn('⚠️  Warning: GEMINI_API_KEY not found in environment variables.');
        console.warn('   Please create a .env file with your Gemini API key.');
        console.warn('   Get your API key from: https://makersuite.google.com/app/apikey');
    } else {
        console.log('✅ Gemini API key configured');
    }
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('🛑 Received SIGTERM, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 Received SIGINT, shutting down gracefully');
    process.exit(0);
});

// Helper function to get Gelato product UIDs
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
