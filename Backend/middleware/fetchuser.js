//middleware ek function hota h jo call kiya jaye ga jab bhi login vale routes pr request aaye gi. 
//jin jin routes me hume ye middleware chaiye ga toh m ishe 2nd argument me send krdu ga.
//mujhe jha jha aise route milege jha login ki requirement hogi vha m is middleware ko as a 2nd argument send krdu ga.
//jab bhi user login krge toh ushe ek token milega jisme uski name,email,password,... ki information hogi
//is token aur ek jwt_secret key(jo ki hum bnaye ge) unko verify kr k hum account me jha jha login ki jrurt hogi vha login kr skte h is middleware program ki help se. hum is function k naam ko us route k 2nd argument me bhej de ge jise login ki requirement hogi.

var jwt = require('jsonwebtoken')
const JWT_SECRET = 'Yuviisagoodb$oy';

const fetchuser = (req, res, next)=>{
    // Get the user from the jwt token and add id to req object
    const token = req.header('auth-token');
    if(!token){
        res.status(401).send({error: "1please authenticate using a valid token"})
    }
    try{
        const data = jwt.verify(token, JWT_SECRET);
        req.user = data.user;
        next();
    }catch(error){
        res.status(401).send({error: "2please authenticate using a valid token"})
    }
}

module.exports = fetchuser;
