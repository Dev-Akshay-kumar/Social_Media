import mongoose from "mongoose";

const connectionRequestSchema=new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
    connectionId:{type:mongoose.Schema.Types.ObjectId,ref:"User"},  
    status_accepted:{type:Boolean,default:null},
    requestPair:{type:String,index:true},
});

connectionRequestSchema.index({requestPair:1},{unique:true,sparse:true});

const ConnectionRequest=mongoose.model("ConnectionRequest",connectionRequestSchema);

export default ConnectionRequest;