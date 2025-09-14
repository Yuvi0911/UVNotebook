//mongodb aur nodejs ko connect krne k liye
const mongoose=require('mongoose');
const mongoURI="mongodb://127.0.0.1/uvNotebook";
const connectToMongo=()=>{
   mongoose.connect(mongoURI)
   console.log("Connect to mongo successfully");
}

module.exports=connectToMongo;