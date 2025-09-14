const connectToMongo=require('./db');
const express = require('express')
//hum directly browser se API ko request nhi kr skte isliye hum ye use krege.
var cors = require('cors')

connectToMongo();

const app = express()
const port = 5000

app.use(cors())
//req.body midleware ko use krne k liye
app.use(express.json())

//Available Routes
app.use('/api/auth',require('./routes/auth'))
app.use('/api/notes',require('./routes/notes'))

app.listen(port, () => {
  console.log(`uvNotebook backend listening on port ${port}`)
})
