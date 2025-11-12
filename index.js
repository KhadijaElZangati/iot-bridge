const express = require('express');
const axios = require('axios');
const app = express();
const port = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Ubidots API endpoint and device label
const UBIDOTS_API_URL = 'https://industrial.api.ubidots.com/api/v1.6/devices';
const UBIDOTS_DEVICE_LABEL = 'esp32_sim'; // This must match the API Label in Ubidots

// Get Ubidots Token from environment variables (IMPORTANT FOR SECURITY)
const UBIDOTS_TOKEN = process.env.UBIDOTS_TOKEN;

// Ensure the token is set
if (!UBIDOTS_TOKEN) {
  console.error('Error: UBIDOTS_TOKEN environment variable is not set.');
  process.exit(1); // Exit if critical env var is missing
}

// Webhook endpoint to receive data from Supabase
app.post('/webhook', async (req, res) => {
    try {
        const supabasePayload = req.body;
        console.log('Received data from Supabase:', supabasePayload);

        // --- NEW CODE STARTS HERE ---
        // Supabase sends a full payload; we only need the 'record' (new data)
        const sensorData = supabasePayload.record;

        // Construct the payload for Ubidots
        // Ubidots expects an array of objects for multiple variables
        const ubidotsPayload = {
            temperature: sensorData.temperature,
            heartRate: sensorData.heartRate,
            oxygenLevel: sensorData.oxygenLevel
        };
        // --- NEW CODE ENDS HERE ---

        // Send data to Ubidots
        await axios.post(
            `${UBIDOTS_API_URL}/${UBIDOTS_DEVICE_LABEL}/`, // Ubidots endpoint for a specific device
            ubidotsPayload, // Send the newly formatted payload
            {
                headers: {
                    'X-Auth-Token': UBIDOTS_TOKEN,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('Successfully forwarded data to Ubidots for device:', UBIDOTS_DEVICE_LABEL);
        res.status(200).send('Data forwarded to Ubidots');

    } catch (error) {
        console.error('Error sending data to Ubidots:', error.message);
        // Log the full error response from Ubidots if available
        if (error.response) {
            console.error('Ubidots API Response Data:', error.response.data);
            console.error('Ubidots API Response Status:', error.response.status);
        }
        res.status(500).send('Error forwarding data');
    }
});

// Basic route for health check (optional)
app.get('/', (req, res) => {
    res.status(200).send('IoT Bridge is running!');
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running and listening on port ${port}`);
});