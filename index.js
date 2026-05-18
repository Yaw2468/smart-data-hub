const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Data Plans mapped directly from the Smart Data Hub flyer
const dataPlans = {
    '1': {
        name: 'MTN',
        packages: [
            { id: '1', data: '1GB', price: '5.50' },
            { id: '2', data: '2GB', price: '10.50' },
            { id: '3', data: '3GB', price: '14.50' },
            { id: '4', data: '4GB', price: '19.50' },
            { id: '5', data: '5GB', price: '24.00' },
            { id: '6', data: '6GB', price: '29.00' },
            { id: '7', data: '8GB', price: '38.00' },
            { id: '8', data: '10GB', price: '44.00' },
            { id: '9', data: '12GB', price: '58.00' },
            { id: '10', data: '15GB', price: '65.00' },
            { id: '11', data: '20GB', price: '88.00' },
            { id: '12', data: '25GB', price: '111.00' },
            { id: '13', data: '30GB', price: '133.00' },
            { id: '14', data: '40GB', price: '166.00' },
            { id: '15', data: '50GB', price: '205.00' }
        ]
    },
    '2': {
        name: 'Telecel',
        packages: [
            { id: '1', data: '5GB', price: '24.00' },
            { id: '2', data: '10GB', price: '43.00' },
            { id: '3', data: '15GB', price: '60.00' },
            { id: '4', data: '20GB', price: '75.00' },
            { id: '5', data: '25GB', price: '92.00' },
            { id: '6', data: '30GB', price: '115.00' },
            { id: '7', data: '40GB', price: '148.00' },
            { id: '8', data: '50GB', price: '190.00' },
            { id: '9', data: '100GB', price: '355.00' }
        ]
    },
    '3': {
        name: 'AT (AirtelTigo)',
        packages: [
            { id: '1', data: '1GB', price: '6.00' },
            { id: '2', data: '2GB', price: '12.00' },
            { id: '3', data: '3GB', price: '16.00' },
            { id: '4', data: '4GB', price: '19.00' },
            { id: '5', data: '5GB', price: '25.00' },
            { id: '6', data: '6GB', price: '28.00' },
            { id: '7', data: '7GB', price: '30.00' },
            { id: '8', data: '8GB', price: '34.00' },
            { id: '9', data: '10GB', price: '44.50' },
            { id: '10', data: '20GB', price: '84.00' },
            { id: '11', data: '25GB', price: '102.00' },
            { id: '12', data: '30GB', price: '122.00' }
        ]
    }
};

app.post('/ussd', (req, res) => {
    // These body fields align with Arkesel / Hubtel incoming webhooks
    const { sessionId, phoneNumber, text } = req.body;
    
    let response = '';
    const inputArray = text ? text.split('*') : [];
    const level = inputArray.length;

    // LEVEL 0: Main Menu
    if (level === 0 || text === '') {
        response = `CON Welcome to Smart Data Hub\nSelect Network:\n`;
        response += `1. MTN\n`;
        response += `2. Telecel\n`;
        response += `3. AT (AirtelTigo)`;
    } 
    
    // LEVEL 1: Select Data Package
    else if (level === 1) {
        const networkSelection = inputArray[0];
        const network = dataPlans[networkSelection];

        if (network) {
            response = `CON Smart Data Hub - ${network.name}\nSelect Bundle:\n`;
            // Note: Shows the first few options to prevent mobile screen character overflow
            network.packages.slice(0, 7).forEach(pkg => {
                response += `${pkg.id}. ${pkg.data} -> GHS ${pkg.price}\n`;
            });
        } else {
            response = `END Invalid Selection. Please try again.`;
        }
    } 
    
    // LEVEL 2: Enter Recipient Number
    else if (level === 2) {
        const networkSelection = inputArray[0];
        const packageSelection = inputArray[1];
        const network = dataPlans[networkSelection];
        const selectedPackage = network ? network.packages.find(p => p.id === packageSelection) : null;

        if (selectedPackage) {
            response = `CON Enter Recipient Mobile Number:`;
        } else {
            response = `END Invalid package selection.`;
        }
    } 
    
    // LEVEL 3: Order Confirmation
    else if (level === 3) {
        const networkSelection = inputArray[0];
        const packageSelection = inputArray[1];
        const recipientNumber = inputArray[2];
        
        const network = dataPlans[networkSelection];
        const selectedPackage = network ? network.packages.find(p => p.id === packageSelection) : null;

        if (selectedPackage && recipientNumber.length >= 10) {
            response = `CON Confirm Order:\n`;
            response += `Network: ${network.name}\n`;
            response += `Bundle: ${selectedPackage.data}\n`;
            response += `Cost: GHS ${selectedPackage.price}\n`;
            response += `Target: ${recipientNumber}\n\n`;
            response += `1. Confirm & Pay\n`;
            response += `2. Cancel`;
        } else {
            response = `END Invalid details provided.`;
        }
    } 
    
    // LEVEL 4: Order Finalized
    else if (level === 4) {
        const networkSelection = inputArray[0];
        const packageSelection = inputArray[1];
        const confirmation = inputArray[3];

        if (confirmation === '1') {
            const network = dataPlans[networkSelection];
            const selectedPackage = network.packages.find(p => p.id === packageSelection);
            
            // Your API connection logic back to smartdatagh.shop goes here
            response = `END Thank you for choosing Smart Data Hub!\n`;
            response += `A prompt will appear to pay GHS ${selectedPackage.price}.\n`;
            response += `Your ${selectedPackage.data} bundle will be delivered instantly upon payment.`;
        } else {
            response = `END Order cancelled. Thank you!`;
        }
    }

    // Output raw plain text format back to the telecom gateway
    res.set('Content-Type', 'text/plain');
    res.status(200).send(response);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Smart Data Hub USSD backend running on port ${PORT}`);
});

