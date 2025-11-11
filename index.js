// 1. IMPORT YOUR TOOLS
// We need 'express' to build our server and 'axios' to send data.
const express = require('express');
const axios = require('axios');

// 2. CREATE THE APP
// This creates a new 'express' application.
const app = express();

// 3. SET UP MIDDLEWARE
// This line is essential. It tells 'express' to automatically parse any
// incoming JSON data. Firebase will send JSON, so this is required.
app.use(express.json());

// 4. GET YOUR SECRET UBIDOTS TOKEN
// This is the secure way to get your token. We will set this in Render later.
// The code looks for an "Environment Variable" named UBIDOTS_TOKEN.
const UBIDOTS_TOKEN = process.env.UBIDOTS_TOKEN;

// 5. CREATE YOUR WEBHOOK
// We are creating a "listener" at the URL path '/webhook'.
// When Firebase sends a 'POST' request to 'https://your-app.onrender.com/webhook',
// this code will run.
app.post('/webhook', async (req, res) => {

  // 6. GET THE DATA FROM FIREBASE
  // 'req.body' contains the JSON data that Firebase sent.
  // This will be the object: { "temperature": 24, "heartRate": 60, ... }
  const dataFromFirebase = req.body;

  // We can log it to our Render server logs just to see it.
  console.log('Received data from Firebase:', dataFromFirebase);

  // 7. PREPARE TO SEND DATA TO UBIDOTS
  // This is the Ubidots device label from your PDF.
  const ubidotsDeviceLabel = 'esp32_sim';
  const ubidotsUrl = `https://industrial.api.ubidots.com/api/v1.6/devices/${ubidotsDeviceLabel}/`;

  // 8. FORWARD THE DATA
  try {
    // We use 'axios' to send a 'POST' request to the Ubidots URL.
    // We send the 'dataFromFirebase' as the body.
    // We must include the 'X-Auth-Token' header with our secret token.
    const response = await axios.post(ubidotsUrl, dataFromFirebase, {
      headers: {
        'X-Auth-Token': UBIDOTS_TOKEN,
        'Content-Type': 'application/json'
      }
    });

    console.log('Successfully forwarded data to Ubidots:', response.data);

    // 9. SEND A SUCCESS RESPONSE
    // We send a "200 OK" status back to Firebase to let it know
    // we successfully received the data.
    res.status(200).send('Data forwarded to Ubidots');

  } catch (error) {
    // 10. HANDLE ERRORS
    // If anything goes wrong (e.g., Ubidots token is wrong),
    // we log the error and tell Firebase something failed.
    console.error('Error sending data to Ubidots:', error.message);
    res.status(500).send('Error forwarding data');
  }
});

// 11. START THE SERVER
// This is the code that starts our server.
// It uses 'process.env.PORT' because Render provides its own port.
// The '|| 3000' is just for testing on your local computer.
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running and listening on port ${PORT}`);
});