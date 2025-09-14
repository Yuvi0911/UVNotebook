const express = require('express')
const router = express.Router()
const Note = require('../models/Note')
var fetchuser = require('../middleware/fetchuser');
const { body, validationResult } = require("express-validator")



//--------------------------------------------------------------------------------------------------------
//                 Route 1: Get all the notes using: GET "/api/notes/fetchallnotes". Login Required.
//--------------------------------------------------------------------------------------------------------

//ye endpoint database me sbhi notes ko fetch kr k dega us user k jo already logged-in h.
router.get('/fetchallnotes',fetchuser, async (req,res)=>{
    try{
        const notes = await Note.find({user: req.user.id})
        res.json(notes)
    }catch(error){
        console.error(error.message)
        res.status(500).send("Internal Server Error");
    }
})
//--------------------------------------------------------------------------------------------------------
//                 Route 2: Add a new note using: POST "/api/notes/addnote". Login required.
//--------------------------------------------------------------------------------------------------------

//ye endpoint database me sbhi notes ko fetch kr k dega us user k jo already logged-in h.
router.post('/addnote',fetchuser,[
    body('title','minimum 3 letters required').isLength({min:3}),
    body('description','minimum 5 letters required').isLength({min:5}),
], async (req,res)=>{
    try{
        const {title, description, tag} = req.body;
        //yadi description,title ki length 5,3 se kam kr dege toh errors me aa jaiye ga
        const errors = validationResult(req);
        //yadi errors empty nhi hoga toh ye run ho jaye ga
        if(!errors.isEmpty()){
            //error aata h toh 400 status code(bad error) aa jaye ga
            return res.status(400).json({errors: errors.array()});
        }
        const note = new Note({
            title, description, tag, user: req.user.id
        })
        const savedNote = await note.save()

        res.json(savedNote)

    }catch(error){
        console.error(error.message)
        res.status(500).send("Internal Server Error");
    }
})


//--------------------------------------------------------------------------------------------------------
//                 Route 3: Update existing notes using: PUT "/api/notes/updatenote". Login Required.
//--------------------------------------------------------------------------------------------------------
//ydi hume apne note ko delete ya usme kuch change krna h toh
router.put('/updatenote/:id', fetchuser, async (req, res)=>{
    //body se vo data le lege jiski jrurt h destructuring kr k
    const {title, description, tag} = req.body;
  try{
    //Create a newNote object to store new data
    const newNote = {};
    //yadi title ko change/update krna h toh
    if(title){newNote.title = title};
    //yadi description ko change krna h toh
    if(description){newNote.description = description};
    //yadi tag ko change krna h toh 
    if(tag){newNote.tag = tag};

    //hum vo note nikal rhe h jise update krna h
    let note = await Note.findById(req.params.id);
    //yadi vo note exists hi nhi krta
    if(!note){return res.status(404).send("Not Found")}
    //hum check krege ki user jo note change krna chahta h vo ushi k account ka note h 
    if(note.user.toString() !== req.user.id){
        return res.status(401).send("Not Available")
    }

    //note ushi user k account me exist krta h toh find kr k update kr dege
    note = await Note.findByIdAndUpdate(req.params.id, {$set: newNote}, {new:true})
    res.json({note})
}catch(error){
    console.error(error.message)
    res.status(500).send("Internal Server Error");
}

})



//--------------------------------------------------------------------------------------------------------
//                 Route 4: Delete an existing notes using: DELETE "/api/notes/deletenote". Login Required.
//--------------------------------------------------------------------------------------------------------
//ydi hume apne note ko delete ya usme kuch change krna h toh
router.delete('/deletenote/:id', fetchuser, async (req, res)=>{

   try{
    //hum vo note nikal rhe h jise delete krna h
    let note = await Note.findById(req.params.id);
    //yadi vo note exists hi nhi krta
    if(!note){return res.status(404).send("Not Found")}
    //hum check krege ki user jo note delete krna chahta h vo ushi k account ka note h 
    if(note.user.toString() !== req.user.id){
        return res.status(401).send("Not Available")
    }

    //note ushi user k account me exist krta h toh ushe find kr k delete kr de ge
    note = await Note.findByIdAndDelete(req.params.id)
    res.json({"Success": "Note has been deleted",note: note})
}catch(error){
    console.error(error.message)
    res.status(500).send("Internal Server Error");
}

})



module.exports = router