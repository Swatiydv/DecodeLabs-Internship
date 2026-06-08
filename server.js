

const http = require('http');
const mysql = require('mysql2');

const PORT = 5000;

// Establish Database Connection Pool
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',       
    password: 'Swati@123',       
    database: 'zomato_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});


function sendJSONResponse(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        return res.end();
    }

    const urlObj = new URL(req.url, `http://${req.headers.host}`);
    const pathname = urlObj.pathname;


    if (pathname === '/restaurants' && req.method === 'GET') {
        const cuisineFilter = urlObj.searchParams.get('cuisine');
        
        let query = 'SELECT * FROM restaurants';
        let queryParams = [];

        if (cuisineFilter && cuisineFilter !== 'all') {
            query += ' WHERE LOWER(cuisine) = ?';
            queryParams.push(cuisineFilter.toLowerCase());
        }

        pool.execute(query, queryParams, (err, results) => {
            if (err) {
                return sendJSONResponse(res, 500, { error: "Database Error", message: err.message });
            }
            return sendJSONResponse(res, 200, results);
        });
    }


    else if (pathname === '/orders' && req.method === 'POST') {
        let body = '';

        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const orderData = JSON.parse(body);

                if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
                    return sendJSONResponse(res, 400, { 
                        error: "Bad Request", message: "Validation Failed: Empty items list array." 
                    });
                }
                if (!orderData.totalCost || typeof orderData.totalCost !== 'number' || orderData.totalCost <= 0) {
                    return sendJSONResponse(res, 400, { 
                        error: "Bad Request", message: "Validation Failed: Invalid numeric total financial cost." 
                    });
                }

                const orderInsertQuery = 'INSERT INTO orders (total_cost) VALUES (?)';
                pool.execute(orderInsertQuery, [orderData.totalCost], (err, orderResult) => {
                    if (err) {
                        return sendJSONResponse(res, 500, { error: "Database Error", message: "Failed to create customer order instance." });
                    }

                    const newOrderId = orderResult.insertId;
                    
                    // Transaction Step 2: Extract mapping coordinates for multi-row insertion
                    const itemInsertQuery = 'INSERT INTO order_items (order_id, restaurant_id, quantity) VALUES ?';
                    const valuesPayload = orderData.items.map(item => [newOrderId, item.id, item.quantity]);

                    pool.query(itemInsertQuery, [valuesPayload], (itemErr) => {
                        if (itemErr) {
                            return sendJSONResponse(res, 500, { error: "Database Error", message: "Failed to commit nested transaction items mapping." });
                        }

                        return sendJSONResponse(res, 201, {
                            success: true, 
                            message: "Order permanently committed to system architecture vault.", 
                            order: { id: newOrderId, totalCost: orderData.totalCost }
                        });
                    });
                });

            } catch (err) {
                return sendJSONResponse(res, 400, { error: "Bad Request", message: "Malformed JSON structure body." });
            }
        });
    }

    else {
        return sendJSONResponse(res, 404, { error: "Not Found", message: "Resource route does not exist." });
    }
});

server.listen(PORT, () => {
    console.log(`🚀 PERSISTENT VANILLA ENGINE COMPILED AT http://localhost:${PORT}`);
});