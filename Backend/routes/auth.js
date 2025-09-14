//await hum tab use krte h jab koi function ek promise return krta h, isliye hum await se aage ka execution rook dete h jab tak value nhi milti

const express = require('express')
const User = require('../models/User')
const router = express.Router()
//express-validator package ki help se hum json data pr condition lga skte h ki password ki length itni honi chaiye,naam me valid letter hone chaiye_ _ _.
const { body,validationResult } = require('express-validator');
//bcryptjs nodejs k ander package h jo password hashing krta h. 
const bcrypt = require('bcryptjs')
//jsonwebtoken = ye ek tarika h user ko verify krna ka. Ye user ko ek token deta h uski information le kr aur dobara jab vo user login krta h toh us token ji help se verify kiya jata h.
//jwt authentication user aur server k bich ek secure communication krna facilitate krta h.
var jwt = require('jsonwebtoken')

var fetchuser = require('../middleware/fetchuser');

//JWT_SECRETki help se hume pta chl jaiye ga ki kisi hacker ne apna token change kr k dusre ka account access krne kosis ki h kya
const JWT_SECRET = 'Yuviisagoodb$oy';

//------------------------------------------------------------------------------------------------------
//             Route 1:create a user using:POST "/api/auth/createuser". No login required
//------------------------------------------------------------------------------------------------------

router.post('/createuser',[ 
//json send krte wakt message print krne k liye response me(npm install --save express-validator )
//------------------------------------------------------------------------------------------------------
    // validation lga skte h ki humare password ki length minimum 5 honi chaiye,_ _ _
    body('name','minimum 3 letters required').isLength({min:3}),
    body('email','enter valid email').isEmail(),
    body('password','minimum 5 letters required').isLength({min:5}),
],  async(req,res)=>{
    let success=false;
        //yadi name,password ki length 3,5 se kam kr dege toh errors me aa jaiye ga
        const errors = validationResult(req);
        //yadi errors empty nhi hoga toh ye run ho jaye ga
        if(!errors.isEmpty()){
            //error aata h toh 400 status code(bad error) aa jaye ga
            return res.status(400).json({success,errors: errors.array()});
        }
//--------------------------------------------------------------------------------------------------------

//json data ko mongodb me dalne k liye

//--------------------------------------------------------------------------------------------------------
    //Check whether the user with this email exists already   
    try{ 
        //mongodb k User me search krga ki email exist krti h nhi
        let user = await User.findOne({email: req.body.email});

        //if email exists krti hogi toh bad error dega aur 1 ms response me dega 
        if(user){
            return res.status(400).json({success,error: "Sorry email already exists"})
        }

        //ek code generate krega jo baad me password me add hoga 
        const salt = await bcrypt.genSalt(10);
        //password+salt ko hass code me convert krdega
        const secPass = await bcrypt.hash(req.body.password,salt)

        //mongodb k document me json data add kr dega
        user = await User.create({
            name: req.body.name,
            email:req.body.email,
            //hashed password store hoga database me
            password: secPass,
        })

        //inki jagah humne if vali condition laga di
       // .then(user=>res.json(user))   //user me data bhej de ga
        //.catch(err=> {console.log(err)  //koi error atta h toh usse print kr dega
       // res.json({error:'email already exits, please enter a valid email', message: err.message})})

       //thunderclient k response me print krdega user ka data 
       const data = {
        user:{
            id: user.id
        }
       }
       //sign ek synchronous function h isliye await ki jrurt nhi h.
       //authtoken me ek value aa jaiye gi jise hum user ko response me de dege
       const authtoken = jwt.sign(data,JWT_SECRET);
      // console.log(jwtData);
      // res.json(user)
      success = true; 
      res.json({success,authtoken})
    }
    //ydi try block me error aa jaata h toh ye excute hoga
    catch(error){
        console.error(error.message)
        res.status(500).send("Internal Server Error");
    }

    //console.log(req.body)
    //user me thunderclient ki body se json data aa jaiye ga
    //const user= User(req.body)
    //data ko mongodb me store krne k liye
    //user.save()
   // res.send(req.body)
})

//---------------------------------------------------------------------------------------------------------
//              Route 2:authenticate a user using: POST "/api/auth/login". No login required.
//---------------------------------------------------------------------------------------------------------

router.post('/login',[ 
    //json send krte wakt message print krne k liye response me(npm install --save express-validator )
    //------------------------------------------------------------------------------------------------------
        // validation lga skte h ki humare password ki length minimum 5 honi chaiye,_ _ _
        body('email','enter valid email').isEmail(),
        body('password','password cannot be blank').exists(),
    ],  async(req,res)=>{
        let success = false;
          //yadi password ki length 5 se kam kr dege toh errors me aa jaiye ga
          const errors = validationResult(req);
          //yadi errors empty nhi hoga toh ye run ho jaye ga
          if(!errors.isEmpty()){
            //error aata h toh 400 status code(bad error) aa jaye ga
            return res.status(400).json({errors: errors.array()});
        }
        const {email, password} = req.body;
        try{
            let user = await User.findOne({email});
            if(!user){
                success = false;
                return res.status(400).json({error:"Please try to login with correct credentials"});
            }

            //hash code ko login k password se compare krega aur true ya false return krega.
            const passwordCompare = await bcrypt.compare(password, user.password);

            //yadi password galat h toh
            if(!passwordCompare){
                success = false;
                return res.status(400).json({success,error:"Please try to login with correct credentials"});
            }
                
            //yadi password sahi h toh user ka data send krdege
            const data = {
                user:{
                    id: user.id
                }
               }
               //login krne vale user aur hmare dvara banai gyi jwt secret key ki help se hum 1 token bnaye ge.
               const authtoken = jwt.sign(data,JWT_SECRET);
               success = true;
               res.json({success,authtoken})
        }catch(error){
            console.error(error.message)
            res.status(500).send("Internal Server Error");
        }
    })
    
    
//------------------------------------------------------------------------------------------------------
//      Route 3: Get logged-in user details using: POST "/api/auth/getuser". Login required using token
//------------------------------------------------------------------------------------------------------
   
//fetchuser 1 middleware function h jiske run honne se user login ho jaiye ga.
router.post('/getuser',fetchuser, async (req,res)=>{

    try{
        user = req.user.id;
        const user = await User.findById(user).select("-password")
        res.send(user)
    }catch (error){
        console.log(error.message);
        res.status(500).send("Internal Server Error");
    }
    })

module.exports = router