const express = require('express');
const path = require('node:path');
const app = express();
const www = path.join(__dirname, 'www');

app.disable('x-powered-by');
app.use(express.static(www));
app.get(['/', '/home'], (req, res) => res.sendFile(path.join(www, 'index.html')));
app.listen(4200, () => console.log('App started on port 4200'));
